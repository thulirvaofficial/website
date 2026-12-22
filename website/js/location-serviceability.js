/* ==========================================================================
   THULIRVA & KARI & CATCH — INTERACTIVE GOOGLE MAPS LOCATION SELECTOR
   Features:
     - Location icon + "Select Your Delivery Location" pill on desktop & mobile
     - Google Places search + GPS detection (graceful permission handling)
     - Interactive Google Map with draggable movable pin + click-to-move
     - Explicit "Confirm Delivery Location" action
     - Independent Thulirva vs Kari & Catch polygon serviceability validation
     - Checkout button protection blocking non-serviceable delivery orders
   ========================================================================== */
(function () {
    if (window._thulirvaLocInit) return;
    window._thulirvaLocInit = true;

    const STORAGE_KEY = "thulirva_selected_location_v1";
    const isKcPage = window.location.pathname.replace(/\\/g, "/").startsWith("/kc");
    const currentSvc = isKcPage ? "meat_seafood" : "daily_essentials";
    const PIN_SVG = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`;

    let modalMap = null;
    let modalMarker = null;
    let gMapsLoaded = false;
    let pendingLocation = null;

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
                background: rgba(255,255,255,0.08);
                border-color: rgba(212, 166, 61, 0.55);
                color: #FFFDF7;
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
            .th-loc-modal-bg {
                position: fixed;
                inset: 0;
                z-index: 10500;
                background: rgba(15, 23, 42, 0.62);
                display: none;
                align-items: center;
                justify-content: center;
                padding: 14px;
            }
            .th-loc-modal-bg.open { display: flex; }
            .th-loc-modal {
                background: #FFFFFF;
                color: #1E293B;
                border-radius: 18px;
                width: 100%;
                max-width: 540px;
                max-height: 92vh;
                overflow-y: auto;
                padding: 18px;
                font-family: "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif;
                box-shadow: 0 24px 60px rgba(0,0,0,0.32);
            }
            .th-loc-modal.kc-theme { border: 2px solid #D4A63D; }
            .th-loc-modal h3 { margin: 0; font-size: 17px; font-weight: 800; color: #174B36; }
            .th-loc-modal.kc-theme h3 { color: #171717; }
            .th-loc-search-row { display: flex; gap: 8px; margin: 12px 0 8px; flex-wrap: wrap; }
            .th-loc-search {
                flex: 1;
                min-width: 190px;
                box-sizing: border-box;
                padding: 10px 12px;
                border: 1.5px solid #CBD5E1;
                border-radius: 10px;
                font-size: 13px;
                font-family: inherit;
            }
            .th-loc-gps-btn {
                padding: 10px 12px;
                border-radius: 10px;
                border: 1.5px solid #174B36;
                background: #EAF3EC;
                color: #174B36;
                font-weight: 700;
                font-size: 12.5px;
                cursor: pointer;
                white-space: nowrap;
            }
            .th-loc-modal.kc-theme .th-loc-gps-btn {
                border-color: #D4A63D;
                background: #171717;
                color: #E8C66F;
            }
            #thLocInteractiveMap {
                width: 100%;
                height: 220px;
                border-radius: 12px;
                border: 1.5px solid #E2E8F0;
                background: #EEF2EE;
                margin-bottom: 10px;
                display: flex;
                align-items: center;
                justify-content: center;
                text-align: center;
                font-size: 12.5px;
                color: #475569;
                padding: 10px;
                box-sizing: border-box;
            }
            .th-loc-results {
                border: 1px solid #E2E8F0;
                border-radius: 10px;
                overflow: hidden;
                margin-bottom: 10px;
                display: none;
            }
            .th-loc-result-item { padding: 9px 12px; border-bottom: 1px solid #F1F5F9; cursor: pointer; font-size: 12.5px; }
            .th-loc-result-item:hover { background: #F8FAFC; }
            .th-loc-status-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 8px; }
            .th-loc-svc-card { border-radius: 11px; padding: 10px; border: 1.5px solid #E2E8F0; font-size: 12px; }
            .th-loc-svc-card.ok { background: #F0FDF4; border-color: #86EFAC; color: #14532D; }
            .th-loc-svc-card.no { background: #FEF2F2; border-color: #FCA5A5; color: #7F1D1D; }
            .th-loc-confirm-btn {
                width: 100%;
                margin-top: 12px;
                padding: 11px 16px;
                border-radius: 11px;
                border: none;
                background: #174B36;
                color: #FFFFFF;
                font-weight: 800;
                font-size: 14px;
                cursor: pointer;
            }
            .th-loc-modal.kc-theme .th-loc-confirm-btn { background: #171717; color: #E8C66F; border: 1.5px solid #D4A63D; }
            .th-loc-confirm-btn:disabled { opacity: 0.48; cursor: not-allowed; }
        `;
        document.head.appendChild(style);
    }

    async function checkCoords(lat, lng, extra = {}) {
        const res = await fetch("/api/serviceability/check", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                latitude: lat,
                longitude: lng,
                pincode: extra.pincode || "",
                address: extra.address || ""
            })
        });
        return await res.json();
    }

    async function loadGoogleMapsOnce() {
        if (gMapsLoaded && window.google?.maps) return true;
        try {
            const cfg = await fetch("/api/serviceability/maps-config").then(r => r.json());
            if (!cfg.keyConfigured || !cfg.apiKey) return false;
            await new Promise((resolve, reject) => {
                const s = document.createElement("script");
                s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(cfg.apiKey)}&libraries=places`;
                s.async = true;
                s.onload = resolve;
                s.onerror = reject;
                document.head.appendChild(s);
            });
            gMapsLoaded = true;
            return true;
        } catch (_) {
            return false;
        }
    }

    async function reverseAndPreview(lat, lng, fallbackLabel) {
        const msgEl = document.getElementById("thLocMsg");
        if (msgEl) msgEl.textContent = "Checking polygon delivery zones...";
        let label = fallbackLabel || "Selected Pin";
        let address = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
        let pincode = "";
        try {
            const geo = await fetch(`/api/serviceability/reverse-geocode?lat=${lat}&lng=${lng}`).then(r => r.json());
            if (geo && geo.success) {
                label = geo.area || geo.city || label;
                address = geo.address || address;
                pincode = geo.pincode || "";
            }
        } catch (_) {}
        const result = await checkCoords(lat, lng, { pincode, address });
        pendingLocation = { label, address, pincode, latitude: lat, longitude: lng, result };
        renderModalState(pendingLocation);
        if (msgEl) msgEl.textContent = "";
    }

    async function initModalMap(lat, lng) {
        const el = document.getElementById("thLocInteractiveMap");
        if (!el) return;
        const ok = await loadGoogleMapsOnce();
        if (!ok) {
            el.innerHTML = `Interactive map preview unavailable in this browser environment.<br>Use address search or GPS above to verify exact polygon coverage.`;
            return;
        }
        const center = { lat: Number(lat || 13.0403), lng: Number(lng || 80.1723) };
        if (!modalMap) {
            el.innerHTML = "";
            modalMap = new google.maps.Map(el, {
                center,
                zoom: 14,
                streetViewControl: false,
                mapTypeControl: false,
                fullscreenControl: false
            });
            modalMarker = new google.maps.Marker({ position: center, map: modalMap, draggable: true, title: "Drag to exact delivery pin" });
            modalMarker.addListener("dragend", () => {
                const pos = modalMarker.getPosition();
                reverseAndPreview(pos.lat(), pos.lng());
            });
            modalMap.addListener("click", (evt) => {
                modalMarker.setPosition(evt.latLng);
                reverseAndPreview(evt.latLng.lat(), evt.latLng.lng());
            });
        } else {
            modalMap.panTo(center);
            modalMarker.setPosition(center);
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
        const dot = document.querySelector(".th-loc-dot");
        const lbl = document.querySelector(".th-loc-pill .lbl");
        if (lbl) lbl.textContent = saved?.label || "Select Your Delivery Location";
        if (dot) {
            dot.className = "th-loc-dot";
            if (saved?.result) {
                const m = saved.result.availability_mode;
                if (m === "both") dot.classList.add("ok");
                else if (m === "thulirva_only" || m === "kc_only") dot.classList.add("partial");
                else dot.classList.add("off");
            }
        }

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

        if (!kcState.available) {
            document.querySelectorAll('.th-sw-card[href*="/kc"], .kc-sw-card[href*="/kc"]').forEach(el => {
                el.classList.add("svc-disabled");
                el.title = kcState.reason || "Sorry, We Currently Don't Deliver Kari & Catch to This Location";
                const strong = el.querySelector("strong");
                if (strong && !strong.querySelector(".th-svc-unavail-tag")) {
                    const t = document.createElement("span");
                    t.className = "th-svc-unavail-tag";
                    t.textContent = "Unavailable";
                    strong.appendChild(t);
                }
            });
        }
        if (!thState.available) {
            document.querySelectorAll('.th-sw-card[href*="/index.html"], .kc-sw-card[href*="/index.html"]').forEach(el => {
                el.classList.add("svc-disabled");
                el.title = thState.reason || "Sorry, We Currently Don't Deliver Thulirva to This Location";
                const strong = el.querySelector("strong");
                if (strong && !strong.querySelector(".th-svc-unavail-tag")) {
                    const t = document.createElement("span");
                    t.className = "th-svc-unavail-tag";
                    t.textContent = "Unavailable";
                    strong.appendChild(t);
                }
            });
        }

        const topBar = document.querySelector(".th-top-svc-bar, .kc-top-svc-bar") || document.body.firstChild;
        if (topBar && topBar.parentNode) {
            const b = document.createElement("div");
            if (!activeState.available) {
                b.className = "th-loc-banner";
                b.innerHTML = `<span>Sorry, We Currently Don't Deliver to This Location (${saved.label}).</span><button type="button" id="thLocChangeBannerBtn">Select Another Location</button>`;
            } else {
                b.className = "th-loc-banner ok";
                b.innerHTML = `<span>Delivery Available at Your Location (${saved.label}) &bull; Fee ₹${activeState.delivery_charge} &bull; ${activeState.eta}</span><button type="button" id="thLocChangeBannerBtn">Change</button>`;
            }
            topBar.parentNode.insertBefore(b, topBar.nextSibling);
            b.querySelector("#thLocChangeBannerBtn").onclick = openLocationModal;
        }

        applyCheckoutGuard(saved);
        window.dispatchEvent(new CustomEvent("thulirva:locationUpdated", { detail: saved }));
    }

    function renderModalState(loc) {
        const box = document.getElementById("thLocStatusPreview");
        const confirmBtn = document.getElementById("thLocConfirmBtn");
        if (!box) return;
        if (!loc?.result) {
            box.innerHTML = `<p style="font-size:12.5px;color:#64748B;margin:6px 0 0;">Search an address, drag the map pin, or use GPS to verify Thulirva &amp; Kari &amp; Catch delivery availability.</p>`;
            if (confirmBtn) confirmBtn.disabled = true;
            return;
        }
        const th = loc.result.services?.daily_essentials || {};
        const kc = loc.result.services?.meat_seafood || {};
        const headline = (th.available || kc.available)
            ? `<div style="font-size:13px;font-weight:800;color:#166534;">Delivery Available at Your Location</div>`
            : `<div style="font-size:13px;font-weight:800;color:#991B1B;">Sorry, We Currently Don't Deliver to This Location</div>`;
        box.innerHTML = `
            ${headline}
            <div style="font-size:12px;color:#334155;margin:3px 0 6px;">${loc.address || loc.label}</div>
            <div class="th-loc-status-grid">
                <div class="th-loc-svc-card ${th.available ? "ok" : "no"}">
                    <strong>Thulirva</strong>
                    <div>${th.available ? `Available • ₹${th.delivery_charge} fee<br>Min ₹${th.min_order} • ${th.eta}` : (th.reason || "Not available here")}</div>
                </div>
                <div class="th-loc-svc-card ${kc.available ? "ok" : "no"}">
                    <strong>Kari &amp; Catch</strong>
                    <div>${kc.available ? `Available • ₹${kc.delivery_charge} fee<br>Min ₹${kc.min_order}${kc.preorder_enabled ? " • Pre-Order" : ""}` : (kc.reason || "Not available here")}</div>
                </div>
            </div>
        `;
        if (confirmBtn) {
            confirmBtn.disabled = false;
            confirmBtn.textContent = (th.available || kc.available)
                ? "Confirm Delivery Location"
                : "Select Another Location";
        }
    }

    function ensureModal() {
        let bg = document.getElementById("thLocModalBg");
        if (bg) return bg;
        bg = document.createElement("div");
        bg.id = "thLocModalBg";
        bg.className = "th-loc-modal-bg";
        bg.innerHTML = `
            <div class="th-loc-modal ${isKcPage ? "kc-theme" : ""}" role="dialog" aria-modal="true" aria-label="Select Your Delivery Location">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                    <h3>Select Your Delivery Location</h3>
                    <button type="button" id="thLocCloseBtn" style="border:none;background:none;font-size:22px;cursor:pointer;color:#475569;">&times;</button>
                </div>
                <div class="th-loc-search-row">
                    <input type="search" id="thLocSearchInput" class="th-loc-search" placeholder="Search area, street, landmark or PIN code..." autocomplete="off">
                    <button type="button" id="thLocGpsBtn" class="th-loc-gps-btn">Use My Location</button>
                </div>
                <div id="thLocMsg" style="font-size:12px;color:#475569;margin-bottom:6px;"></div>
                <div id="thLocResults" class="th-loc-results"></div>
                <div id="thLocInteractiveMap">Loading interactive map...</div>
                <div id="thLocStatusPreview"></div>
                <button type="button" id="thLocConfirmBtn" class="th-loc-confirm-btn" disabled>Confirm Delivery Location</button>
            </div>
        `;
        document.body.appendChild(bg);

        bg.addEventListener("click", (e) => { if (e.target === bg) bg.classList.remove("open"); });
        bg.querySelector("#thLocCloseBtn").onclick = () => bg.classList.remove("open");

        bg.querySelector("#thLocConfirmBtn").onclick = () => {
            if (!pendingLocation) return;
            const th = pendingLocation.result?.services?.daily_essentials?.available;
            const kc = pendingLocation.result?.services?.meat_seafood?.available;
            saveSelected(pendingLocation);
            applyAvailabilityUI(pendingLocation);
            if (th || kc) {
                bg.classList.remove("open");
            } else {
                bg.querySelector("#thLocSearchInput").focus();
            }
        };

        let debounce = null;
        const input = bg.querySelector("#thLocSearchInput");
        const resultsEl = bg.querySelector("#thLocResults");
        const msgEl = bg.querySelector("#thLocMsg");

        input.addEventListener("input", () => {
            clearTimeout(debounce);
            const q = input.value.trim();
            if (q.length < 2) { resultsEl.style.display = "none"; return; }
            debounce = setTimeout(async () => {
                try {
                    const d = await fetch(`/api/serviceability/autocomplete?input=${encodeURIComponent(q)}`).then(r => r.json());
                    const preds = d.predictions || [];
                    if (!preds.length) {
                        resultsEl.style.display = "none";
                        msgEl.textContent = "No places found. Try a street name, locality or 6-digit PIN.";
                        return;
                    }
                    msgEl.textContent = "";
                    resultsEl.style.display = "block";
                    resultsEl.innerHTML = preds.slice(0, 6).map(p =>
                        `<div class="th-loc-result-item" data-pid="${p.place_id}" data-lat="${p.latitude || ""}" data-lng="${p.longitude || ""}" data-label="${(p.main_text || p.description).replace(/"/g, "&quot;")}"><strong>${p.main_text || p.description}</strong><div style="font-size:11.5px;color:#64748B;">${p.secondary_text || ""}</div></div>`
                    ).join("");
                    resultsEl.querySelectorAll(".th-loc-result-item").forEach(item => {
                        item.onclick = async () => {
                            let lat = item.dataset.lat ? Number(item.dataset.lat) : null;
                            let lng = item.dataset.lng ? Number(item.dataset.lng) : null;
                            if ((!lat || !lng) && item.dataset.pid) {
                                const pd = await fetch(`/api/serviceability/place-details?place_id=${encodeURIComponent(item.dataset.pid)}`).then(x => x.json()).catch(() => null);
                                if (pd && pd.success) { lat = pd.latitude; lng = pd.longitude; }
                            }
                            if (!lat || !lng) {
                                const fg = await fetch(`/api/serviceability/reverse-geocode?q=${encodeURIComponent(item.dataset.label)}`).then(x => x.json()).catch(() => null);
                                if (fg && fg.success) { lat = fg.latitude; lng = fg.longitude; }
                            }
                            if (lat && lng) {
                                resultsEl.style.display = "none";
                                if (modalMap && modalMarker) {
                                    modalMap.panTo({ lat, lng });
                                    modalMarker.setPosition({ lat, lng });
                                }
                                await reverseAndPreview(lat, lng, item.dataset.label);
                            } else {
                                msgEl.textContent = "Unable to resolve coordinates for this address.";
                            }
                        };
                    });
                } catch (_) {
                    msgEl.textContent = "Location search unavailable right now.";
                }
            }, 300);
        });

        bg.querySelector("#thLocGpsBtn").onclick = () => {
            if (!navigator.geolocation) {
                msgEl.textContent = "GPS is not supported by this browser. Search your address above.";
                return;
            }
            msgEl.textContent = "Detecting your GPS location...";
            navigator.geolocation.getCurrentPosition(
                async (pos) => {
                    const { latitude, longitude, accuracy } = pos.coords;
                    if (modalMap && modalMarker) {
                        modalMap.panTo({ lat: latitude, lng: longitude });
                        modalMarker.setPosition({ lat: latitude, lng: longitude });
                    }
                    await reverseAndPreview(latitude, longitude, "Current Location");
                    if (accuracy > 500) msgEl.textContent = `GPS accuracy is ±${Math.round(accuracy)}m — drag the pin if needed.`;
                },
                (err) => {
                    msgEl.textContent = err.code === 1
                        ? "Location permission denied. Please search your area, street or PIN code above."
                        : "Unable to get accurate GPS fix. Please search your address above.";
                },
                { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
            );
        };

        return bg;
    }

    function openLocationModal() {
        const bg = ensureModal();
        const saved = loadSaved();
        pendingLocation = saved;
        renderModalState(saved);
        bg.classList.add("open");
        initModalMap(saved?.latitude || 13.0403, saved?.longitude || 80.1723);
    }

    function mountPill() {
        injectStyles();
        const bar = document.querySelector(".th-top-svc-inner, .kc-top-svc-inner");
        if (bar && !document.getElementById("thLocPillBtn")) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.id = "thLocPillBtn";
            btn.className = "th-loc-pill";
            btn.innerHTML = `<span class="th-loc-dot"></span>${PIN_SVG}<span class="lbl">Select Your Delivery Location</span>`;
            btn.onclick = openLocationModal;
            bar.appendChild(btn);
        }
        const saved = loadSaved();
        applyAvailabilityUI(saved);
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

    window.ThulirvaLocation = { openModal: openLocationModal, getSelected: loadSaved, checkCoords };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setTimeout(mountPill, 150));
    else setTimeout(mountPill, 150);
})();
