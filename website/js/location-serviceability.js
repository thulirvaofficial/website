/* ==========================================================================
   THULIRVA & KARI & CATCH — CUSTOMER LOCATION & DYNAMIC SERVICEABILITY
   Checks selected GPS / Places coordinates against admin-marked polygons.
   Dynamically enables/disables Thulirva vs Kari & Catch across both sites.
   ========================================================================== */
(function () {
    if (window._thulirvaLocInit) return;
    window._thulirvaLocInit = true;

    const STORAGE_KEY = "thulirva_selected_location_v1";
    const isKcPage = window.location.pathname.replace(/\\/g, "/").startsWith("/kc");
    const currentSvc = isKcPage ? "meat_seafood" : "daily_essentials";

    function loadSaved() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            return raw ? JSON.parse(raw) : null;
        } catch (_) {
            return null;
        }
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
                padding: 5px 12px;
                border-radius: 999px;
                border: 1px solid rgba(23, 75, 54, 0.22);
                background: #FFFFFF;
                color: #174B36;
                font-family: "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif;
                font-size: 12px;
                font-weight: 700;
                cursor: pointer;
                white-space: nowrap;
                max-width: 210px;
            }
            @media (max-width: 900px) {
                .th-top-svc-inner .th-loc-pill {
                    grid-column: 1 / -1;
                    max-width: 100%;
                    justify-content: center;
                }
            }
            .kc-root .th-loc-pill {
                background: rgba(255,255,255,0.08);
                border-color: rgba(212, 166, 61, 0.5);
                color: #FFFDF7;
            }
            .th-loc-pill span.lbl { overflow: hidden; text-overflow: ellipsis; }
            .th-loc-dot { width: 8px; height: 8px; border-radius: 50%; background: #94A3B8; flex-shrink: 0; }
            .th-loc-dot.ok { background: #16A34A; }
            .th-loc-dot.partial { background: #D97706; }
            .th-loc-dot.off { background: #DC2626; }
            .th-loc-banner {
                padding: 8px 14px;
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
            .th-loc-banner button {
                background: #991B1B;
                color: #fff;
                border: none;
                border-radius: 999px;
                padding: 4px 12px;
                font-size: 11.5px;
                font-weight: 700;
                cursor: pointer;
            }
            .th-sw-card.svc-disabled,
            .kc-sw-card.svc-disabled {
                opacity: 0.52;
                position: relative;
            }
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
                background: rgba(15, 23, 42, 0.56);
                display: none;
                align-items: center;
                justify-content: center;
                padding: 16px;
            }
            .th-loc-modal-bg.open { display: flex; }
            .th-loc-modal {
                background: #FFFFFF;
                color: #1E293B;
                border-radius: 18px;
                width: 100%;
                max-width: 460px;
                max-height: 90vh;
                overflow-y: auto;
                padding: 20px;
                font-family: "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif;
                box-shadow: 0 24px 60px rgba(0,0,0,0.28);
            }
            .th-loc-modal h3 { margin: 0; font-size: 17px; font-weight: 800; color: #174B36; }
            .th-loc-search {
                width: 100%;
                box-sizing: border-box;
                padding: 10px 12px;
                border: 1.5px solid #CBD5E1;
                border-radius: 10px;
                font-size: 13.5px;
                font-family: inherit;
                margin: 12px 0 8px;
            }
            .th-loc-gps-btn {
                width: 100%;
                padding: 10px 12px;
                border-radius: 10px;
                border: 1.5px solid #174B36;
                background: #EAF3EC;
                color: #174B36;
                font-weight: 700;
                font-size: 13px;
                cursor: pointer;
                margin-bottom: 10px;
            }
            .th-loc-results {
                border: 1px solid #E2E8F0;
                border-radius: 10px;
                overflow: hidden;
                margin-bottom: 12px;
                display: none;
            }
            .th-loc-result-item {
                padding: 10px 12px;
                border-bottom: 1px solid #F1F5F9;
                cursor: pointer;
                font-size: 13px;
            }
            .th-loc-result-item:hover { background: #F8FAFC; }
            .th-loc-status-grid {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 8px;
                margin-top: 12px;
            }
            .th-loc-svc-card {
                border-radius: 12px;
                padding: 10px;
                border: 1.5px solid #E2E8F0;
                font-size: 12px;
            }
            .th-loc-svc-card.ok { background: #F0FDF4; border-color: #86EFAC; color: #14532D; }
            .th-loc-svc-card.no { background: #FEF2F2; border-color: #FCA5A5; color: #7F1D1D; }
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

    function applyAvailabilityUI(saved) {
        const dot = document.querySelector(".th-loc-dot");
        const lbl = document.querySelector(".th-loc-pill .lbl");
        if (lbl) lbl.textContent = saved?.label || "Select location";
        if (dot) {
            dot.className = "th-loc-dot";
            if (!saved?.result) return;
            const m = saved.result.availability_mode;
            if (m === "both") dot.classList.add("ok");
            else if (m === "thulirva_only" || m === "kc_only") dot.classList.add("partial");
            else dot.classList.add("off");
        }

        // Remove old banners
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

        // Mark unavailable service switcher cards cleanly
        if (!kcState.available) {
            document.querySelectorAll('.th-sw-card[href*="/kc"], .kc-sw-card[href*="/kc"]').forEach(el => {
                el.classList.add("svc-disabled");
                el.title = kcState.reason || "Kari & Catch unavailable at this location";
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
                el.title = thState.reason || "Thulirva unavailable at this location";
                const strong = el.querySelector("strong");
                if (strong && !strong.querySelector(".th-svc-unavail-tag")) {
                    const t = document.createElement("span");
                    t.className = "th-svc-unavail-tag";
                    t.textContent = "Unavailable";
                    strong.appendChild(t);
                }
            });
        }

        // Show unavailable banner if active service is unavailable at selected location
        if (!activeState.available) {
            const b = document.createElement("div");
            b.className = "th-loc-banner";
            b.innerHTML = `<span>${activeState.reason || "Service unavailable at your selected location."}</span><button type="button" id="thLocChangeBannerBtn">Change Location</button>`;
            const topBar = document.querySelector(".th-top-svc-bar, .kc-top-svc-bar") || document.body.firstChild;
            if (topBar && topBar.parentNode) topBar.parentNode.insertBefore(b, topBar.nextSibling);
            b.querySelector("#thLocChangeBannerBtn").onclick = openLocationModal;
        }

        window.dispatchEvent(new CustomEvent("thulirva:locationUpdated", { detail: saved }));
    }

    function renderModalState(saved) {
        const box = document.getElementById("thLocStatusPreview");
        if (!box) return;
        if (!saved?.result) {
            box.innerHTML = `<p style="font-size:12.5px;color:#64748B;margin:6px 0 0;">Select a location to check Thulirva &amp; Kari &amp; Catch delivery availability, charges, and ETA.</p>`;
            return;
        }
        const th = saved.result.services?.daily_essentials || {};
        const kc = saved.result.services?.meat_seafood || {};
        box.innerHTML = `
            <div style="font-size:12.5px;font-weight:700;color:#0F172A;margin-bottom:4px;">Selected: ${saved.address || saved.label}</div>
            <div class="th-loc-status-grid">
                <div class="th-loc-svc-card ${th.available ? "ok" : "no"}">
                    <strong>Thulirva</strong>
                    <div>${th.available ? `Available • ₹${th.delivery_charge} fee<br>Min ₹${th.min_order} • ${th.eta}` : (th.reason || "Unavailable")}</div>
                </div>
                <div class="th-loc-svc-card ${kc.available ? "ok" : "no"}">
                    <strong>Kari &amp; Catch</strong>
                    <div>${kc.available ? `Available • ₹${kc.delivery_charge} fee<br>Min ₹${kc.min_order}${kc.preorder_enabled ? " • Pre-Order" : ""}` : (kc.reason || "Unavailable")}</div>
                </div>
            </div>
        `;
    }

    function ensureModal() {
        let bg = document.getElementById("thLocModalBg");
        if (bg) return bg;
        bg = document.createElement("div");
        bg.id = "thLocModalBg";
        bg.className = "th-loc-modal-bg";
        bg.innerHTML = `
            <div class="th-loc-modal" role="dialog" aria-modal="true" aria-label="Select Delivery Location">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                    <h3>Select Delivery Location</h3>
                    <button type="button" id="thLocCloseBtn" style="border:none;background:none;font-size:22px;cursor:pointer;color:#475569;">&times;</button>
                </div>
                <input type="search" id="thLocSearchInput" class="th-loc-search" placeholder="Search area, street, landmark or PIN code..." autocomplete="off">
                <button type="button" id="thLocGpsBtn" class="th-loc-gps-btn">Use My Current Location (GPS)</button>
                <div id="thLocMsg" style="font-size:12px;color:#475569;margin-bottom:6px;"></div>
                <div id="thLocResults" class="th-loc-results"></div>
                <div id="thLocStatusPreview"></div>
            </div>
        `;
        document.body.appendChild(bg);

        bg.addEventListener("click", (e) => { if (e.target === bg) bg.classList.remove("open"); });
        bg.querySelector("#thLocCloseBtn").onclick = () => bg.classList.remove("open");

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
                    const r = await fetch(`/api/serviceability/autocomplete?input=${encodeURIComponent(q)}`);
                    const d = await r.json();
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
                            msgEl.textContent = "Checking delivery zones...";
                            let lat = item.dataset.lat ? Number(item.dataset.lat) : null;
                            let lng = item.dataset.lng ? Number(item.dataset.lng) : null;
                            let addr = item.textContent.trim();
                            let pin = "";
                            if ((!lat || !lng) && item.dataset.pid) {
                                const pd = await fetch(`/api/serviceability/place-details?place_id=${encodeURIComponent(item.dataset.pid)}`).then(x => x.json()).catch(() => null);
                                if (pd && pd.success) {
                                    lat = pd.latitude; lng = pd.longitude;
                                    addr = pd.formatted_address || addr;
                                    pin = pd.pincode || "";
                                }
                            }
                            if (!lat || !lng) {
                                const fg = await fetch(`/api/serviceability/reverse-geocode?q=${encodeURIComponent(item.dataset.label)}`).then(x => x.json()).catch(() => null);
                                if (fg && fg.success) { lat = fg.latitude; lng = fg.longitude; addr = fg.address || addr; pin = fg.pincode || ""; }
                            }
                            if (lat && lng) {
                                const check = await checkCoords(lat, lng, { pincode: pin, address: addr });
                                const saved = { label: item.dataset.label, address: addr, pincode: pin, latitude: lat, longitude: lng, result: check };
                                saveSelected(saved);
                                applyAvailabilityUI(saved);
                                renderModalState(saved);
                                resultsEl.style.display = "none";
                                msgEl.textContent = "";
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
                    let label = "Current Location";
                    let address = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
                    let pincode = "";
                    try {
                        const geo = await fetch(`/api/serviceability/reverse-geocode?lat=${latitude}&lng=${longitude}`).then(x => x.json());
                        if (geo && geo.success) {
                            label = geo.area || geo.city || label;
                            address = geo.address || address;
                            pincode = geo.pincode || "";
                        }
                    } catch (_) {}
                    const check = await checkCoords(latitude, longitude, { pincode, address });
                    const saved = { label, address, pincode, latitude, longitude, accuracy, result: check };
                    saveSelected(saved);
                    applyAvailabilityUI(saved);
                    renderModalState(saved);
                    msgEl.textContent = accuracy > 500 ? `Location detected (±${Math.round(accuracy)}m accuracy — verify your locality).` : "";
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
        renderModalState(loadSaved());
        bg.classList.add("open");
    }

    function mountPill() {
        injectStyles();
        const bar = document.querySelector(".th-top-svc-inner, .kc-top-svc-inner");
        if (bar && !document.getElementById("thLocPillBtn")) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.id = "thLocPillBtn";
            btn.className = "th-loc-pill";
            btn.innerHTML = `<span class="th-loc-dot"></span><span class="lbl">Select location</span>`;
            btn.onclick = openLocationModal;
            bar.appendChild(btn);
        }
        const saved = loadSaved();
        applyAvailabilityUI(saved);
        // Re-validate saved coords silently against live backend (never trust stale cache blindly!)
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
