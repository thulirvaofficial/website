/* ==========================================================================
   THULIRVA & KARI & CATCH — FULL-SCREEN GOOGLE MAPS LOCATION PICKER
   Features:
     - Location icon + "Select Your Delivery Location" pill on desktop & mobile
     - Compact selection sheet with autocomplete, GPS, mini map preview &
       "Choose Location on Map" CTA
     - Dedicated full-screen interactive Google Map (100vw x 100dvh) with
       safe-area insets, back button, fixed center pin, draggable map,
       zoom controls, GPS button, debounced reverse geocoding & fixed bottom
       location info panel
     - Independent backend polygon serviceability checks for Thulirva and
       Kari & Catch (zero hardcoded delivery zones)
     - Strict theme isolation (Thulirva forest green/cream, KC black/gold)
     - Checkout button guard blocking non-serviceable delivery orders
   ========================================================================== */
(function () {
    if (window._thulirvaLocInit) return;
    window._thulirvaLocInit = true;

    const STORAGE_KEY = "thulirva_selected_location_v1";
    const DEFAULT_CENTER = { lat: 13.0403, lng: 80.1723 };
    const isKcPage = window.location.pathname.replace(/\\/g, "/").startsWith("/kc");
    const currentSvc = isKcPage ? "meat_seafood" : "daily_essentials";

    const ICONS = {
        pin: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`,
        search: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`,
        back: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>`,
        gps: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>`,
        plus: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>`,
        minus: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg>`,
        map: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" x2="9" y1="3" y2="18"/><line x1="15" x2="15" y1="6" y2="21"/></svg>`,
        close: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>`,
        centerPin: `<svg width="42" height="50" viewBox="0 0 42 50" fill="none" aria-hidden="true"><path d="M21 2C11.06 2 3 10.06 3 20c0 12.2 18 28 18 28s18-15.8 18-28C39 10.06 30.94 2 21 2Z" fill="${isKcPage ? "#171717" : "#174B36"}" stroke="${isKcPage ? "#D4A63D" : "#FFFFFF"}" stroke-width="2.5"/><circle cx="21" cy="20" r="6.5" fill="${isKcPage ? "#E8C66F" : "#FFFFFF"}"/></svg>`
    };

    let fullMap = null;
    let gMapsLoaded = false;
    let gMapsPromise = null;
    let gMapsAuthError = null;
    let placesService = null;

    // Never hide Google Maps authorization failures with CSS — surface actionable diagnostics
    const prevAuthFailure = window.gm_authFailure;
    window.gm_authFailure = function () {
        gMapsAuthError = "Google Maps authorization failed. Verify Maps JavaScript API, Cloud Billing, and HTTP referrer restrictions for this domain.";
        gMapsLoaded = false;
        gMapsPromise = null;
        fullMap = null;
        console.error("[Google Maps Auth Failure]:", gMapsAuthError);
        const pinEl = document.getElementById("thFullMapPin");
        if (pinEl) pinEl.style.display = "none";
        const canvas = document.getElementById("thFullMapCanvas");
        if (canvas) {
            canvas.innerHTML = `<div class="th-fullmap-fallback"><strong>Google Maps Authorization Error</strong><p>${esc(gMapsAuthError)}</p><p style="margin-top:8px;opacity:0.75;">You can still search addresses or use GPS above to verify backend delivery polygons.</p></div>`;
        }
        const alertEl = document.getElementById("thFullMapAlert");
        if (alertEl) { alertEl.className = "th-fullmap-alert err"; alertEl.textContent = gMapsAuthError; }
        if (typeof prevAuthFailure === "function") prevAuthFailure();
    };
    let pendingLocation = null;
    let previewSeq = 0;
    let idleTimer = null;
    let isResolving = false;
    let prevBodyOverflow = "";
    let openedFromSheet = false;

    function esc(str) {
        return String(str ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    function isValidCoords(lat, lng) {
        const la = Number(lat);
        const ln = Number(lng);
        return Number.isFinite(la) && Number.isFinite(ln) && la >= -90 && la <= 90 && ln >= -180 && ln <= 180;
    }

    function loadSaved() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            return raw ? JSON.parse(raw) : null;
        } catch (_) { return null; }
    }

    function saveSelected(loc) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...loc, saved_at: Date.now() }));
            if (loc.label) localStorage.setItem("thulirva_delivery_area", loc.label);
        } catch (_) {}
    }

    function lockBodyScroll() {
        if (!document.body.dataset.thLocLock) {
            prevBodyOverflow = document.body.style.overflow;
            document.body.dataset.thLocLock = "1";
            document.body.style.overflow = "hidden";
        }
    }

    function unlockBodyScroll() {
        const sheetOpen = document.getElementById("thLocModalBg")?.classList.contains("open");
        const mapOpen = document.getElementById("thLocFullMapOverlay")?.classList.contains("open");
        if (!sheetOpen && !mapOpen && document.body.dataset.thLocLock) {
            document.body.style.overflow = prevBodyOverflow || "";
            delete document.body.dataset.thLocLock;
        }
    }

    function injectStyles() {
        if (document.getElementById("thLocSvcStyles")) return;
        const style = document.createElement("style");
        style.id = "thLocSvcStyles";
        style.textContent = `
            .th-loc-pill {
                display: inline-flex;
                align-items: center;
                gap: 6px;
                padding: 6px 12px;
                border-radius: 999px;
                border: 1.5px solid rgba(23, 75, 54, 0.25);
                background: #FFFFFF;
                color: #174B36;
                font-family: "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif;
                font-size: 12px;
                font-weight: 700;
                cursor: pointer;
                white-space: nowrap;
                max-width: 245px;
            }
            .kc-root .th-loc-pill {
                background: #FFFFFF;
                border-color: #D4A63D;
                color: #171717;
                box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
            }
            .th-loc-pill span.lbl { overflow: hidden; text-overflow: ellipsis; }
            @media (max-width: 900px) {
                .th-top-svc-inner .th-loc-pill {
                    grid-column: 1 / -1;
                    max-width: 100%;
                    justify-content: center;
                }
            }
            .th-loc-dot { width: 8px; height: 8px; border-radius: 50%; background: #94A3B8; flex-shrink: 0; }
            .th-loc-dot.ok { background: #16A34A; }
            .th-loc-dot.partial { background: #D97706; }
            .th-loc-dot.off { background: #DC2626; }
            .th-loc-banner {
                padding: 9px 14px;
                text-align: center;
                font-family: "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif;
                font-size: 12.5px;
                font-weight: 700;
                background: #FEF2F2;
                color: #991B1B;
                border-bottom: 1px solid #FECACA;
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 10px;
                flex-wrap: wrap;
            }
            .th-loc-banner.ok {
                background: #F0FDF4;
                color: #166534;
                border-bottom-color: #BBF7D0;
            }
            .th-loc-banner button {
                background: #991B1B;
                color: #fff;
                border: none;
                border-radius: 999px;
                padding: 5px 12px;
                font-size: 11.5px;
                font-weight: 700;
                cursor: pointer;
                font-family: inherit;
            }
            .th-loc-banner.ok button { background: #166534; }
            .th-sw-card.svc-disabled, .kc-sw-card.svc-disabled { opacity: 0.56; }
            .th-svc-unavail-tag {
                font-size: 9px;
                font-weight: 800;
                background: #FEE2E2;
                color: #991B1B;
                padding: 1px 6px;
                border-radius: 999px;
                margin-left: 4px;
            }

            /* === STEP 1: COMPACT LOCATION SELECTION MODAL === */
            .th-loc-modal-bg {
                position: fixed;
                inset: 0;
                z-index: 10500;
                background: rgba(15, 23, 42, 0.62);
                display: none;
                align-items: flex-end;
                justify-content: center;
                padding: 0;
                font-family: "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif;
            }
            @media (min-width: 640px) {
                .th-loc-modal-bg { align-items: center; padding: 16px; }
            }
            .th-loc-modal-bg.open { display: flex; }
            .th-loc-modal {
                background: #FFFFFF;
                color: #1E293B;
                border-radius: 20px 20px 0 0;
                width: 100%;
                max-width: 520px;
                max-height: 92dvh;
                overflow-y: auto;
                padding: 18px 18px calc(18px + env(safe-area-inset-bottom, 0px));
                box-shadow: 0 24px 60px rgba(0,0,0,0.34);
                box-sizing: border-box;
            }
            @media (min-width: 640px) {
                .th-loc-modal { border-radius: 20px; padding: 20px; }
            }
            .th-loc-modal.kc-theme { border: 2px solid #D4A63D; background: #FFFDF7; }
            .th-loc-modal-head {
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 12px;
                margin-bottom: 12px;
            }
            .th-loc-modal-head h3 { margin: 0; font-size: 17px; font-weight: 800; color: #174B36; }
            .th-loc-modal.kc-theme .th-loc-modal-head h3 { color: #171717; }
            .th-loc-icon-btn {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                width: 36px;
                height: 36px;
                border-radius: 999px;
                border: 1px solid #E2E8F0;
                background: #FFFFFF;
                color: #334155;
                cursor: pointer;
                flex-shrink: 0;
            }
            .th-loc-search-row { display: flex; gap: 8px; margin-bottom: 10px; }
            .th-loc-search-wrap {
                position: relative;
                flex: 1;
                min-width: 0;
                display: flex;
                align-items: center;
            }
            .th-loc-search-wrap .ic {
                position: absolute;
                left: 11px;
                color: #64748B;
                display: inline-flex;
                pointer-events: none;
            }
            .th-loc-search {
                width: 100%;
                min-width: 0;
                box-sizing: border-box;
                padding: 11px 32px 11px 34px;
                border: 1.5px solid #CBD5E1;
                border-radius: 12px;
                font-size: 13.5px;
                font-family: inherit;
                background: #FFFFFF;
                color: #0F172A;
                outline: none;
            }
            .th-loc-search:focus { border-color: #174B36; }
            .kc-theme .th-loc-search:focus { border-color: #D4A63D; }
            .th-loc-clear-btn {
                position: absolute;
                right: 6px;
                border: none;
                background: none;
                color: #64748B;
                font-size: 18px;
                line-height: 1;
                cursor: pointer;
                display: none;
                padding: 4px;
            }
            .th-loc-gps-pill {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                gap: 6px;
                padding: 10px 12px;
                border-radius: 12px;
                border: 1.5px solid #174B36;
                background: #EAF3EC;
                color: #174B36;
                font-weight: 700;
                font-size: 12.5px;
                font-family: inherit;
                cursor: pointer;
                white-space: nowrap;
                flex-shrink: 0;
            }
            .kc-theme .th-loc-gps-pill {
                border-color: #D4A63D;
                background: #171717;
                color: #E8C66F;
            }
            .th-loc-results {
                border: 1px solid #E2E8F0;
                border-radius: 12px;
                overflow: hidden;
                background: #FFFFFF;
                box-shadow: 0 10px 24px rgba(15, 23, 42, 0.12);
                margin-bottom: 10px;
                display: none;
                max-height: 230px;
                overflow-y: auto;
            }
            .th-loc-result-item {
                padding: 10px 12px;
                border-bottom: 1px solid #F1F5F9;
                cursor: pointer;
                font-size: 13px;
                display: flex;
                gap: 9px;
                align-items: flex-start;
                color: #0F172A;
            }
            .th-loc-result-item:last-child { border-bottom: none; }
            .th-loc-result-item:hover { background: #F8FAFC; }
            .th-loc-result-item .r-ic { color: #64748B; margin-top: 2px; flex-shrink: 0; }
            .th-loc-map-launch {
                width: 100%;
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 12px;
                padding: 13px 14px;
                border-radius: 14px;
                border: 1.5px solid #D5E3D8;
                background: linear-gradient(135deg, #F3F8F4 0%, #E7F1EA 100%);
                color: #174B36;
                cursor: pointer;
                text-align: left;
                font-family: inherit;
                margin-bottom: 10px;
                box-sizing: border-box;
                transition: transform 0.12s ease, border-color 0.12s ease;
            }
            .th-loc-map-launch:hover { border-color: #174B36; }
            .th-loc-modal.kc-theme .th-loc-map-launch {
                border-color: rgba(212, 166, 61, 0.55);
                background: linear-gradient(135deg, #1F1F1F 0%, #0E0E0E 100%);
                color: #FFFDF7;
            }
            .th-loc-map-launch-left { display: flex; align-items: center; gap: 11px; min-width: 0; }
            .th-loc-map-launch-icon {
                width: 38px;
                height: 38px;
                border-radius: 11px;
                background: #174B36;
                color: #FFFFFF;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                flex-shrink: 0;
            }
            .th-loc-modal.kc-theme .th-loc-map-launch-icon {
                background: #D4A63D;
                color: #171717;
            }
            .th-loc-map-launch strong { display: block; font-size: 13.5px; font-weight: 800; }
            .th-loc-map-launch small { display: block; font-size: 11.5px; opacity: 0.78; margin-top: 2px; }
            .th-loc-map-launch-tag {
                font-size: 11px;
                font-weight: 800;
                padding: 5px 10px;
                border-radius: 999px;
                background: #FFFFFF;
                color: #174B36;
                white-space: nowrap;
                flex-shrink: 0;
            }
            .th-loc-modal.kc-theme .th-loc-map-launch-tag {
                background: #D4A63D;
                color: #171717;
            }
            .th-loc-status-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 8px; }
            .th-loc-svc-card {
                border-radius: 11px;
                padding: 9px 10px;
                border: 1.5px solid #E2E8F0;
                font-size: 11.5px;
                line-height: 1.38;
                background: #FFFFFF;
            }
            .th-loc-svc-card strong { display: flex; align-items: center; justify-content: space-between; font-size: 12px; margin-bottom: 2px; }
            .th-loc-svc-card.ok { background: #F0FDF4; border-color: #86EFAC; color: #14532D; }
            .th-loc-svc-card.no { background: #FEF2F2; border-color: #FCA5A5; color: #7F1D1D; }
            .th-loc-confirm-btn {
                width: 100%;
                margin-top: 12px;
                padding: 13px 16px;
                border-radius: 12px;
                border: none;
                background: #174B36;
                color: #FFFFFF;
                font-weight: 800;
                font-size: 14px;
                font-family: inherit;
                cursor: pointer;
            }
            .kc-theme .th-loc-confirm-btn { background: #171717; color: #E8C66F; border: 1.5px solid #D4A63D; }
            .th-loc-confirm-btn:disabled { opacity: 0.5; cursor: not-allowed; }
            .th-loc-msg { font-size: 12px; color: #475569; min-height: 16px; margin-bottom: 6px; }
            .th-loc-msg.err { color: #B91C1C; font-weight: 600; }

            /* === STEP 2: DEDICATED FULL-SCREEN GOOGLE MAP PICKER === */
            .th-fullmap-overlay {
                position: fixed;
                inset: 0;
                width: 100vw;
                height: 100vh;
                height: 100dvh;
                z-index: 11000;
                display: none;
                flex-direction: column;
                background: #E8ECE8;
                font-family: "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif;
                overflow: hidden;
            }
            .th-fullmap-overlay.open { display: flex; }
            .th-fullmap-topbar {
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                z-index: 11020;
                padding: calc(10px + env(safe-area-inset-top, 0px)) 12px 10px;
                background: linear-gradient(180deg, rgba(15, 23, 42, 0.28) 0%, rgba(15, 23, 42, 0) 100%);
                pointer-events: none;
            }
            .th-fullmap-top-row {
                display: flex;
                align-items: center;
                gap: 8px;
                max-width: 720px;
                margin: 0 auto;
                pointer-events: auto;
            }
            .th-fullmap-back {
                width: 42px;
                height: 42px;
                border-radius: 999px;
                border: 1px solid rgba(0,0,0,0.08);
                background: #FFFFFF;
                color: #174B36;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                box-shadow: 0 6px 18px rgba(15, 23, 42, 0.16);
                cursor: pointer;
                flex-shrink: 0;
            }
            .th-fullmap-overlay.kc-theme .th-fullmap-back {
                background: #171717;
                color: #E8C66F;
                border-color: rgba(212, 166, 61, 0.55);
            }
            .th-fullmap-search-card {
                flex: 1;
                min-width: 0;
                position: relative;
                box-shadow: 0 6px 18px rgba(15, 23, 42, 0.16);
                border-radius: 14px;
                background: #FFFFFF;
            }
            .th-fullmap-search-card .th-loc-search {
                border-color: transparent;
                border-radius: 14px;
                height: 42px;
                padding-top: 0;
                padding-bottom: 0;
            }
            .th-fullmap-sugg {
                max-width: 720px;
                margin: 8px auto 0;
                pointer-events: auto;
            }
            .th-fullmap-stage {
                position: relative;
                flex: 1;
                min-height: 0;
                width: 100%;
                background: #E8ECE8;
            }
            #thFullMapCanvas {
                position: absolute;
                inset: 0;
                width: 100%;
                height: 100%;
                min-height: 280px;
            }
            /* Protect Google Maps tiles, markers & sprites from global img resets */
            .gm-style img,
            #thFullMapCanvas .gm-style img {
                max-width: none !important;
                max-height: none !important;
                object-fit: initial !important;
            }
            .gm-style {
                font-family: "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif;
            }
            .th-fullmap-fallback {
                position: absolute;
                inset: 0;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                padding: 84px 24px 32px;
                text-align: center;
                color: #334155;
                background: radial-gradient(circle at 50% 42%, #F6FAF6 0%, #E2E9E2 100%);
            }
            .th-fullmap-overlay.kc-theme .th-fullmap-fallback {
                background: radial-gradient(circle at 50% 42%, #242424 0%, #111111 100%);
                color: #E5E7EB;
            }
            .th-fullmap-fallback p { max-width: 340px; font-size: 13px; line-height: 1.5; margin: 10px 0 0; opacity: 0.85; }
            .th-fullmap-pin-wrap {
                position: absolute;
                left: 50%;
                top: 50%;
                transform: translate(-50%, -100%);
                z-index: 11010;
                pointer-events: none;
                display: flex;
                flex-direction: column;
                align-items: center;
                transition: transform 0.16s cubic-bezier(0.22, 1, 0.36, 1);
            }
            .th-fullmap-pin-wrap.dragging {
                transform: translate(-50%, calc(-100% - 14px));
            }
            .th-fullmap-pin-tip {
                background: #171717;
                color: #FFFFFF;
                font-size: 10.5px;
                font-weight: 700;
                padding: 4px 10px;
                border-radius: 999px;
                margin-bottom: 4px;
                white-space: nowrap;
                box-shadow: 0 4px 12px rgba(0,0,0,0.22);
            }
            .th-fullmap-pin-shadow {
                width: 14px;
                height: 5px;
                border-radius: 50%;
                background: rgba(0,0,0,0.28);
                margin-top: -5px;
                transition: transform 0.16s ease, opacity 0.16s ease;
            }
            .th-fullmap-pin-wrap.dragging .th-fullmap-pin-shadow {
                transform: scale(0.65);
                opacity: 0.18;
            }
            .th-fullmap-loading-chip {
                position: absolute;
                left: 50%;
                top: calc(68px + env(safe-area-inset-top, 0px));
                transform: translateX(-50%);
                z-index: 11015;
                display: none;
                align-items: center;
                gap: 7px;
                padding: 6px 13px;
                border-radius: 999px;
                background: rgba(15, 23, 42, 0.88);
                color: #FFFFFF;
                font-size: 11.5px;
                font-weight: 700;
                box-shadow: 0 4px 14px rgba(0,0,0,0.2);
                white-space: nowrap;
            }
            .th-fullmap-loading-chip.show { display: inline-flex; }
            .th-spin {
                width: 13px;
                height: 13px;
                border: 2px solid rgba(255,255,255,0.3);
                border-top-color: #FFFFFF;
                border-radius: 50%;
                animation: thLocSpin 0.7s linear infinite;
            }
            @keyframes thLocSpin { to { transform: rotate(360deg); } }
            .th-fullmap-controls {
                position: absolute;
                right: 12px;
                bottom: 14px;
                z-index: 11015;
                display: flex;
                flex-direction: column;
                gap: 8px;
            }
            .th-map-ctrl-btn {
                width: 42px;
                height: 42px;
                border-radius: 12px;
                border: 1px solid rgba(0,0,0,0.08);
                background: #FFFFFF;
                color: #174B36;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                box-shadow: 0 4px 14px rgba(15, 23, 42, 0.16);
                cursor: pointer;
            }
            .th-fullmap-overlay.kc-theme .th-map-ctrl-btn {
                background: #171717;
                color: #E8C66F;
                border-color: rgba(212, 166, 61, 0.45);
            }
            .th-map-ctrl-btn.gps {
                background: #174B36;
                color: #FFFFFF;
                border-color: #174B36;
            }
            .th-fullmap-overlay.kc-theme .th-map-ctrl-btn.gps {
                background: #D4A63D;
                color: #171717;
                border-color: #D4A63D;
            }
            .th-fullmap-panel {
                flex-shrink: 0;
                z-index: 11020;
                background: #FFFFFF;
                color: #0F172A;
                border-radius: 20px 20px 0 0;
                padding: 14px 16px calc(14px + env(safe-area-inset-bottom, 0px));
                box-shadow: 0 -8px 30px rgba(15, 23, 42, 0.16);
                max-width: 100%;
                box-sizing: border-box;
            }
            .th-fullmap-overlay.kc-theme .th-fullmap-panel {
                background: #FFFDF7;
                border-top: 2px solid #D4A63D;
            }
            .th-fullmap-panel-inner { max-width: 720px; margin: 0 auto; }
            .th-fullmap-addr-row {
                display: flex;
                align-items: flex-start;
                justify-content: space-between;
                gap: 10px;
            }
            .th-fullmap-addr-title {
                display: flex;
                align-items: center;
                gap: 6px;
                font-size: 15px;
                font-weight: 800;
                color: #174B36;
                line-height: 1.25;
            }
            .th-fullmap-overlay.kc-theme .th-fullmap-addr-title { color: #171717; }
            .th-fullmap-addr-sub {
                font-size: 12.5px;
                color: #475569;
                margin: 3px 0 0;
                line-height: 1.35;
            }
            .th-fullmap-coords {
                display: none;
                font-size: 10.5px;
                font-weight: 600;
                color: #64748B;
                background: #F1F5F9;
                padding: 3px 8px;
                border-radius: 999px;
                white-space: nowrap;
                flex-shrink: 0;
                font-variant-numeric: tabular-nums;
            }
            .th-fullmap-alert {
                margin-top: 8px;
                padding: 7px 10px;
                border-radius: 9px;
                font-size: 11.5px;
                font-weight: 700;
                display: none;
            }
            .th-fullmap-alert.err { display: block; background: #FEF2F2; color: #991B1B; border: 1px solid #FECACA; }
            .th-fullmap-alert.warn { display: block; background: #FFFBEB; color: #92400E; border: 1px solid #FDE68A; }
            .th-fullmap-alert.ok { display: block; background: #F0FDF4; color: #166534; border: 1px solid #BBF7D0; }
        `;
        document.head.appendChild(style);
    }

    async function checkCoords(lat, lng, extra = {}) {
        const res = await fetch("/api/serviceability/check", {
            method: "POST",
            cache: "no-store",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                latitude: Number(lat),
                longitude: Number(lng),
                pincode: extra.pincode || "",
                address: extra.address || "",
                bypass_cache: true
            })
        });
        if (!res.ok) {
            const errData = await res.json().catch(() => ({}));
            throw new Error(errData.message || "Unable to verify serviceability");
        }
        return await res.json();
    }

    function loadGoogleMapsOnce(forceRetry = false) {
        if (forceRetry) {
            gMapsPromise = null;
            if (!String(gMapsAuthError || "").toLowerCase().includes("authorization failed")) {
                gMapsAuthError = null;
            }
        }
        if (gMapsAuthError && String(gMapsAuthError).toLowerCase().includes("authorization failed")) {
            return Promise.resolve(false);
        }
        if (gMapsLoaded && window.google?.maps?.Map) return Promise.resolve(true);
        if (window.google?.maps?.Map) {
            gMapsLoaded = true;
            return Promise.resolve(true);
        }
        if (gMapsPromise) return gMapsPromise;
        gMapsPromise = (async () => {
            try {
                const cfg = await fetch("/api/serviceability/maps-config", { cache: "no-store" }).then(r => r.json());
                if (!cfg?.keyConfigured || !cfg?.apiKey) {
                    console.warn("[Google Maps Config]:", cfg?.reason || "GOOGLE_MAPS_JS_API_KEY is not configured in the backend server environment.");
                    gMapsAuthError = "Live map preview is unavailable because the backend server is missing GOOGLE_MAPS_JS_API_KEY. Use address search or GPS above to verify delivery coverage.";
                    gMapsPromise = null;
                    return false;
                }
                await new Promise((resolve, reject) => {
                    const cbName = "__thGoogleMapsReady";
                    const existing = document.querySelector('script[src*="maps.googleapis.com/maps/api/js"]');
                    if (existing && window.google?.maps?.Map) {
                        resolve();
                        return;
                    }
                    if (existing && forceRetry) {
                        existing.remove();
                    }
                    const t = setTimeout(() => reject(new Error("Google Maps SDK load timeout")), 15000);
                    window[cbName] = () => {
                        clearTimeout(t);
                        resolve();
                    };
                    if (!existing || forceRetry) {
                        const s = document.createElement("script");
                        s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(cfg.apiKey)}&libraries=places&loading=async&callback=${cbName}`;
                        s.async = true;
                        s.defer = true;
                        s.onerror = () => { clearTimeout(t); reject(new Error("Google Maps SDK script failed to load")); };
                        document.head.appendChild(s);
                    }
                });
                gMapsLoaded = Boolean(window.google?.maps?.Map) && !String(gMapsAuthError || "").toLowerCase().includes("authorization failed");
                if (!gMapsLoaded) gMapsPromise = null;
                return gMapsLoaded;
            } catch (err) {
                console.warn("[Google Maps Loader]:", err?.message || err);
                gMapsPromise = null;
                return false;
            }
        })();
        return gMapsPromise;
    }

    async function fetchAutocomplete(query) {
        if (window.google?.maps?.places?.AutocompleteService) {
            try {
                if (!placesService) placesService = new google.maps.places.AutocompleteService();
                const gPreds = await new Promise((resolve) => {
                    placesService.getPlacePredictions(
                        { input: query, componentRestrictions: { country: "in" } },
                        (preds, status) => {
                            if (status === google.maps.places.PlacesServiceStatus.OK && Array.isArray(preds)) {
                                resolve(preds.map(p => ({
                                    place_id: p.place_id,
                                    main_text: p.structured_formatting?.main_text || p.description,
                                    secondary_text: p.structured_formatting?.secondary_text || ""
                                })));
                            } else resolve(null);
                        }
                    );
                });
                if (gPreds && gPreds.length) return gPreds;
            } catch (_) {}
        }
        const d = await fetch(`/api/serviceability/autocomplete?input=${encodeURIComponent(query)}`).then(r => r.json());
        return d.predictions || [];
    }

    async function resolvePlace(item) {
        let lat = item.dataset.lat ? Number(item.dataset.lat) : null;
        let lng = item.dataset.lng ? Number(item.dataset.lng) : null;
        if ((!isValidCoords(lat, lng)) && item.dataset.pid) {
            const pd = await fetch(`/api/serviceability/place-details?place_id=${encodeURIComponent(item.dataset.pid)}`).then(x => x.json()).catch(() => null);
            if (pd?.success && isValidCoords(pd.latitude, pd.longitude)) {
                lat = Number(pd.latitude);
                lng = Number(pd.longitude);
            }
        }
        if (!isValidCoords(lat, lng)) {
            const fg = await fetch(`/api/serviceability/reverse-geocode?q=${encodeURIComponent(item.dataset.label)}`).then(x => x.json()).catch(() => null);
            if (fg?.success && isValidCoords(fg.latitude, fg.longitude)) {
                lat = Number(fg.latitude);
                lng = Number(fg.longitude);
            }
        }
        return isValidCoords(lat, lng) ? { lat, lng } : null;
    }

    function setResolving(flag) {
        isResolving = flag;
        document.getElementById("thFullMapLoading")?.classList.toggle("show", flag);
        const btn1 = document.getElementById("thLocConfirmBtn");
        const btn2 = document.getElementById("thFullMapConfirmBtn");
        const hasValidPending = Boolean(pendingLocation?.result && isValidCoords(pendingLocation.latitude, pendingLocation.longitude));
        if (flag) {
            if (btn1 && !hasValidPending) btn1.disabled = true;
            if (btn2 && !hasValidPending) btn2.disabled = true;
        } else {
            if (btn1) btn1.disabled = !hasValidPending;
            if (btn2) btn2.disabled = !hasValidPending;
        }
    }

    function buildSvcCardsHtml(result) {
        const th = result?.services?.daily_essentials || {};
        const kc = result?.services?.meat_seafood || {};
        return `
            <div class="th-loc-status-grid">
                <div class="th-loc-svc-card ${th.available ? "ok" : "no"}">
                    <strong><span>Thulirva</span><span>${th.available ? "Available" : "Unavailable"}</span></strong>
                    <div>${th.available ? `Fee ₹${Number(th.delivery_charge || 0)} • Min ₹${Number(th.min_order || 0)}<br>${esc(th.eta || "Same-day / Next morning")}` : esc(th.reason || "Not deliverable here yet")}</div>
                </div>
                <div class="th-loc-svc-card ${kc.available ? "ok" : "no"}">
                    <strong><span>Kari &amp; Catch</span><span>${kc.available ? "Available" : "Unavailable"}</span></strong>
                    <div>${kc.available ? `Fee ₹${Number(kc.delivery_charge || 0)} • Min ₹${Number(kc.min_order || 0)}<br>${esc(kc.eta || "Scheduled Pre-Order Slot")}` : esc(kc.reason || "Not deliverable here yet")}</div>
                </div>
            </div>
        `;
    }

    function renderSheetState(loc) {
        const box = document.getElementById("thLocStatusPreview");
        const confirmBtn = document.getElementById("thLocConfirmBtn");
        if (!box) return;
        if (!loc?.result || !isValidCoords(loc.latitude, loc.longitude)) {
            box.innerHTML = `<p style="font-size:12.5px;color:#64748B;margin:4px 0 0;">Search an address, use GPS, or tap <strong>Choose Location on Map</strong> to check Thulirva &amp; Kari &amp; Catch delivery coverage.</p>`;
            if (confirmBtn) { confirmBtn.disabled = true; confirmBtn.textContent = "Confirm This Location"; }
            return;
        }
        const th = loc.result.services?.daily_essentials || {};
        const kc = loc.result.services?.meat_seafood || {};
        const headline = (th.available && kc.available)
            ? `<div style="font-size:13px;font-weight:800;color:#166534;">Delivery Available for Thulirva &amp; Kari &amp; Catch</div>`
            : (th.available || kc.available)
            ? `<div style="font-size:13px;font-weight:800;color:#92400E;">Partial Delivery Availability at Your Location</div>`
            : `<div style="font-size:13px;font-weight:800;color:#991B1B;">Sorry, We Currently Don't Deliver to This Location</div>`;
        const srcBadge = loc.source === "gps"
            ? `<span style="display:inline-block;background:#DCFCE7;color:#166534;font-size:10.5px;font-weight:700;padding:2px 7px;border-radius:999px;margin-left:6px;">GPS Verified</span>`
            : loc.source === "search"
            ? `<span style="display:inline-block;background:#E0F2FE;color:#075985;font-size:10.5px;font-weight:700;padding:2px 7px;border-radius:999px;margin-left:6px;">Manual Search</span>`
            : `<span style="display:inline-block;background:#F1F5F9;color:#475569;font-size:10.5px;font-weight:700;padding:2px 7px;border-radius:999px;margin-left:6px;">Map Pin</span>`;
        box.innerHTML = `
            ${headline}
            <div style="font-size:12px;color:#334155;margin:4px 0 2px;display:flex;align-items:center;flex-wrap:wrap;gap:2px;"><strong>${esc(loc.label || "Selected Location")}</strong>${loc.pincode ? ` • PIN ${esc(loc.pincode)}` : ""}${srcBadge}</div>
            <div style="font-size:11.5px;color:#64748B;margin-bottom:4px;">${esc(loc.address || "")}</div>
            ${buildSvcCardsHtml(loc.result)}
        `;
        if (confirmBtn) {
            confirmBtn.disabled = false;
            confirmBtn.textContent = "Confirm This Location";
        }
    }

    function renderFullMapPanel(loc, errorMsg = "") {
        const titleEl = document.getElementById("thFullMapAddrTitle");
        const subEl = document.getElementById("thFullMapAddrSub");
        const coordsEl = document.getElementById("thFullMapCoords");
        const alertEl = document.getElementById("thFullMapAlert");
        const svcEl = document.getElementById("thFullMapSvcCards");
        const confirmBtn = document.getElementById("thFullMapConfirmBtn");
        if (!titleEl) return;

        if (errorMsg) {
            titleEl.textContent = "Unable to verify location";
            subEl.textContent = "Move the map or search another locality, street or PIN code.";
            alertEl.className = "th-fullmap-alert err";
            alertEl.textContent = errorMsg;
            if (confirmBtn) confirmBtn.disabled = true;
            return;
        }
        if (!loc || !isValidCoords(loc.latitude, loc.longitude) || !loc.result) {
            titleEl.textContent = "Move map to select location";
            subEl.textContent = "Drag the map under the pin or search an address above.";
            coordsEl.textContent = "";
            coordsEl.style.display = "none";
            alertEl.className = "th-fullmap-alert";
            alertEl.textContent = "";
            svcEl.innerHTML = "";
            if (confirmBtn) confirmBtn.disabled = true;
            return;
        }

        const streetLocality = [loc.street, loc.label].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join(", ") || loc.label || "Selected Location";
        const cityPin = [loc.city, loc.state, loc.pincode ? `PIN ${loc.pincode}` : ""].filter(Boolean).join(" • ") || loc.address || "";
        titleEl.textContent = streetLocality;
        subEl.textContent = cityPin || loc.address || "";
        coordsEl.textContent = `${Number(loc.latitude).toFixed(5)}, ${Number(loc.longitude).toFixed(5)}`;
        coordsEl.style.display = "inline-block";
        svcEl.innerHTML = buildSvcCardsHtml(loc.result);

        const thOk = Boolean(loc.result.services?.daily_essentials?.available);
        const kcOk = Boolean(loc.result.services?.meat_seafood?.available);
        if (thOk && kcOk) {
            alertEl.className = "th-fullmap-alert ok";
            alertEl.textContent = "Delivery Available at Your Location for both Thulirva & Kari & Catch.";
        } else if (thOk || kcOk) {
            alertEl.className = "th-fullmap-alert warn";
            alertEl.textContent = thOk
                ? "Thulirva delivers here. Kari & Catch is currently unavailable at this pin."
                : "Kari & Catch delivers here. Thulirva is currently unavailable at this pin.";
        } else {
            alertEl.className = "th-fullmap-alert err";
            alertEl.textContent = "Sorry, We Currently Don't Deliver to This Location.";
        }
        if (confirmBtn) confirmBtn.disabled = false;
    }

    let lastPreviewKey = "";
    let lastPreviewAt = 0;

    async function reverseAndPreview(lat, lng, fallbackLabel = "", source = "map_pin") {
        if (!isValidCoords(lat, lng)) {
            renderFullMapPanel(null, "Invalid coordinates selected.");
            return;
        }
        const coordKey = `${Number(lat).toFixed(5)},${Number(lng).toFixed(5)}`;
        if (coordKey === lastPreviewKey && Date.now() - lastPreviewAt < 1200 && (isResolving || pendingLocation?.result)) {
            return;
        }
        lastPreviewKey = coordKey;
        lastPreviewAt = Date.now();
        const seq = ++previewSeq;
        setResolving(true);
        const msgEl = document.getElementById("thLocMsg");
        if (msgEl) { msgEl.className = "th-loc-msg"; msgEl.textContent = "Checking polygon delivery zones..."; }

        try {
            const geoPromise = fetch(`/api/serviceability/reverse-geocode?lat=${encodeURIComponent(lat)}&lng=${encodeURIComponent(lng)}`, { cache: "no-store" })
                .then(r => r.json()).catch(() => null);
            const svcPromise = checkCoords(lat, lng);
            const [geo, result] = await Promise.all([geoPromise, svcPromise]);
            if (seq !== previewSeq) return;

            const street = geo?.street || "";
            const label = geo?.area || geo?.city || fallbackLabel || "Selected Pin";
            const city = geo?.city || "";
            const state = geo?.state || "";
            const pincode = geo?.pincode || "";
            const address = geo?.address || `${Number(lat).toFixed(5)}, ${Number(lng).toFixed(5)}`;

            let finalResult = result;
            if (pincode) {
                try {
                    const withPin = await checkCoords(lat, lng, { pincode, address });
                    if (seq !== previewSeq) return;
                    finalResult = withPin;
                } catch (_) {}
            }

            pendingLocation = {
                label,
                street,
                city,
                state,
                address,
                pincode,
                source,
                latitude: Number(lat),
                longitude: Number(lng),
                result: finalResult
            };
            renderSheetState(pendingLocation);
            renderFullMapPanel(pendingLocation);
            if (msgEl) msgEl.textContent = "";
        } catch (err) {
            if (seq !== previewSeq) return;
            renderFullMapPanel(null, err.message || "Could not verify delivery coverage.");
            if (msgEl) { msgEl.className = "th-loc-msg err"; msgEl.textContent = err.message || "Location check failed."; }
        } finally {
            if (seq === previewSeq) setResolving(false);
        }
    }

    function applyCheckoutGuard(saved) {
        const activeState = saved?.result?.services?.[currentSvc];
        const btn = document.getElementById("placeOrderBtn") || document.getElementById("kcPlaceOrderBtn");
        if (!btn) return;
        if (saved?.result && activeState && !activeState.available) {
            btn.disabled = true;
            btn.dataset.locBlocked = "1";
            btn.textContent = "Delivery Unavailable at Location";
        } else if (btn.dataset.locBlocked === "1") {
            btn.disabled = false;
            delete btn.dataset.locBlocked;
            btn.textContent = currentSvc === "meat_seafood" ? "Place Pre-Order" : "Place Order";
        }
    }

    function applyAvailabilityUI(saved) {
        const labelText = saved?.label || "Select Your Delivery Location";
        document.querySelectorAll(".th-loc-pill .lbl, .kc-js-location").forEach(el => {
            el.textContent = labelText;
        });
        document.querySelectorAll(".th-loc-dot").forEach(dot => {
            dot.className = "th-loc-dot";
            if (saved?.result) {
                const m = saved.result.availability_mode;
                if (m === "both") dot.classList.add("ok");
                else if (m === "thulirva_only" || m === "kc_only") dot.classList.add("partial");
                else dot.classList.add("off");
            }
        });

        document.querySelectorAll(".th-loc-banner").forEach(el => el.remove());
        document.querySelectorAll(".th-svc-unavail-tag").forEach(el => el.remove());
        document.querySelectorAll(".th-sw-card, .kc-sw-card").forEach(el => {
            el.classList.remove("svc-disabled");
            el.removeAttribute("title");
        });

        if (!saved?.result) return;
        const thState = saved.result.services?.daily_essentials || {};
        const kcState = saved.result.services?.meat_seafood || {};
        const activeState = currentSvc === "meat_seafood" ? kcState : thState;
        // Keep both service cards clean & selectable — no false hardcoded "Unavailable" badges.
        // Service-specific availability is shown inside the location picker and validated at checkout.

        // Permanent green delivery banner removed per UX requirement.
        // Location status stays compact inside the header location pill (.th-loc-pill / #kcMobLocBtn).
        // Show an unavailable-location warning ONLY on checkout pages when delivery is blocked.
        if (!activeState.available && window.location.pathname.includes("checkout")) {
            const topBar = document.querySelector(".th-top-svc-bar, .kc-top-svc-bar") || document.body.firstChild;
            if (topBar && topBar.parentNode) {
                const b = document.createElement("div");
                b.className = "th-loc-banner";
                b.innerHTML = `<span>Sorry, We Currently Don't Deliver to This Location (${esc(saved.label)}).</span><button type="button" id="thLocChangeBannerBtn">Select Another Location</button>`;
                topBar.parentNode.insertBefore(b, topBar.nextSibling);
                b.querySelector("#thLocChangeBannerBtn").onclick = openLocationModal;
            }
        }

        applyCheckoutGuard(saved);
        window.dispatchEvent(new CustomEvent("thulirva:locationUpdated", { detail: saved }));
    }

    function commitConfirmedLocation() {
        if (!pendingLocation || !isValidCoords(pendingLocation.latitude, pendingLocation.longitude) || !pendingLocation.result) {
            return;
        }
        saveSelected(pendingLocation);
        applyAvailabilityUI(pendingLocation);
        // Persist confirmed location against the unified authenticated customer account (if signed in)
        const tok = localStorage.getItem("thulirva_token") || localStorage.getItem("token") || "";
        if (tok) {
            fetch("/api/serviceability/confirm-location", {
                method: "POST",
                headers: { "Content-Type": "application/json", "Authorization": `Bearer ${tok}` },
                body: JSON.stringify({
                    label: pendingLocation.label,
                    street: pendingLocation.street,
                    area: pendingLocation.label,
                    city: pendingLocation.city,
                    state: pendingLocation.state,
                    pincode: pendingLocation.pincode,
                    address: pendingLocation.address,
                    latitude: pendingLocation.latitude,
                    longitude: pendingLocation.longitude
                })
            }).catch(() => {});
        }
        document.getElementById("thLocFullMapOverlay")?.classList.remove("open");
        document.getElementById("thLocModalBg")?.classList.remove("open");
        unlockBodyScroll();
    }

    function wireAutocomplete(input, clearBtn, resultsEl, statusEl, onPickedCoords) {
        let debounce = null;
        input.addEventListener("input", () => {
            clearTimeout(debounce);
            const q = input.value.trim();
            if (clearBtn) clearBtn.style.display = q ? "inline-flex" : "none";
            if (q.length < 2) { resultsEl.style.display = "none"; return; }
            debounce = setTimeout(async () => {
                try {
                    const preds = await fetchAutocomplete(q);
                    if (!preds.length) {
                        resultsEl.style.display = "none";
                        if (statusEl) { statusEl.className = "th-loc-msg"; statusEl.textContent = "No places found. Try a locality, landmark or 6-digit PIN."; }
                        return;
                    }
                    if (statusEl) statusEl.textContent = "";
                    resultsEl.style.display = "block";
                    resultsEl.innerHTML = preds.slice(0, 6).map(p => `
                        <div class="th-loc-result-item" data-pid="${esc(p.place_id || "")}" data-lat="${esc(p.latitude || "")}" data-lng="${esc(p.longitude || "")}" data-label="${esc(p.main_text || p.description || "")}">
                            <span class="r-ic">${ICONS.pin}</span>
                            <div><strong>${esc(p.main_text || p.description || "")}</strong><div style="font-size:11.5px;color:#64748B;">${esc(p.secondary_text || "")}</div></div>
                        </div>
                    `).join("");
                    resultsEl.querySelectorAll(".th-loc-result-item").forEach(item => {
                        item.onclick = async () => {
                            const label = item.dataset.label;
                            resultsEl.style.display = "none";
                            input.value = label;
                            if (clearBtn) clearBtn.style.display = "inline-flex";
                            setResolving(true);
                            const coords = await resolvePlace(item);
                            if (coords) {
                                await onPickedCoords(coords.lat, coords.lng, label);
                            } else {
                                setResolving(false);
                                if (statusEl) { statusEl.className = "th-loc-msg err"; statusEl.textContent = "Unable to resolve coordinates for this address."; }
                            }
                        };
                    });
                } catch (_) {
                    if (statusEl) { statusEl.className = "th-loc-msg err"; statusEl.textContent = "Location search unavailable right now."; }
                }
            }, 300);
        });
        if (clearBtn) {
            clearBtn.onclick = () => {
                input.value = "";
                clearBtn.style.display = "none";
                resultsEl.style.display = "none";
                input.focus();
            };
        }
    }

    function requestGps(onCoords, onErr) {
        if (!navigator.geolocation) {
            onErr("GPS is not supported by this browser. Search your address above.", 0);
            return;
        }
        const mapErr = (err) => {
            if (err.code === 1) return "Location permission denied. Allow location access in browser settings or search your address above.";
            if (err.code === 2) return "GPS signal unavailable right now. Tap Retry GPS or search your area, street or PIN code.";
            if (err.code === 3) return "GPS request timed out. Tap Retry GPS or search your address above.";
            return "Unable to detect your GPS location. Tap Retry GPS or search your address above.";
        };
        const attempt = (highAccuracy) => {
            navigator.geolocation.getCurrentPosition(
                (pos) => onCoords(pos.coords.latitude, pos.coords.longitude, pos.coords.accuracy),
                (err) => {
                    // On TIMEOUT or POSITION_UNAVAILABLE during high-accuracy fix, retry once with balanced network/Wi-Fi location
                    if (highAccuracy && (err.code === 2 || err.code === 3)) {
                        attempt(false);
                        return;
                    }
                    onErr(mapErr(err), err.code || 2);
                },
                highAccuracy
                    ? { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 }
                    : { enableHighAccuracy: false, timeout: 15000, maximumAge: 120000 }
            );
        };
        attempt(true);
    }

    function renderGpsNotice(targetEl, errMsg, isOverlay, retryFn) {
        if (!targetEl) return;
        const hasValidManual = Boolean(pendingLocation?.result && isValidCoords(pendingLocation.latitude, pendingLocation.longitude));
        if (hasValidManual) {
            // Preserve valid manually selected location; only show a subtle non-blocking note
            const noteId = isOverlay ? "thFullMapGpsNote" : "thSheetGpsNote";
            let note = document.getElementById(noteId);
            if (!note) {
                note = document.createElement("div");
                note.id = noteId;
                note.style.cssText = "font-size:11.5px;color:#92400E;background:#FFFBEB;border:1px solid #FDE68A;border-radius:8px;padding:6px 9px;margin-top:6px;display:flex;align-items:center;justify-content:space-between;gap:8px;";
                targetEl.parentNode?.insertBefore(note, targetEl.nextSibling);
            }
            note.innerHTML = `<span>GPS unavailable — keeping your selected address.</span><button type="button" style="border:1px solid #D97706;background:#FFFFFF;color:#92400E;border-radius:6px;padding:2px 8px;font-size:11px;font-weight:700;cursor:pointer;white-space:nowrap;">Retry GPS</button>`;
            note.querySelector("button").onclick = () => { note.remove(); retryFn(); };
            return;
        }
        targetEl.className = isOverlay ? "th-fullmap-alert err" : "th-loc-msg err";
        targetEl.innerHTML = `<span>${esc(errMsg)}</span> <button type="button" style="margin-left:6px;border:1px solid currentColor;background:transparent;color:inherit;border-radius:6px;padding:2px 8px;font-size:11px;font-weight:700;cursor:pointer;">Retry GPS</button>`;
        const rb = targetEl.querySelector("button");
        if (rb) rb.onclick = retryFn;
    }

    function ensureFullMap() {
        let ov = document.getElementById("thLocFullMapOverlay");
        if (ov) return ov;
        ov = document.createElement("div");
        ov.id = "thLocFullMapOverlay";
        ov.className = `th-fullmap-overlay ${isKcPage ? "kc-theme" : ""}`;
        ov.setAttribute("role", "dialog");
        ov.setAttribute("aria-modal", "true");
        ov.setAttribute("aria-label", "Choose Delivery Location on Map");
        ov.innerHTML = `
            <div class="th-fullmap-topbar">
                <div class="th-fullmap-top-row">
                    <button type="button" id="thFullMapBackBtn" class="th-fullmap-back" aria-label="Back">${ICONS.back}</button>
                    <div class="th-fullmap-search-card">
                        <div class="th-loc-search-wrap">
                            <span class="ic">${ICONS.search}</span>
                            <input type="search" id="thFullMapSearchInput" class="th-loc-search" placeholder="Search area, street, landmark or PIN..." autocomplete="off">
                            <button type="button" id="thFullMapClearBtn" class="th-loc-clear-btn" aria-label="Clear search">&times;</button>
                        </div>
                    </div>
                </div>
                <div id="thFullMapResults" class="th-loc-results th-fullmap-sugg"></div>
            </div>

            <div class="th-fullmap-stage">
                <div id="thFullMapCanvas"></div>
                <div id="thFullMapLoading" class="th-fullmap-loading-chip"><span class="th-spin"></span><span>Finding your address...</span></div>
                <div id="thFullMapPin" class="th-fullmap-pin-wrap" aria-hidden="true">
                    <span class="th-fullmap-pin-tip">Move map to adjust pin</span>
                    ${ICONS.centerPin}
                    <span class="th-fullmap-pin-shadow"></span>
                </div>
                <div class="th-fullmap-controls">
                    <button type="button" id="thFullMapZoomIn" class="th-map-ctrl-btn" aria-label="Zoom in">${ICONS.plus}</button>
                    <button type="button" id="thFullMapZoomOut" class="th-map-ctrl-btn" aria-label="Zoom out">${ICONS.minus}</button>
                    <button type="button" id="thFullMapGpsBtn" class="th-map-ctrl-btn gps" aria-label="Use current GPS location">${ICONS.gps}</button>
                </div>
            </div>

            <div class="th-fullmap-panel">
                <div class="th-fullmap-panel-inner">
                    <div class="th-fullmap-addr-row">
                        <div style="min-width:0;">
                            <div class="th-fullmap-addr-title">${ICONS.pin}<span id="thFullMapAddrTitle">Move map to select location</span></div>
                            <p id="thFullMapAddrSub" class="th-fullmap-addr-sub">Drag the map under the pin or search an address above.</p>
                        </div>
                        <span id="thFullMapCoords" class="th-fullmap-coords">—</span>
                    </div>
                    <div id="thFullMapAlert" class="th-fullmap-alert"></div>
                    <div id="thFullMapSvcCards"></div>
                    <button type="button" id="thFullMapConfirmBtn" class="th-loc-confirm-btn" disabled>Confirm This Location</button>
                </div>
            </div>
        `;
        document.body.appendChild(ov);

        ov.querySelector("#thFullMapBackBtn").onclick = () => {
            ov.classList.remove("open");
            if (openedFromSheet) {
                ensureSheet().classList.add("open");
            }
            unlockBodyScroll();
        };

        ov.querySelector("#thFullMapConfirmBtn").onclick = commitConfirmedLocation;

        ov.querySelector("#thFullMapZoomIn").onclick = () => {
            if (fullMap) fullMap.setZoom((fullMap.getZoom() || 15) + 1);
        };
        ov.querySelector("#thFullMapZoomOut").onclick = () => {
            if (fullMap) fullMap.setZoom(Math.max(5, (fullMap.getZoom() || 15) - 1));
        };
        const triggerFullMapGps = () => {
            document.getElementById("thFullMapGpsNote")?.remove();
            setResolving(true);
            requestGps(
                async (lat, lng, accuracy) => {
                    if (fullMap) {
                        fullMap.panTo({ lat, lng });
                        if ((fullMap.getZoom() || 15) < 16) fullMap.setZoom(16);
                    }
                    await reverseAndPreview(lat, lng, "Current Location", "gps");
                    if (accuracy > 500) {
                        const alertEl = document.getElementById("thFullMapAlert");
                        if (alertEl) alertEl.textContent = `${alertEl.textContent} (GPS accuracy ±${Math.round(accuracy)}m — adjust pin if needed.)`;
                    }
                },
                (errMsg) => {
                    setResolving(false);
                    renderGpsNotice(document.getElementById("thFullMapAlert"), errMsg, true, triggerFullMapGps);
                }
            );
        };
        ov.querySelector("#thFullMapGpsBtn").onclick = triggerFullMapGps;

        wireAutocomplete(
            ov.querySelector("#thFullMapSearchInput"),
            ov.querySelector("#thFullMapClearBtn"),
            ov.querySelector("#thFullMapResults"),
            null,
            async (lat, lng, label) => {
                if (fullMap) {
                    fullMap.panTo({ lat, lng });
                    fullMap.setZoom(16);
                }
                await reverseAndPreview(lat, lng, label, "search");
            }
        );

        return ov;
    }

    async function openFullMap(opts = {}) {
        const ov = ensureFullMap();
        const sheet = document.getElementById("thLocModalBg");
        openedFromSheet = Boolean(opts.fromSheet ?? sheet?.classList.contains("open"));
        if (sheet) sheet.classList.remove("open");

        const seed = pendingLocation || loadSaved();
        const startLat = isValidCoords(seed?.latitude, seed?.longitude) ? Number(seed.latitude) : DEFAULT_CENTER.lat;
        const startLng = isValidCoords(seed?.latitude, seed?.longitude) ? Number(seed.longitude) : DEFAULT_CENTER.lng;

        ov.classList.add("open");
        lockBodyScroll();
        renderFullMapPanel(seed);

        const canvas = document.getElementById("thFullMapCanvas");
        const pinEl = document.getElementById("thFullMapPin");
        const ok = await loadGoogleMapsOnce(Boolean(opts.forceRetry));
        if (!ok) {
            if (pinEl) pinEl.style.display = "none";
            if (canvas) {
                const headline = gMapsAuthError ? "Map Preview Unavailable" : "Interactive Map Tiles Unavailable";
                const desc = gMapsAuthError || "Live Google Maps tiles could not load in this browser/network. Use the search bar above or tap the GPS button to verify exact polygon delivery coverage.";
                canvas.innerHTML = `
                    <div class="th-fullmap-fallback">
                        ${ICONS.map}
                        <strong style="margin-top:10px;font-size:15px;">${esc(headline)}</strong>
                        <p>${esc(desc)}</p>
                        <button type="button" id="thRetryMapBtn" style="margin-top:14px;padding:9px 16px;border-radius:10px;border:1.5px solid #D4A63D;background:#171717;color:#E8C66F;font-weight:700;font-size:12.5px;cursor:pointer;">Retry Loading Map</button>
                    </div>
                `;
                canvas.querySelector("#thRetryMapBtn").onclick = () => openFullMap({ fromSheet: openedFromSheet, forceRetry: true });
            }
            if (seed?.latitude && seed?.longitude && !seed.result) {
                reverseAndPreview(startLat, startLng, seed.label || "");
            }
            return;
        }

        if (pinEl) pinEl.style.display = "flex";
        const center = { lat: startLat, lng: startLng };
        // Wait for layout frame so overlay flex container has real non-zero dimensions
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        if (gMapsAuthError && String(gMapsAuthError).toLowerCase().includes("authorization failed")) {
            return;
        }
        if (!fullMap) {
            canvas.innerHTML = "";
            fullMap = new google.maps.Map(canvas, {
                center,
                zoom: 16,
                gestureHandling: "greedy",
                disableDefaultUI: true,
                clickableIcons: false
            });
            fullMap.addListener("dragstart", () => {
                pinEl?.classList.add("dragging");
            });
            fullMap.addListener("dragend", () => {
                pinEl?.classList.remove("dragging");
            });
            fullMap.addListener("idle", () => {
                pinEl?.classList.remove("dragging");
                if (!ov.classList.contains("open")) return;
                clearTimeout(idleTimer);
                idleTimer = setTimeout(() => {
                    const c = fullMap.getCenter();
                    if (!c) return;
                    const la = c.lat();
                    const ln = c.lng();
                    if (pendingLocation && Math.abs(pendingLocation.latitude - la) < 0.00008 && Math.abs(pendingLocation.longitude - ln) < 0.00008 && pendingLocation.result) {
                        return;
                    }
                    reverseAndPreview(la, ln);
                }, 350);
            });
            window.addEventListener("resize", () => {
                if (fullMap && ov.classList.contains("open")) {
                    const c = fullMap.getCenter() || center;
                    google.maps.event.trigger(fullMap, "resize");
                    fullMap.setCenter(c);
                }
            });
        } else {
            google.maps.event.trigger(fullMap, "resize");
            fullMap.setCenter(center);
        }

        if (!pendingLocation?.result && isValidCoords(startLat, startLng)) {
            reverseAndPreview(startLat, startLng);
        }
    }

    function ensureSheet() {
        let bg = document.getElementById("thLocModalBg");
        if (bg) return bg;
        bg = document.createElement("div");
        bg.id = "thLocModalBg";
        bg.className = "th-loc-modal-bg";
        bg.innerHTML = `
            <div class="th-loc-modal ${isKcPage ? "kc-theme" : ""}" role="dialog" aria-modal="true" aria-label="Select Your Delivery Location">
                <div class="th-loc-modal-head">
                    <h3>Select Your Delivery Location</h3>
                    <button type="button" id="thLocCloseBtn" class="th-loc-icon-btn" aria-label="Close">${ICONS.close}</button>
                </div>
                <div class="th-loc-search-row">
                    <div class="th-loc-search-wrap">
                        <span class="ic">${ICONS.search}</span>
                        <input type="search" id="thLocSearchInput" class="th-loc-search" placeholder="Search area or PIN code..." autocomplete="off">
                        <button type="button" id="thLocClearBtn" class="th-loc-clear-btn" aria-label="Clear search">&times;</button>
                    </div>
                    <button type="button" id="thLocGpsBtn" class="th-loc-gps-pill">${ICONS.gps}<span>GPS</span></button>
                </div>
                <div id="thLocMsg" class="th-loc-msg"></div>
                <div id="thLocResults" class="th-loc-results"></div>
                <button type="button" id="thChooseOnMapBtn" class="th-loc-map-launch">
                    <span class="th-loc-map-launch-left">
                        <span class="th-loc-map-launch-icon">${ICONS.map}</span>
                        <span>
                            <strong>Choose Location on Map</strong>
                            <small>Drag full-screen pin for exact doorstep coverage</small>
                        </span>
                    </span>
                    <span class="th-loc-map-launch-tag">Open Map</span>
                </button>
                <div id="thLocStatusPreview"></div>
                <button type="button" id="thLocConfirmBtn" class="th-loc-confirm-btn" disabled>Confirm This Location</button>
            </div>
        `;
        document.body.appendChild(bg);

        bg.addEventListener("click", (e) => {
            if (e.target === bg) {
                bg.classList.remove("open");
                unlockBodyScroll();
            }
        });
        bg.querySelector("#thLocCloseBtn").onclick = () => {
            bg.classList.remove("open");
            unlockBodyScroll();
        };
        bg.querySelector("#thChooseOnMapBtn").onclick = () => openFullMap({ fromSheet: true });
        bg.querySelector("#thLocConfirmBtn").onclick = commitConfirmedLocation;

        const msgEl = bg.querySelector("#thLocMsg");
        const triggerSheetGps = () => {
            document.getElementById("thSheetGpsNote")?.remove();
            if (msgEl) { msgEl.className = "th-loc-msg"; msgEl.textContent = "Detecting your GPS location..."; }
            requestGps(
                async (lat, lng, accuracy) => {
                    await reverseAndPreview(lat, lng, "Current Location", "gps");
                    if (accuracy > 500 && msgEl) {
                        msgEl.textContent = `GPS accuracy ±${Math.round(accuracy)}m — open the map to adjust your pin.`;
                    }
                },
                (errMsg) => {
                    if (pendingLocation?.result && msgEl) msgEl.textContent = "";
                    renderGpsNotice(msgEl, errMsg, false, triggerSheetGps);
                }
            );
        };
        bg.querySelector("#thLocGpsBtn").onclick = triggerSheetGps;

        wireAutocomplete(
            bg.querySelector("#thLocSearchInput"),
            bg.querySelector("#thLocClearBtn"),
            bg.querySelector("#thLocResults"),
            msgEl,
            async (lat, lng, label) => reverseAndPreview(lat, lng, label, "search")
        );

        return bg;
    }

    function openLocationModal() {
        const bg = ensureSheet();
        const saved = loadSaved();
        pendingLocation = saved;
        renderSheetState(saved);
        bg.classList.add("open");
        lockBodyScroll();
    }

    function mountPill() {
        injectStyles();
        const slots = document.querySelectorAll("[data-shared-loc-slot]");
        if (slots.length) {
            slots.forEach((slot, idx) => {
                if (slot.querySelector(".th-loc-pill")) return;
                const btn = document.createElement("button");
                btn.type = "button";
                if (idx === 0) btn.id = "thLocPillBtn";
                btn.className = "th-loc-pill";
                btn.style.maxWidth = "420px";
                btn.style.width = "100%";
                btn.style.justifyContent = "center";
                btn.innerHTML = `<span class="th-loc-dot"></span>${ICONS.pin}<span class="lbl">Select Your Delivery Location</span>`;
                btn.onclick = openLocationModal;
                slot.appendChild(btn);
            });
        } else {
            const bar = document.querySelector(".th-top-svc-inner, .kc-top-svc-inner");
            if (bar && !document.getElementById("thLocPillBtn")) {
                const btn = document.createElement("button");
                btn.type = "button";
                btn.id = "thLocPillBtn";
                btn.className = "th-loc-pill";
                btn.innerHTML = `<span class="th-loc-dot"></span>${ICONS.pin}<span class="lbl">Select Your Delivery Location</span>`;
                btn.onclick = openLocationModal;
                bar.appendChild(btn);
            }
        }
        const saved = loadSaved();
        applyAvailabilityUI(saved);
        if (window.location.pathname.includes("checkout")) {
            const mo = new MutationObserver(() => applyCheckoutGuard(loadSaved()));
            mo.observe(document.body, { childList: true, subtree: true });
            setTimeout(() => mo.disconnect(), 15000);
        }
        if (saved?.latitude && saved?.longitude) {
            checkCoords(saved.latitude, saved.longitude, { pincode: saved.pincode, address: saved.address })
                .then(res => {
                    const fresh = { ...saved, result: res };
                    saveSelected(fresh);
                    applyAvailabilityUI(fresh);
                })
                .catch(() => {});
        }
    }

    window.ThulirvaLocation = {
        openModal: openLocationModal,
        openFullMap: () => openFullMap({ fromSheet: false }),
        getSelected: loadSaved,
        checkCoords
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setTimeout(mountPill, 150));
    else setTimeout(mountPill, 150);
})();
