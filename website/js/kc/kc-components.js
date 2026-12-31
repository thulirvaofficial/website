/* ==========================================================================
   KARI & CATCH — ISOLATED UI COMPONENTS
   Exports: KCHeader, KCNavigation, KCSearch, KCProductCategories,
   KCProductListing, KCEmptyState, KCCart, KCProductDetails,
   KCCheckout, KCOrderHistory, KCFooter
   ========================================================================== */
(function () {
    const C = window.KCCore;
    const KC_TABS = [
        { key: "all", label: "All" },
        { key: "Chicken", label: "Chicken" },
        { key: "Mutton", label: "Mutton" },
        { key: "Fish", label: "Fish" },
        { key: "Prawns", label: "Prawns" },
        { key: "Crab", label: "Crab" },
        { key: "Seafood", label: "Other Seafood" },
        { key: "Eggs", label: "Eggs" },
        { key: "Ready-to-Cook", label: "Ready-to-Cook" }
    ];

    const KC_ICONS = {
        home: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>`,
        layoutGrid: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/></svg>`,
        search: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`,
        package: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>`,
        meatCut: `<svg class="kc-meat-empty-svg" viewBox="0 0 96 76" width="84" height="66" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <defs>
                <linearGradient id="kcGoldRim" x1="12" y1="8" x2="84" y2="62" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stop-color="#E8C66F"/>
                    <stop offset="52%" stop-color="#D4A63D"/>
                    <stop offset="100%" stop-color="#A87D22"/>
                </linearGradient>
                <linearGradient id="kcSteakBody" x1="16" y1="14" x2="80" y2="56" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stop-color="#252525"/>
                    <stop offset="100%" stop-color="#111111"/>
                </linearGradient>
            </defs>
            <ellipse cx="48" cy="68" rx="30" ry="4.5" fill="rgba(212,166,61,0.22)"/>
            <path d="M16 40C14 25 27 12 45 12C64 12 81 21 82 36C83 49 74 59 58 60C48 61 42 56 32 56C22 56 17 49 16 40Z" fill="#0B0B0B" stroke="url(#kcGoldRim)" stroke-width="2.6"/>
            <path d="M21 39.5C19.5 27.5 30 17 45.5 17C61.5 17 76 24.5 77 36.2C77.8 46.2 70.5 54 57.5 55C48.8 55.6 43 51 33.5 51C26 51 22 46 21 39.5Z" fill="url(#kcSteakBody)" stroke="#FFFDF7" stroke-width="1.6"/>
            <path d="M26 37C25 29 33 22 44.5 22C54.5 22 61.5 26 62 32.5C62.5 39 56.5 42.5 50 42.5C44.5 42.5 41 46.5 34.5 46.5C29.5 46.5 26.8 42.5 26 37Z" stroke="rgba(232,198,111,0.45)" stroke-width="1.4" stroke-linecap="round"/>
            <circle cx="38" cy="34" r="7.5" fill="#FFFDF7" stroke="url(#kcGoldRim)" stroke-width="2"/>
            <circle cx="38" cy="34" r="3" fill="#E8C66F" fill-opacity="0.35"/>
            <path d="M51 26C57 26.5 64 30 67.5 35.5" stroke="#E8C66F" stroke-width="1.6" stroke-linecap="round" stroke-opacity="0.72"/>
            <path d="M47 47.5C53 49 62 47.5 68 42" stroke="#FFFDF7" stroke-width="1.3" stroke-linecap="round" stroke-opacity="0.55"/>
            <path d="M80 14L81.2 17.5L84.7 18.7L81.2 19.9L80 23.4L78.8 19.9L75.3 18.7L78.8 17.5L80 14Z" fill="#D4A63D"/>
            <circle cx="15" cy="19" r="2" fill="#E8C66F" fill-opacity="0.8"/>
        </svg>`,
        user: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
        cart: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>`,
        mapPin: `<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`,
        chevronRight: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>`,
        edit: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`,
        bell: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>`,
        shield: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
        fileText: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/></svg>`,
        helpCircle: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/></svg>`,
        logOut: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>`,
        clock: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
        trash: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>`,
        close: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>`,
        refresh: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></svg>`
    };

    let _cachedProducts = null;

    function getSavedLocation() {
        return localStorage.getItem("thulirva_delivery_area") || "Select Your Delivery Location";
    }

    function promptLocation() {
        if (window.ThulirvaLocation && typeof window.ThulirvaLocation.openModal === "function") {
            window.ThulirvaLocation.openModal();
            return;
        }
        const cur = getSavedLocation();
        const next = window.prompt("Enter your delivery area or pincode:", cur);
        if (next && next.trim()) {
            localStorage.setItem("thulirva_delivery_area", next.trim());
            document.querySelectorAll(".kc-js-location").forEach(el => el.textContent = next.trim());
        }
    }

    function serviceDropdownHtml() {
        return `
            <div class="kc-svc-menu" role="menu">
                <a href="/index.html" role="menuitemradio" aria-checked="false" class="kc-svc-option">
                    <img src="${C.THULIRVA_LOGO}" alt="Thulirva Daily Essentials">
                    <div class="kc-svc-opt-text">
                        <span class="kc-svc-opt-title">Thulirva</span>
                        <span class="kc-svc-opt-sub">Dairy, Vegetables &amp; Groceries</span>
                    </div>
                    <span class="kc-svc-check">✓</span>
                </a>
                <a href="/kc/index.html" role="menuitemradio" aria-checked="true" class="kc-svc-option active">
                    <img src="${C.KC_LOGO}" alt="Kari &amp; Catch">
                    <div class="kc-svc-opt-text">
                        <span class="kc-svc-opt-title">Kari &amp; Catch</span>
                        <span class="kc-svc-opt-sub">Fresh Cuts &amp; Pre-Order</span>
                    </div>
                    <span class="kc-svc-check">✓</span>
                </a>
            </div>
        `;
    }

    function servicePillsHtml(activePage) {
        const thHref = activePage === "account"
            ? "/pages/account.html"
            : activePage === "orders"
                ? "/pages/orders.html"
                : "/index.html";
        return `
            <a href="${thHref}" class="kc-sw-card">
                <img src="${C.THULIRVA_LOGO}" alt="Thulirva">
                <span class="kc-sw-card-text"><strong>Thulirva</strong><small>Dairy &amp; Agro</small></span>
            </a>
            <a href="${activePage === "account" ? "/kc/account.html" : activePage === "orders" ? "/kc/orders.html" : "/kc/index.html"}" class="kc-sw-card active" aria-current="true">
                <img src="${C.KC_LOGO}" alt="Kari &amp; Catch">
                <span class="kc-sw-card-text"><strong>Kari &amp; Catch</strong><small>QUALITY IN EVERY CUT</small></span>
            </a>
        `;
    }

    function renderKCHeader(activePage) {
        const mount = document.getElementById("kcHeaderMount");
        if (!mount) return;
        const isAccountShell = activePage === "account" || activePage === "orders";
        document.body.classList.toggle("kc-account-shell", isAccountShell);

        const loc = C.esc(getSavedLocation());
        const navItems = isAccountShell
            ? [
                { id: "home", label: "Home", href: "/kc/index.html" },
                { id: "shop", label: "Shop Cuts", href: "/kc/shop.html" },
                { id: "orders", label: "My Orders", href: "/kc/orders.html" },
                { id: "account", label: "Account", href: "/kc/account.html" }
            ]
            : [
                { id: "home", label: "Home", href: "/kc/index.html" },
                { id: "shop", label: "All Products", href: "/kc/shop.html" },
                { id: "meat", label: "Meat", href: "/kc/shop.html?category=Meat" },
                { id: "seafood", label: "Seafood", href: "/kc/shop.html?category=Seafood" },
                { id: "eggs", label: "Eggs", href: "/kc/shop.html?category=Eggs" },
                { id: "about", label: "About", href: "/kc/about.html" },
                { id: "checkout", label: "Pre-Order", href: "/kc/checkout.html" }
            ];

        mount.innerHTML = `
            <div class="kc-announce kc-unified-row1" aria-label="Kari &amp; Catch Announcements">
                <div class="kc-announce-track">
                    <span>Fresh Cuts Prepared to Order &bull; Hygienically Cleaned &amp; Chill-Packed &bull; Scheduled Pre-Order Delivery &bull; Support: 93606 71533</span>
                    <span>Fresh Cuts Prepared to Order &bull; Hygienically Cleaned &amp; Chill-Packed &bull; Scheduled Pre-Order Delivery &bull; Support: 93606 71533</span>
                </div>
            </div>
            <div class="kc-top-svc-bar" role="navigation" aria-label="Switch Service">
                <div class="kc-container kc-top-svc-inner">${servicePillsHtml(activePage)}</div>
            </div>
            <div class="kc-loc-bar-row kc-desktop-loc-row" data-shared-loc-slot="kc-desktop"></div>
            <header class="kc-header ${isAccountShell ? "kc-header-compact" : ""}">
                <div class="kc-container kc-header-inner">
                    <a href="/kc/index.html" class="kc-brand">
                        <img src="${C.KC_LOGO}" alt="Kari &amp; Catch" class="kc-brand-logo">
                        <div class="kc-brand-text">
                            <span class="kc-brand-name">Kari &amp; Catch</span>
                            <span class="kc-brand-tag">QUALITY IN EVERY CUT</span>
                        </div>
                    </a>
                    <nav class="kc-nav" aria-label="Kari &amp; Catch Navigation">
                        ${navItems.map(n => `<a href="${n.href}" class="kc-nav-link ${activePage === n.id ? "active" : ""}">${n.label}</a>`).join("")}
                    </nav>
                    <div class="kc-header-actions">
                        <a href="/kc/shop.html#search" class="kc-icon-btn" title="Search Kari &amp; Catch" aria-label="Search">${KC_ICONS.search}</a>
                        <a href="/kc/account.html" class="kc-icon-btn ${activePage === "account" ? "active" : ""}" title="Account" aria-label="Account">${KC_ICONS.user}</a>
                        <button type="button" class="kc-icon-btn kc-js-notif-btn" title="Notifications" aria-label="Notifications">${KC_ICONS.bell}</button>
                        <a href="/kc/cart.html" class="kc-cart-pill">
                            ${KC_ICONS.cart}
                            <span>Cart</span>
                            <span class="kc-cart-count kc-js-cart-count">0</span>
                        </a>
                    </div>
                </div>
            </header>

            <div class="kc-mob-shell ${isAccountShell ? "kc-mob-shell-compact" : ""}">
                <div class="kc-mob-sw-bar" role="navigation" aria-label="Switch Service">${servicePillsHtml(activePage)}</div>
                <div class="kc-loc-bar-row kc-mob-loc-row" data-shared-loc-slot="kc-mobile"></div>
                <div class="kc-mob-top">
                    <a href="/kc/index.html" class="kc-mob-left">
                        <img src="${C.KC_LOGO}" alt="Kari &amp; Catch" class="kc-mob-logo">
                        <div class="kc-mob-meta">
                            <div class="kc-mob-title">Kari &amp; Catch</div>
                            <div class="kc-mob-sub">QUALITY IN EVERY CUT</div>
                        </div>
                    </a>
                    <div class="kc-mob-actions">
                        <a href="/kc/shop.html#search" class="kc-mob-icon" aria-label="Search">${KC_ICONS.search}</a>
                        <a href="/kc/account.html" class="kc-mob-icon" aria-label="Account">${KC_ICONS.user}</a>
                        <button type="button" class="kc-mob-icon kc-js-notif-btn" aria-label="Notifications">${KC_ICONS.bell}</button>
                        <a href="/kc/cart.html" class="kc-mob-icon" aria-label="Kari &amp; Catch Cart">
                            ${KC_ICONS.cart}
                            <span class="kc-mob-badge kc-js-cart-count" data-hide-zero="true" style="display:none;">0</span>
                        </a>
                    </div>
                </div>
                ${isAccountShell ? "" : `
                <div class="kc-mob-tabs" role="tablist" aria-label="Kari &amp; Catch Categories">
                    ${KC_TABS.map(t => `<button type="button" role="tab" class="kc-mob-tab" data-kc-tab="${C.esc(t.key)}">${C.esc(t.label)}</button>`).join("")}
                </div>
                <div class="kc-mob-search" id="kcMobSearchMount"></div>`}
            </div>
        `;

        const locBtn = document.getElementById("kcMobLocBtn");
        if (locBtn) {
            locBtn.addEventListener("click", (e) => {
                e.preventDefault();
                e.stopPropagation();
                promptLocation();
            });
        }

        document.querySelectorAll(".kc-js-notif-btn").forEach(btn => {
            btn.addEventListener("click", async () => {
                const bg = openKcModal("Notifications — Kari & Catch", `<p style="font-size:13px;color:var(--kc-muted);">Loading your alerts...</p>`);
                const bodyEl = bg.querySelector(".kc-modal-body") || bg;
                const u = C.getUser();
                const uid = String(u?.id || "").replace(/^USR-/i, "");
                if (!uid) {
                    bodyEl.innerHTML = `<p style="font-size:13.5px;margin-bottom:12px;">Sign in to view your pre-order and delivery notifications.</p><a href="/pages/login.html?next=${encodeURIComponent(location.pathname)}" class="kc-btn kc-btn-primary kc-btn-sm">Sign In</a>`;
                    return;
                }
                try {
                    const tok = C.getToken();
                    const res = await fetch(`/api/notifications/user/${encodeURIComponent(uid)}?service_type=meat_seafood`, { headers: tok ? { "Authorization": `Bearer ${tok}` } : {}, cache: "no-store" });
                    const d = await res.json().catch(() => ({}));
                    const list = (Array.isArray(d.notifications) ? d.notifications : []).filter(n => {
                        const s = String(n.service_type || "").toLowerCase().trim();
                        return s === "meat_seafood" || s === "kc";
                    });
                    if (!list.length) {
                        bodyEl.innerHTML = `<p style="font-size:13px;color:var(--kc-muted);">You're all caught up! Pre-order updates and slot reminders appear here.</p>`;
                        return;
                    }
                    bodyEl.innerHTML = list.slice(0, 15).map(n => `
                        <div style="padding:10px 0;border-bottom:1px solid var(--kc-border);">
                            <strong style="font-size:13.5px;color:#111111;">${C.esc(n.title || "Update")}</strong>
                            <p style="margin:3px 0 0;font-size:12.5px;color:#475569;">${C.esc(n.message || "")}</p>
                        </div>
                    `).join("");
                } catch (_) {
                    bodyEl.innerHTML = `<p style="font-size:13px;color:var(--kc-muted);">Unable to load notifications right now.</p>`;
                }
            });
        });

        if (!isAccountShell) {
            mount.querySelectorAll(".kc-mob-tab").forEach(tab => {
                tab.addEventListener("click", () => {
                    const key = tab.dataset.kcTab;
                    if (typeof window.onKcSelectCategory === "function" && window.location.pathname.endsWith("/shop.html")) {
                        window.onKcSelectCategory(key);
                    } else {
                        const q = key && key !== "all" ? `?category=${encodeURIComponent(key)}` : "";
                        window.location.href = `/kc/shop.html${q}`;
                    }
                });
            });
            renderKCSearch("kcMobSearchMount", { compact: true });
        }

        if (!document.getElementById("kcFloatingCartWrap")) {
            const wrap = document.createElement("div");
            wrap.id = "kcFloatingCartWrap";
            wrap.className = "kc-floating-cart";
            wrap.setAttribute("aria-live", "polite");
            wrap.innerHTML = `
                <div class="kc-cart-summary" id="kcCartSummary" role="dialog" aria-label="Kari &amp; Catch Cart Summary" hidden>
                    <div class="kc-cart-summary-head">
                        <span class="kc-cart-summary-title">Kari &amp; Catch Cart</span>
                        <button type="button" class="kc-cart-summary-close" id="kcCartSummaryClose" aria-label="Collapse cart summary">✕</button>
                    </div>
                    <div class="kc-cart-summary-row">
                        <span id="kcFloatSummaryCount">0 items</span>
                        <strong id="kcFloatSubtotal">₹0</strong>
                    </div>
                    <a href="/kc/cart.html" class="kc-cart-summary-cta" id="kcCartSummaryViewBtn">View Cart →</a>
                </div>
                <button type="button" class="kc-float-cart-btn" id="kcFloatCartBtn" aria-label="Open Cart Summary" aria-expanded="false" aria-controls="kcCartSummary">
                    ${KC_ICONS.cart}
                    <span class="kc-float-cart-badge" id="kcFloatCartBadge">0</span>
                </button>
            `;
            document.body.appendChild(wrap);

            const toggleBtn = document.getElementById("kcFloatCartBtn");
            const closeBtn = document.getElementById("kcCartSummaryClose");
            const summary = document.getElementById("kcCartSummary");
            const setExpanded = (open) => {
                wrap.classList.toggle("is-expanded", open);
                if (summary) summary.hidden = !open;
                if (toggleBtn) toggleBtn.setAttribute("aria-expanded", open ? "true" : "false");
            };
            window.__kcCollapseFloatingCart = () => setExpanded(false);
            toggleBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                setExpanded(!wrap.classList.contains("is-expanded"));
            });
            closeBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                setExpanded(false);
            });
            document.getElementById("kcCartSummaryViewBtn").addEventListener("click", () => setExpanded(false));
            document.addEventListener("click", (e) => {
                if (!wrap.contains(e.target)) setExpanded(false);
            });
            document.addEventListener("keydown", (e) => {
                if (e.key === "Escape") setExpanded(false);
            });
            ["pagehide", "popstate", "hashchange"].forEach(evt => {
                window.addEventListener(evt, () => setExpanded(false));
            });
        }

        if (!document.getElementById("kcMobBottomNav")) {
            const bnav = document.createElement("nav");
            bnav.id = "kcMobBottomNav";
            bnav.className = "kc-mob-bottom-nav";
            bnav.setAttribute("aria-label", "Kari & Catch Mobile Navigation");
            bnav.innerHTML = `
                <a href="/kc/index.html" class="kc-bnav-item ${activePage === "home" ? "active" : ""}">${KC_ICONS.home}<span>Home</span></a>
                <a href="/kc/shop.html" class="kc-bnav-item ${["shop", "meat", "seafood", "eggs"].includes(activePage) ? "active" : ""}">${KC_ICONS.layoutGrid}<span>Categories</span></a>
                <button type="button" class="kc-bnav-item" id="kcBnavSearchBtn">${KC_ICONS.search}<span>Search</span></button>
                <a href="/kc/orders.html" class="kc-bnav-item ${activePage === "orders" ? "active" : ""}">${KC_ICONS.package}<span>Orders</span></a>
                <a href="/kc/account.html" class="kc-bnav-item ${activePage === "account" ? "active" : ""}">${KC_ICONS.user}<span>Account</span></a>
            `;
            document.body.appendChild(bnav);
            const sb = document.getElementById("kcBnavSearchBtn");
            if (sb) {
                sb.addEventListener("click", () => {
                    const inp = document.getElementById("kcMobSearchMount_input");
                    if (inp) { inp.focus(); inp.scrollIntoView({ behavior: "smooth", block: "center" }); }
                    else window.location.href = "/kc/shop.html#search";
                });
            }
        }

        C.syncCartBadges();
    }

    function renderKCFooter() {
        const mount = document.getElementById("kcFooterMount");
        if (!mount) return;
        mount.innerHTML = `
            <footer class="kc-footer">
                <div class="kc-container">
                    <div class="kc-footer-grid">
                        <div>
                            <div class="kc-brand" style="margin-bottom:12px;">
                                <img src="${C.KC_LOGO}" alt="Kari &amp; Catch" class="kc-brand-logo">
                                <div class="kc-brand-text">
                                    <span class="kc-brand-name">Kari &amp; Catch</span>
                                    <span class="kc-brand-tag">QUALITY IN EVERY CUT</span>
                                </div>
                            </div>
                            <p style="font-size:13.5px;color:rgba(220,229,229,0.78);margin:0;max-width:300px;">
                                Hygienically cleaned chicken, tender mutton, and fresh coastal seafood cut to order and delivered chilled in your reserved slot.
                            </p>
                        </div>
                        <div>
                            <h4>Shop Cuts</h4>
                            <a href="/kc/shop.html?category=Chicken">Fresh Chicken</a>
                            <a href="/kc/shop.html?category=Mutton">Goat Mutton</a>
                            <a href="/kc/shop.html?category=Fish">Fresh Fish</a>
                            <a href="/kc/shop.html?category=Prawns">Sea Prawns</a>
                            <a href="/kc/shop.html?category=Seafood">Crab &amp; Seafood</a>
                        </div>
                        <div>
                            <h4>About KC</h4>
                            <a href="/kc/about.html">About KC &amp; Our Story</a>
                            <a href="/kc/contact.html">Contact &amp; Support</a>
                            <a href="/kc/shop.html">All Products</a>
                            <a href="/kc/cart.html">Cart</a>
                            <a href="/kc/checkout.html">Pre-Order Checkout</a>
                            <a href="/kc/orders.html">My Orders</a>
                            <a href="/kc/account.html">Account</a>
                        </div>
                        <div>
                            <h4>Other Services</h4>
                            <a href="/index.html">Switch to Thulirva (Dairy &amp; Groceries)</a>
                            <p style="font-size:13px;color:rgba(220,229,229,0.78);margin:10px 0 0;">
                                Support: +91 93606 71533<br>
                                support@kariandcatch.com
                            </p>
                        </div>
                    </div>
                    <div class="kc-footer-bottom">
                        <span>&copy; 2026 Kari &amp; Catch &mdash; QUALITY IN EVERY CUT. All rights reserved.</span>
                        <span>Chilled Pre-Order Delivery &bull; Chennai &amp; Kanchipuram</span>
                    </div>
                </div>
            </footer>
        `;
    }

    function renderKCSearch(mountId, opts = {}) {
        const mount = document.getElementById(mountId);
        if (!mount) return;
        const inputId = `${mountId}_input`;
        mount.innerHTML = `
            <div class="kc-search-wrap">
                <div class="kc-search-box">
                    <span aria-hidden="true" style="display:inline-flex;align-items:center;color:#5A554A;">${KC_ICONS.search}</span>
                    <input type="search" id="${inputId}" placeholder="Search meat, seafood and more..." autocomplete="off" aria-label="Search Kari & Catch">
                    <button type="button" class="kc-search-clear" aria-label="Clear search">&times;</button>
                </div>
                <div class="kc-suggestions" role="listbox"></div>
            </div>
        `;
        const input = document.getElementById(inputId);
        const clearBtn = mount.querySelector(".kc-search-clear");
        const sugg = mount.querySelector(".kc-suggestions");

        input.addEventListener("input", async () => {
            const q = input.value.trim();
            clearBtn.style.display = q ? "inline-flex" : "none";
            if (typeof window.onKcSearch === "function") window.onKcSearch(q);

            if (q.length < 2) {
                sugg.style.display = "none";
                return;
            }
            if (!_cachedProducts) {
                try { _cachedProducts = await C.fetchProducts(); } catch (_) { _cachedProducts = []; }
            }
            const low = q.toLowerCase();
            const hits = _cachedProducts.filter(p =>
                (p.name || "").toLowerCase().includes(low) ||
                (p.category || "").toLowerCase().includes(low) ||
                (p.weight || "").toLowerCase().includes(low)
            ).slice(0, 6);

            if (!hits.length) {
                sugg.innerHTML = `<div class="kc-sugg-item" style="color:var(--kc-muted);cursor:default;">No matching Kari &amp; Catch cuts found</div>`;
            } else {
                sugg.innerHTML = hits.map(p => `
                    <a href="/kc/product.html?id=${encodeURIComponent(p.id)}" class="kc-sugg-item">
                        <span>${C.esc(p.name)}</span>
                        <span style="color:var(--kc-primary);">₹${Number(p.price || 0)}</span>
                    </a>
                `).join("");
            }
            sugg.style.display = "block";
        });

        input.addEventListener("keydown", (e) => {
            if (e.key === "Enter" && !window.location.pathname.endsWith("/shop.html")) {
                window.location.href = `/kc/shop.html?q=${encodeURIComponent(input.value.trim())}`;
            }
        });

        clearBtn.addEventListener("click", () => {
            input.value = "";
            clearBtn.style.display = "none";
            sugg.style.display = "none";
            if (typeof window.onKcSearch === "function") window.onKcSearch("");
        });

        document.addEventListener("click", (e) => {
            if (!mount.contains(e.target)) sugg.style.display = "none";
        });
    }

    function renderKCEmptyState({ icon = "🐟", title, message, actionHref, actionLabel, onRetry }) {
        return `
            <div class="kc-state">
                <div class="kc-state-icon">${icon}</div>
                <h3>${C.esc(title)}</h3>
                <p>${C.esc(message)}</p>
                ${onRetry ? `<button type="button" class="kc-btn kc-btn-primary" onclick="${onRetry}">Retry Loading</button>` : ""}
                ${actionHref && actionLabel ? `<a href="${actionHref}" class="kc-btn kc-btn-primary">${C.esc(actionLabel)}</a>` : ""}
            </div>
        `;
    }

    function renderKCProductCategories(mountId, categories, activeCat, onSelect) {
        const mount = document.getElementById(mountId);
        if (!mount) return;
        if (!categories.length) {
            mount.innerHTML = "";
            return;
        }
        mount.innerHTML = `
            <div class="kc-cat-grid">
                ${categories.map(cat => {
                    const key = cat.name || cat.slug;
                    const title = cat.displayName || cat.display_name || cat.name;
                    const active = String(activeCat || "").toLowerCase() === String(key || "").toLowerCase();
                    const img = C.resolveKcProductImage(cat.image || cat.category_image);
                    const count = Number(cat.itemCount || 0);
                    return `
                        <button type="button" class="kc-cat-card ${active ? "active" : ""}" data-cat-key="${C.esc(key)}">
                            <div class="kc-cat-icon">
                                ${img ? `<img src="${C.esc(img)}" alt="${C.esc(title)}" loading="lazy" onerror="this.parentElement.textContent='${C.esc(cat.emoji || "🥩")}'">` : C.esc(cat.emoji || "🥩")}
                            </div>
                            <span class="kc-cat-name">${C.esc(title)}</span>
                            <span class="kc-cat-count">${count} item${count !== 1 ? "s" : ""}</span>
                        </button>
                    `;
                }).join("")}
            </div>
        `;
        mount.querySelectorAll(".kc-cat-card").forEach(btn => {
            btn.addEventListener("click", () => {
                if (typeof onSelect === "function") onSelect(btn.dataset.catKey);
                else window.location.href = `/kc/shop.html?category=${encodeURIComponent(btn.dataset.catKey)}`;
            });
        });
    }

    function buildProductCard(product) {
        const card = document.createElement("article");
        card.className = "kc-card";
        const img = C.resolveKcProductImage(product.image || product.image_url);
        const mrp = Number(product.mrp || product.compare_price || 0);
        const price = Number(product.price || 0);
        const off = mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;
        const inStock = product.in_stock !== false && product.manual_out_of_stock !== true && (product.stock === undefined || Number(product.stock) > 0);
        const existing = C.getCart().find(i => Number(i.id) === Number(product.id));
        const qty = existing ? Number(existing.quantity || 1) : 0;
        const itemKey = existing ? (existing._key || `${existing.id}__${existing.cut_type || ""}__${existing.cleaning_option || ""}`) : `${product.id}____`;

        card.innerHTML = `
            <span class="kc-card-badge ${inStock ? "" : "kc-badge-oos"}">${inStock ? C.esc(product.badge || "Pre-Order Fresh") : "OUT OF STOCK"}</span>
            <button type="button" class="kc-card-wish" aria-label="Save item" onclick="this.textContent=this.textContent==='♡'?'♥':'♡'">♡</button>
            <a href="/kc/product.html?id=${encodeURIComponent(product.id)}" class="kc-card-media ${inStock ? "" : "kc-media-oos"}">
                ${img ? `<img src="${C.esc(img)}" alt="${C.esc(product.name)}" loading="lazy" onerror="this.parentElement.innerHTML='<span style=&quot;font-size:32px;opacity:.55;&quot;>🥩</span>'">` : `<span style="font-size:32px;opacity:.55;">🥩</span>`}
            </a>
            <div class="kc-card-body">
                <a href="/kc/product.html?id=${encodeURIComponent(product.id)}">
                    <h3 class="kc-card-title">${C.esc(product.name)}</h3>
                </a>
                <div class="kc-card-weight">${C.esc(product.weight || "500 g")}</div>
                <div class="kc-card-meta">
                    <span class="kc-fresh-tag">Cut to Order</span>
                    <span class="kc-stock-tag ${inStock ? "" : "out"}">${inStock ? "Available" : "Out of Stock"}</span>
                </div>
                <div class="kc-card-price-row">
                    <span class="kc-price">₹${price}</span>
                    ${mrp > price ? `<span class="kc-mrp">₹${mrp}</span><span class="kc-off">${off}% OFF</span>` : ""}
                </div>
                <div class="kc-card-action"></div>
            </div>
        `;

        const actionSlot = card.querySelector(".kc-card-action");
        const paintAction = () => {
            const found = C.getCart().find(i => Number(i.id) === Number(product.id));
            const curQty = found ? Number(found.quantity || 1) : 0;
            const curKey = found ? (found._key || `${found.id}__${found.cut_type || ""}__${found.cleaning_option || ""}`) : itemKey;
            if (!inStock) {
                actionSlot.innerHTML = `<button type="button" class="kc-add-btn" disabled>OUT OF STOCK</button>`;
                return;
            }
            if (curQty > 0) {
                actionSlot.innerHTML = `
                    <div class="kc-stepper">
                        <button type="button" data-op="dec" aria-label="Decrease">−</button>
                        <span>${curQty}</span>
                        <button type="button" data-op="inc" aria-label="Increase">+</button>
                    </div>
                `;
                actionSlot.querySelector('[data-op="dec"]').addEventListener("click", () => { C.updateQty(curKey, -1); paintAction(); });
                actionSlot.querySelector('[data-op="inc"]').addEventListener("click", () => { C.addToCart(product); paintAction(); });
            } else {
                actionSlot.innerHTML = `<button type="button" class="kc-add-btn">+ ADD</button>`;
                actionSlot.querySelector(".kc-add-btn").addEventListener("click", () => { C.addToCart(product); paintAction(); });
            }
        };
        paintAction();
        return card;
    }

    function renderKCProductListing(mountId, products, opts = {}) {
        const mount = document.getElementById(mountId);
        if (!mount) return;
        mount.innerHTML = "";
        if (!products.length) {
            mount.innerHTML = renderKCEmptyState({
                icon: opts.emptyIcon || "🐟",
                title: opts.emptyTitle || "No cuts found in this selection",
                message: opts.emptyMessage || "Try clearing filters or browse our fresh Chicken, Mutton, Fish, Prawns & Seafood.",
                actionHref: opts.emptyActionHref || "/kc/shop.html",
                actionLabel: opts.emptyActionLabel || "View All KC Cuts"
            });
            return;
        }
        products.forEach(p => mount.appendChild(buildProductCard(p)));
    }

    async function renderKCProductDetails(mountId) {
        const mount = document.getElementById(mountId);
        if (!mount) return;
        const params = new URLSearchParams(window.location.search);
        const id = params.get("id");
        if (!id) {
            mount.innerHTML = renderKCEmptyState({
                icon: "🥩",
                title: "Select a product to view details",
                message: "Browse our Kari & Catch catalog to choose your preferred cut and cleaning options.",
                actionHref: "/kc/shop.html",
                actionLabel: "Browse KC Cuts"
            });
            return;
        }
        try {
            const p = await C.fetchProductById(id);
            if (!p) throw new Error("Not found");
            document.title = `${p.name} | Kari & Catch`;
            const bc = document.getElementById("kcProductBreadcrumb");
            if (bc) bc.textContent = p.name;

            const cuts = Array.isArray(p.cut_options) ? p.cut_options : [];
            const cleans = Array.isArray(p.cleaning_options) ? p.cleaning_options : [];
            const mrp = Number(p.mrp || p.compare_price || 0);
            const price = Number(p.price || 0);
            const inStock = p.in_stock !== false && p.manual_out_of_stock !== true && (p.stock === undefined || Number(p.stock) > 0);

            mount.innerHTML = `
                <div class="kc-detail-grid">
                    <div class="kc-detail-img ${inStock ? "" : "kc-media-oos"}" style="position:relative;">
                        ${!inStock ? `<span class="kc-card-badge kc-badge-oos" style="z-index:2;">OUT OF STOCK</span>` : ""}
                        ${(() => { const dImg = C.resolveKcProductImage(p.image || p.image_url); return dImg ? `<img src="${C.esc(dImg)}" alt="${C.esc(p.name)}" style="${inStock ? "" : "opacity:.55;filter:grayscale(25%);"}" onerror="this.parentElement.innerHTML='<span style=&quot;font-size:48px;opacity:.55;&quot;>🥩</span>'">` : `<span style="font-size:48px;opacity:.55;">🥩</span>`; })()}
                    </div>
                    <div>
                        <span class="kc-fresh-tag">${C.esc(p.category || "Kari & Catch")} &bull; Pre-Order Fresh</span>
                        <h1 class="kc-h1" style="margin-top:8px;">${C.esc(p.name)}</h1>
                        <p style="color:var(--kc-muted);margin:0 0 14px;">${C.esc(p.description || p.short_description || "Freshly prepared, hygienically cleaned, and chill-packed for your delivery slot.")}</p>
                        <div class="kc-card-price-row" style="margin-bottom:16px;">
                            <span class="kc-price" style="font-size:26px;">₹${price}</span>
                            ${mrp > price ? `<span class="kc-mrp" style="font-size:15px;">₹${mrp}</span>` : ""}
                            <span class="kc-cat-count" style="margin-left:auto;">Net Weight: ${C.esc(p.weight || "500 g")}</span>
                        </div>
                        ${!inStock ? `<div style="margin-bottom:14px;padding:10px 14px;border-radius:10px;background:#3A1A1A;border:1px solid #DC2626;color:#FCA5A5;font-size:13px;font-weight:700;">Currently Out of Stock — this item is temporarily unavailable for ordering.</div>` : ""}
                        ${(cuts.length || cleans.length) ? `
                        <div class="kc-cut-box">
                            <h3 class="kc-h3" style="margin-bottom:10px;color:var(--kc-primary);">Customize Cut &amp; Cleaning</h3>
                            ${cuts.length ? `<div class="kc-field"><label for="kcCutSel">Cut Preference</label><select id="kcCutSel" class="kc-select">${cuts.map(c => `<option value="${C.esc(c)}">${C.esc(c)}</option>`).join("")}</select></div>` : ""}
                            ${cleans.length ? `<div class="kc-field" style="margin-bottom:0;"><label for="kcCleanSel">Cleaning Option</label><select id="kcCleanSel" class="kc-select">${cleans.map(c => `<option value="${C.esc(c)}">${C.esc(c)}</option>`).join("")}</select></div>` : ""}
                        </div>` : ""}
                        <div style="display:flex;gap:12px;align-items:center;margin-top:16px;">
                            ${inStock ? `
                            <div class="kc-stepper" style="width:120px;height:44px;">
                                <button type="button" id="kcDetDec">−</button>
                                <span id="kcDetQty">1</span>
                                <button type="button" id="kcDetInc">+</button>
                            </div>
                            <button type="button" class="kc-btn kc-btn-primary" id="kcDetAdd" style="flex:1;">Add to Cart</button>` : `
                            <button type="button" class="kc-btn kc-btn-primary" id="kcDetAdd" disabled style="flex:1;background:#3A1A1A;color:#FCA5A5;border:1px solid #DC2626;cursor:not-allowed;opacity:0.9;">OUT OF STOCK</button>`}
                        </div>
                        <div style="margin-top:14px;font-size:12.5px;color:var(--kc-muted);">
                            Prepared fresh before dispatch &bull; Select your delivery date &amp; time slot at checkout.
                        </div>
                    </div>
                </div>
            `;
            let qty = 1;
            const qEl = document.getElementById("kcDetQty");
            const decBtn = document.getElementById("kcDetDec");
            const incBtn = document.getElementById("kcDetInc");
            if (decBtn && qEl) decBtn.addEventListener("click", () => { if (qty > 1) qEl.textContent = --qty; });
            if (incBtn && qEl) incBtn.addEventListener("click", () => { qEl.textContent = ++qty; });
            const addBtn = document.getElementById("kcDetAdd");
            if (addBtn && inStock) {
                addBtn.addEventListener("click", () => {
                    const cut = (document.getElementById("kcCutSel") || {}).value || "";
                    const clean = (document.getElementById("kcCleanSel") || {}).value || "";
                    C.addToCart(p, { quantity: qty, cut_type: cut, cleaning_option: clean });
                });
            }
        } catch (_) {
            mount.innerHTML = renderKCEmptyState({
                icon: "⚠️",
                title: "Unable to load Kari & Catch product",
                message: "This cut may be unavailable or temporarily offline.",
                actionHref: "/kc/shop.html",
                actionLabel: "Back to Shop"
            });
        }
    }

    function renderKCCart(mountId) {
        const mount = document.getElementById(mountId);
        if (!mount) return;
        let subBenefit = { eligible: false, label: "" };
        let benefitChecked = false;
        const paint = () => {
            const cart = C.getCart();
            const totals = C.getCartTotals();
            const isSubFree = Boolean(subBenefit && subBenefit.eligible);
            const effDelivery = isSubFree ? 0 : totals.deliveryFee;
            const effTotal = Math.max(0, Number(totals.subtotal) + Number(effDelivery));
            const subEl = document.getElementById("kcCartSubtitle");
            if (subEl) subEl.textContent = cart.length ? `${totals.count} item${totals.count !== 1 ? "s" : ""} ready for pre-order` : "Your Kari & Catch cart is empty";

            if (!cart.length) {
                mount.innerHTML = renderKCEmptyState({
                    icon: "🐟",
                    title: "Your Kari & Catch cart is empty",
                    message: "Explore fresh Chicken, Mutton, Fish, Prawns & Seafood prepared to order.",
                    actionHref: "/kc/shop.html",
                    actionLabel: "Browse Cuts"
                });
                return;
            }
            const needed = Math.max(0, 500 - Number(totals.subtotal));
            const deliveryNoteHtml = isSubFree
                ? `<div style="background:#EEF7F0;border:1px solid #9EC9A7;color:#174B36;border-radius:10px;padding:9px 11px;font-size:12px;font-weight:700;margin:8px 0 14px;">&#10003; FREE DELIVERY &mdash; Thulirva Milk Subscription Benefit</div>`
                : (effDelivery === 0
                    ? `<p style="font-size:12px;color:#166534;font-weight:700;margin:8px 0 14px;">&#10003; Free chilled delivery unlocked on this order!</p>`
                    : `<p style="font-size:12px;color:var(--kc-muted);margin:8px 0 14px;">Add ₹${Math.round(needed)} more for FREE Delivery, or activate a Thulirva Milk Subscription for free KC delivery.</p>`);
            mount.innerHTML = `
                <div class="kc-two-col">
                    <div class="kc-panel">
                        <h3 class="kc-h3" style="margin-bottom:8px;color:var(--kc-primary);">Selected Cuts (${totals.count})</h3>
                        ${cart.map(item => {
                            const key = item._key || `${item.id}__${item.cut_type || ""}__${item.cleaning_option || ""}`;
                            return `
                                <div class="kc-cart-item">
                                    ${(() => { const cImg = C.resolveKcProductImage(item.image); return cImg ? `<img src="${C.esc(cImg)}" alt="${C.esc(item.name)}" class="kc-cart-thumb" onerror="this.style.visibility='hidden'">` : `<div class="kc-cart-thumb" style="display:flex;align-items:center;justify-content:center;background:#191919;font-size:20px;">🥩</div>`; })()}
                                    <div style="min-width:0;">
                                        <div style="font-weight:700;font-size:14.5px;">${C.esc(item.name)}</div>
                                        <div style="font-size:12px;color:var(--kc-muted);">${C.esc(item.weight || "500 g")}${item.cut_type ? ` &bull; ${C.esc(item.cut_type)}` : ""}${item.cleaning_option ? ` &bull; ${C.esc(item.cleaning_option)}` : ""}</div>
                                        <div style="font-weight:700;color:var(--kc-primary);margin-top:4px;">₹${Number(item.price) * Number(item.quantity)}</div>
                                    </div>
                                    <div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px;">
                                        <div class="kc-stepper" style="width:94px;height:32px;">
                                            <button type="button" data-dec="${C.esc(key)}">−</button>
                                            <span>${Number(item.quantity)}</span>
                                            <button type="button" data-inc="${C.esc(key)}">+</button>
                                        </div>
                                        <button type="button" data-rm="${C.esc(key)}" style="background:none;border:none;color:var(--kc-danger);font-size:11.5px;font-weight:600;cursor:pointer;">Remove</button>
                                    </div>
                                </div>
                            `;
                        }).join("")}
                    </div>
                    <aside class="kc-panel">
                        <h3 class="kc-h3" style="margin-bottom:12px;color:var(--kc-primary);">Kari &amp; Catch Order Summary</h3>
                        <div class="kc-summary-row"><span>Subtotal</span><strong>₹${Math.round(totals.subtotal)}</strong></div>
                        <div class="kc-summary-row"><span>Chilled Delivery</span><strong style="${effDelivery === 0 ? "color:#166534;" : ""}">${effDelivery === 0 ? "FREE (₹0)" : `₹${effDelivery}`}</strong></div>
                        <div class="kc-summary-row total"><span>Total Payable</span><span>₹${Math.round(effTotal)}</span></div>
                        ${deliveryNoteHtml}
                        <a href="/kc/checkout.html" class="kc-btn kc-btn-primary kc-btn-full">Proceed to Pre-Order Checkout →</a>
                        <a href="/kc/shop.html" class="kc-btn kc-btn-outline kc-btn-full" style="margin-top:10px;">Continue Shopping</a>
                    </aside>
                </div>
            `;
            mount.querySelectorAll("[data-dec]").forEach(b => b.addEventListener("click", () => C.updateQty(b.dataset.dec, -1)));
            mount.querySelectorAll("[data-inc]").forEach(b => b.addEventListener("click", () => C.updateQty(b.dataset.inc, 1)));
            mount.querySelectorAll("[data-rm]").forEach(b => b.addEventListener("click", () => C.removeItem(b.dataset.rm)));
        };
        const checkSubBenefit = async () => {
            const tok = C.getToken();
            if (!tok) { subBenefit = { eligible: false, label: "" }; paint(); return; }
            const totals = C.getCartTotals();
            try {
                const res = await fetch(`/api/config/cross-service-benefits/eligibility?subtotal=${encodeURIComponent(totals.subtotal)}`, {
                    headers: { "Authorization": `Bearer ${tok}` },
                    cache: "no-store"
                });
                if (res.ok) {
                    const d = await res.json();
                    subBenefit = { eligible: Boolean(d && d.eligible), label: d?.label || "Thulirva Milk Subscription Benefit" };
                } else {
                    subBenefit = { eligible: false, label: "" };
                }
            } catch (_) {}
            benefitChecked = true;
            paint();
        };
        paint();
        checkSubBenefit();
        window.addEventListener("kc:cartChanged", () => { paint(); if (benefitChecked || C.getToken()) checkSubBenefit(); });
    }

    async function renderKCCheckout(mountId) {
        const mount = document.getElementById(mountId);
        if (!mount) return;
        const cart = C.getCart();
        if (!cart.length) {
            mount.innerHTML = renderKCEmptyState({
                icon: "🐟",
                title: "Add cuts before pre-ordering",
                message: "Your Kari & Catch cart is empty. Select your cuts first.",
                actionHref: "/kc/shop.html",
                actionLabel: "Shop Kari & Catch"
            });
            return;
        }
        const user = C.getUser() || {};
        const totals = C.getCartTotals();
        let effectiveDeliveryFee = totals.deliveryFee;
        let subscriberBenefitLabel = "";
        try {
            const tok = C.getToken();
            if (tok) {
                const benRes = await fetch(`/api/config/cross-service-benefits/eligibility?subtotal=${encodeURIComponent(totals.subtotal)}`, {
                    headers: { "Authorization": `Bearer ${tok}` },
                    cache: "no-store"
                });
                if (benRes.ok) {
                    const benData = await benRes.json();
                    if (benData && benData.eligible) {
                        effectiveDeliveryFee = 0;
                        subscriberBenefitLabel = benData.label || "Thulirva Subscriber Benefit – Free KC Delivery";
                    }
                }
            }
        } catch (_) {}
        const effectiveTotal = Math.max(0, Number(totals.subtotal) + Number(effectiveDeliveryFee));
        let availDates = [];
        let slots = [];
        try {
            const res = await fetch("/api/meat/config");
            if (res.ok) {
                const d = await res.json();
                availDates = Array.isArray(d.available_dates) ? d.available_dates : [];
                slots = Array.isArray(d.slots) ? d.slots : [];
            }
        } catch (_) {}
        if (!availDates.length) {
            const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
            availDates = [tomorrow];
        }
        if (!slots.length) {
            slots = [
                { id: 1, slot_label: "Morning Slot (7:00 AM - 10:00 AM)" },
                { id: 2, slot_label: "Evening Slot (4:00 PM - 7:00 PM)" }
            ];
        }

        mount.innerHTML = `
            <div class="kc-steps-bar">
                <div class="kc-step active"><span class="kc-step-dot">1</span><span>Address &amp; Slot</span></div>
                <div class="kc-step active"><span class="kc-step-dot">2</span><span>Payment</span></div>
                <div class="kc-step"><span class="kc-step-dot">3</span><span>Confirmation</span></div>
            </div>
            <form id="kcCheckoutForm" class="kc-two-col">
                <div>
                    <div class="kc-panel">
                        <h3 class="kc-h3" style="margin-bottom:14px;color:var(--kc-primary);">Delivery Address</h3>
                        <div class="kc-form-grid">
                            <div class="kc-field"><label for="kcName">Full Name *</label><input id="kcName" class="kc-input" required value="${C.esc(user.name || "")}"></div>
                            <div class="kc-field"><label for="kcPhone">Mobile Number *</label><input id="kcPhone" class="kc-input" required value="${C.esc(user.phone || "")}" placeholder="10-digit number"></div>
                        </div>
                        <div class="kc-form-grid">
                            <div class="kc-field"><label for="kcEmail">Email Address</label><input id="kcEmail" type="email" class="kc-input" value="${C.esc(user.email || "")}"></div>
                            <div class="kc-field"><label for="kcCity">City *</label><input id="kcCity" class="kc-input" required value="Chennai / Kanchipuram"></div>
                        </div>
                        <div class="kc-field"><label for="kcAddr">Street / Flat / Landmark *</label><input id="kcAddr" class="kc-input" required placeholder="House no., Street, Area"></div>
                        <div class="kc-field"><label for="kcPin">PIN Code *</label><input id="kcPin" class="kc-input" required value="600116"></div>
                    </div>
                    <div class="kc-panel">
                        <h3 class="kc-h3" style="margin-bottom:12px;color:var(--kc-primary);">Pre-Order Delivery Schedule</h3>
                        <div class="kc-field">
                            <label for="kcDate">Delivery Date *</label>
                            <select id="kcDate" class="kc-select">${availDates.map(d => `<option value="${C.esc(d)}">${C.esc(d)}</option>`).join("")}</select>
                        </div>
                        <div class="kc-field">
                            <label>Delivery Slot *</label>
                            <div class="kc-slot-grid" id="kcSlotGrid">
                                ${slots.map((s, idx) => `<button type="button" class="kc-slot-btn ${idx === 0 ? "active" : ""}" data-slot-id="${C.esc(s.id)}" data-slot-label="${C.esc(s.slot_label || s.label)}">${C.esc(s.slot_label || s.label)}</button>`).join("")}
                            </div>
                        </div>
                        <div class="kc-field" style="margin-top:12px;">
                            <label for="kcPay">Payment Method</label>
                            <select id="kcPay" class="kc-select">
                                <option value="Cash on Delivery (COD)">Cash on Delivery (COD)</option>
                                <option value="UPI Direct">UPI Direct (Enter Reference ID below)</option>
                            </select>
                        </div>
                        <div class="kc-field" id="kcUtrWrap" style="display:none;background:#F8F5EC;border:1px solid #D6AD45;border-radius:12px;padding:12px;">
                            <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-bottom:10px;">
                                <img id="kcUpiQrImg" src="/assets/images/payment_qr.jpg" alt="UPI QR Code" style="width:110px;height:110px;object-fit:contain;background:#fff;border-radius:10px;border:1px solid #e2d8be;padding:4px;">
                                <div style="flex:1;min-width:160px;">
                                    <div style="font-size:11px;font-weight:700;text-transform:uppercase;color:#8a6b24;">Scan &amp; Pay via UPI</div>
                                    <div style="font-size:14px;font-weight:800;color:#111111;margin:4px 0;" id="kcUpiIdText">7904880944@superyes</div>
                                    <button type="button" class="kc-btn kc-btn-outline kc-btn-sm" id="kcCopyUpiBtn">Copy UPI ID</button>
                                </div>
                            </div>
                            <label for="kcUtr">UPI Transaction Reference / UTR *</label>
                            <input id="kcUtr" class="kc-input" placeholder="Enter 12-digit UTR number">
                        </div>
                    </div>
                </div>
                <aside class="kc-panel">
                    <h3 class="kc-h3" style="margin-bottom:12px;color:var(--kc-primary);">Kari &amp; Catch Pre-Order Summary</h3>
                    ${subscriberBenefitLabel ? `<div style="background:#EEF7F0;border:1px solid #9EC9A7;color:#174B36;border-radius:10px;padding:9px 11px;font-size:12px;font-weight:700;margin-bottom:10px;">&#10003; FREE DELIVERY &mdash; Thulirva Milk Subscription Benefit</div>` : ""}
                    ${cart.map(i => `<div class="kc-summary-row"><span>${C.esc(i.name)} &times; ${i.quantity}</span><strong>₹${Number(i.price) * Number(i.quantity)}</strong></div>`).join("")}
                    <div class="kc-summary-row"><span>Chilled Delivery</span><strong style="${effectiveDeliveryFee === 0 ? "color:#166534;" : ""}">${effectiveDeliveryFee === 0 ? "FREE (₹0)" : `₹${effectiveDeliveryFee}`}</strong></div>
                    <div class="kc-summary-row total"><span>Total Payable</span><span>₹${Math.round(effectiveTotal)}</span></div>
                    <button type="submit" id="kcPlaceOrderBtn" class="kc-btn kc-btn-primary kc-btn-full" style="margin-top:14px;">Place Pre-Order</button>
                    <p id="kcCheckoutErr" style="color:var(--kc-danger);font-size:12.5px;margin:10px 0 0;"></p>
                </aside>
            </form>
        `;

        let selectedSlotId = Number(slots[0].id || 1);
        let selectedSlotLabel = slots[0].slot_label || slots[0].label || "Morning Slot";
        mount.querySelectorAll(".kc-slot-btn").forEach(btn => {
            btn.addEventListener("click", () => {
                mount.querySelectorAll(".kc-slot-btn").forEach(x => x.classList.remove("active"));
                btn.classList.add("active");
                selectedSlotId = Number(btn.dataset.slotId);
                selectedSlotLabel = btn.dataset.slotLabel;
            });
        });
        document.getElementById("kcPay").addEventListener("change", (e) => {
            document.getElementById("kcUtrWrap").style.display = e.target.value === "UPI Direct" ? "block" : "none";
        });
        const copyUpiBtn = document.getElementById("kcCopyUpiBtn");
        if (copyUpiBtn) {
            copyUpiBtn.addEventListener("click", () => {
                const upiId = document.getElementById("kcUpiIdText")?.textContent?.trim() || "7904880944@superyes";
                navigator.clipboard?.writeText(upiId).then(() => C.toast("UPI ID copied")).catch(() => C.toast(upiId));
            });
        }
        fetch("/api/config/payment-qr?service_type=meat_seafood").then(r => r.json()).then(d => {
            const qr = d?.qr || d?.data || d;
            if (qr?.qr_image_url) { const img = document.getElementById("kcUpiQrImg"); if (img) img.src = qr.qr_image_url; }
            if (qr?.upi_id) { const txt = document.getElementById("kcUpiIdText"); if (txt) txt.textContent = qr.upi_id; }
        }).catch(() => {});

        document.getElementById("kcCheckoutForm").addEventListener("submit", async (e) => {
            e.preventDefault();
            const btn = document.getElementById("kcPlaceOrderBtn");
            const errEl = document.getElementById("kcCheckoutErr");
            errEl.textContent = "";
            btn.disabled = true;
            btn.textContent = "Confirming Pre-Order...";
            try {
                const headers = { "Content-Type": "application/json" };
                const tok = C.getToken();
                if (tok) headers["Authorization"] = `Bearer ${tok}`;
                const selLoc = window.ThulirvaLocation?.getSelected?.() || null;
                const res = await fetch("/api/orders", {
                    method: "POST",
                    headers,
                    body: JSON.stringify({
                        service_type: C.KC_SERVICE,
                        customer_name: document.getElementById("kcName").value.trim(),
                        customer_phone: document.getElementById("kcPhone").value.trim(),
                        customer_email: document.getElementById("kcEmail").value.trim(),
                        address: document.getElementById("kcAddr").value.trim(),
                        city: document.getElementById("kcCity").value.trim(),
                        pincode: document.getElementById("kcPin").value.trim(),
                        latitude: selLoc?.latitude ?? undefined,
                        longitude: selLoc?.longitude ?? undefined,
                        state: "Tamil Nadu",
                        payment_method: document.getElementById("kcPay").value,
                        transaction_id: (document.getElementById("kcUtr").value || "").trim(),
                        scheduled_delivery_date: document.getElementById("kcDate").value,
                        scheduled_slot_id: selectedSlotId,
                        scheduled_slot_label: selectedSlotLabel,
                        items: cart
                    })
                });
                const data = await res.json();
                if (!res.ok || data.success === false) {
                    throw new Error(data.message || "Unable to place KC pre-order.");
                }
                C.clearCart();
                mount.innerHTML = renderKCEmptyState({
                    icon: "✅",
                    title: "Kari & Catch Pre-Order Confirmed!",
                    message: `Order ${data.order?.order_number || `#${data.order?.id || ""}`} is scheduled for ${document.getElementById("kcDate").value} (${selectedSlotLabel}).`,
                    actionHref: "/kc/orders.html",
                    actionLabel: "Track Orders"
                });
            } catch (err) {
                errEl.textContent = err.message;
                btn.disabled = false;
                btn.textContent = "Place Pre-Order";
            }
        });
    }

    function openKcModal(title, bodyHtml, width = 520) {
        let bg = document.getElementById("kcUiModalBg");
        if (!bg) {
            bg = document.createElement("div");
            bg.id = "kcUiModalBg";
            bg.className = "kc-modal-bg";
            bg.addEventListener("click", (e) => { if (e.target === bg) bg.classList.remove("open"); });
            document.body.appendChild(bg);
        }
        bg.innerHTML = `
            <div class="kc-modal-card" style="max-width:${width}px;" role="dialog" aria-modal="true" aria-label="${C.esc(title)}">
                <div class="kc-modal-head">
                    <h3>${C.esc(title)}</h3>
                    <button type="button" class="kc-modal-close" id="kcUiModalCloseBtn" aria-label="Close">${KC_ICONS.close}</button>
                </div>
                <div class="kc-modal-body">${bodyHtml}</div>
            </div>
        `;
        bg.querySelector("#kcUiModalCloseBtn").onclick = () => bg.classList.remove("open");
        bg.classList.add("open");
        return bg;
    }

    function kcOrderStatusMeta(o) {
        const raw = String(o.preparation_status || o.order_status || o.status || "confirmed").toLowerCase();
        if (raw.includes("cancel") || raw.includes("reject")) return { step: 0, label: "Cancelled", cls: "cancelled" };
        if (raw.includes("deliver") && !raw.includes("out")) return { step: 4, label: "Delivered", cls: "delivered" };
        if (raw.includes("out") || raw.includes("ship") || raw.includes("dispatch") || raw.includes("transit")) return { step: 3, label: "Out for Delivery", cls: "transit" };
        if (raw.includes("prep") || raw.includes("clean") || raw.includes("cut") || raw.includes("pack") || raw.includes("process")) return { step: 2, label: "Preparing Cuts", cls: "preparing" };
        return { step: 1, label: "Confirmed", cls: "confirmed" };
    }

    function formatOrderDate(raw) {
        if (!raw) return "Recently placed";
        const d = new Date(raw);
        if (isNaN(d.getTime())) return String(raw);
        return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
    }

    async function fetchKcOrdersForUser() {
        const sess = await C.ensureSession();
        if (!sess.ok || !sess.token) return { authRequired: true, orders: [], counts: { all: 0, active: 0, preorders: 0, history: 0 } };
        const res = await fetch(`/api/orders/my-orders?service_type=${C.KC_SERVICE}`, {
            headers: { "Authorization": `Bearer ${sess.token}` },
            cache: "no-store"
        });
        if (res.status === 401) {
            C.clearSession();
            return { authRequired: true, orders: [], counts: { all: 0, active: 0, preorders: 0, history: 0 } };
        }
        if (!res.ok) {
            throw new Error(`Orders API ${res.status}`);
        }
        const data = await res.json();
        const orders = (data.orders || []).filter(o => String(o.service_type || "").toLowerCase() === C.KC_SERVICE);
        return {
            authRequired: false,
            orders,
            counts: data.counts || { all: orders.length, active: 0, preorders: 0, history: 0 }
        };
    }

    function showKcOrderDetailsModal(o) {
        const meta = kcOrderStatusMeta(o);
        const items = Array.isArray(o.items) ? o.items : [];
        const payStatus = String(o.payment_status || (String(o.payment_method || "").toLowerCase() === "cod" ? "Cash on Delivery" : "Pending")).toUpperCase();
        openKcModal(`Order ${o.order_number || `#${o.id}`}`, `
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px;">
                <span class="kc-status-pill ${meta.cls}">${C.esc(meta.label)}</span>
                <span style="font-size:12px;color:var(--kc-muted);">${C.esc(formatOrderDate(o.created_at))}</span>
            </div>
            ${meta.step > 0 ? `
                <div class="kc-track-steps" style="margin-bottom:14px;">
                    ${["Confirmed", "Preparing", "On the Way", "Delivered"].map((lbl, idx) => `
                        <div class="kc-track-step ${meta.step >= idx + 1 ? "done" : ""}">
                            <span class="dot"></span>
                            <span>${lbl}</span>
                        </div>
                    `).join("")}
                </div>
            ` : ""}
            <div class="kc-detail-block">
                <div class="kc-detail-label">Scheduled Delivery</div>
                <div><strong>${C.esc(o.scheduled_delivery_date || "Scheduled")}</strong> &bull; ${C.esc(o.scheduled_slot_label || "Standard Slot")}</div>
            </div>
            <div class="kc-detail-block">
                <div class="kc-detail-label">Items (${items.length})</div>
                ${items.map(it => `
                    <div class="kc-detail-item-row">
                        <div>
                            <strong>${C.esc(it.product_name || it.name || "KC Cut")}</strong>
                            <div style="font-size:11.5px;color:var(--kc-muted);">${[it.weight, it.cut_type, it.cleaning_option].filter(Boolean).map(C.esc).join(" • ") || "Standard prep"} &times; ${Number(it.quantity || 1)}</div>
                        </div>
                        <strong>₹${(Number(it.price || 0) * Number(it.quantity || 1)).toFixed(0)}</strong>
                    </div>
                `).join("")}
            </div>
            <div class="kc-detail-block">
                <div class="kc-detail-label">Delivery Address</div>
                <div style="font-size:13px;">${C.esc(o.address || "Saved address")}${o.city ? `, ${C.esc(o.city)}` : ""}${o.pincode ? ` - ${C.esc(o.pincode)}` : ""}</div>
            </div>
            <div class="kc-detail-block">
                <div class="kc-detail-label">Payment &amp; Total</div>
                <div style="display:flex;justify-content:space-between;align-items:center;">
                    <span class="kc-pay-pill">${C.esc(o.payment_method || "Prepaid")} • ${C.esc(payStatus)}</span>
                    <strong style="font-size:17px;color:#171717;">₹${Number(o.total || 0).toFixed(0)}</strong>
                </div>
            </div>
            <div style="display:flex;gap:8px;margin-top:14px;">
                <button type="button" class="kc-btn kc-btn-primary kc-btn-full" id="kcModalReorderBtn">${KC_ICONS.refresh} Reorder Items</button>
            </div>
        `);
        document.getElementById("kcModalReorderBtn")?.addEventListener("click", () => {
            reorderKcItems(o);
        });
    }

    function reorderKcItems(o) {
        const items = Array.isArray(o.items) ? o.items : [];
        if (!items.length) return;
        items.forEach(it => {
            C.addToCart({
                id: it.product_id || it.id || Date.now(),
                name: it.product_name || it.name || "KC Cut",
                price: Number(it.price || 0),
                weight: it.weight || "500 g",
                image: C.resolveKcProductImage(it.image || it.image_url),
                category: it.category || "Meat & Seafood"
            }, {
                quantity: Math.max(1, Number(it.quantity || 1)),
                cut_type: it.cut_type || "",
                cleaning_option: it.cleaning_option || ""
            });
        });
        window.location.href = "/kc/cart.html";
    }

    async function renderKCOrdersDashboard(mountId) {
        const mount = document.getElementById(mountId);
        if (!mount) return;
        mount.innerHTML = `<div class="kc-state"><p>Loading your Kari &amp; Catch orders...</p></div>`;

        let fetched;
        try {
            fetched = await fetchKcOrdersForUser();
        } catch (_) {
            mount.innerHTML = renderKCEmptyState({
                icon: KC_ICONS.meatCut,
                title: "Could not load your orders",
                message: "Please check your connection and try again.",
                onRetry: "location.reload()"
            });
            return;
        }

        if (fetched.authRequired) {
            mount.innerHTML = renderKCEmptyState({
                icon: KC_ICONS.meatCut,
                title: "Sign in to view your orders",
                message: "Access your Kari & Catch pre-orders, delivery slots, and order history.",
                actionHref: "/pages/login.html?next=/kc/orders.html",
                actionLabel: "Sign In"
            });
            return;
        }

        const allOrders = fetched.orders;
        const serverCounts = fetched.counts || null;
        const isPreorder = (o) => Boolean(o.scheduled_delivery_date || o.scheduled_slot_id || o.scheduled_slot_label);
        const isActive = (o) => {
            const st = kcOrderStatusMeta(o).cls;
            return st !== "delivered" && st !== "cancelled";
        };
        const isHistory = (o) => {
            const st = kcOrderStatusMeta(o).cls;
            return st === "delivered" || st === "cancelled";
        };

        const params = new URLSearchParams(window.location.search);
        let activeTab = params.get("tab") || "all";
        const tabs = [
            { id: "all", label: "All Orders", list: allOrders, count: serverCounts ? serverCounts.all : allOrders.length },
            { id: "active", label: "Active Orders", list: allOrders.filter(isActive), count: serverCounts ? serverCounts.active : allOrders.filter(isActive).length },
            { id: "preorders", label: "Pre-Orders", list: allOrders.filter(isPreorder), count: serverCounts ? serverCounts.preorders : allOrders.filter(isPreorder).length },
            { id: "history", label: "Order History", list: allOrders.filter(isHistory), count: serverCounts ? serverCounts.history : allOrders.filter(isHistory).length }
        ];
        if (!tabs.some(t => t.id === activeTab)) activeTab = "all";

        const paint = () => {
            const cur = tabs.find(t => t.id === activeTab) || tabs[0];
            mount.innerHTML = `
                <div class="kc-filter-pills" role="tablist" aria-label="Filter Orders">
                    ${tabs.map(t => `
                        <button type="button" role="tab" class="kc-filter-pill ${t.id === activeTab ? "active" : ""}" data-tab="${t.id}">
                            <span>${t.label}</span>
                            <span class="cnt">${t.count}</span>
                        </button>
                    `).join("")}
                </div>
                <div id="kcOrdersCardsList"></div>
            `;
            mount.querySelectorAll(".kc-filter-pill").forEach(btn => {
                btn.addEventListener("click", () => {
                    activeTab = btn.dataset.tab;
                    paint();
                });
            });

            const listEl = mount.querySelector("#kcOrdersCardsList");
            if (!cur.list.length) {
                listEl.innerHTML = renderKCEmptyState({
                    icon: KC_ICONS.meatCut,
                    title: activeTab === "all" ? "No Kari & Catch orders yet" : `No ${cur.label.toLowerCase()} found`,
                    message: "Book fresh chicken, mutton, or coastal seafood cuts for your next scheduled delivery slot.",
                    actionHref: "/kc/shop.html",
                    actionLabel: "Browse Cuts"
                });
                return;
            }

            listEl.innerHTML = cur.list.map((o, i) => {
                const meta = kcOrderStatusMeta(o);
                const items = Array.isArray(o.items) ? o.items : [];
                const payStatus = String(o.payment_status || (String(o.payment_method || "").toLowerCase() === "cod" ? "COD" : "Pending"));
                return `
                    <article class="kc-order-card-v2">
                        <div class="kc-order-v2-head">
                            <div>
                                <div class="kc-order-id">Order ${C.esc(o.order_number || `#${o.id}`)}</div>
                                <div class="kc-order-date">${C.esc(formatOrderDate(o.created_at))}</div>
                            </div>
                            <span class="kc-status-pill ${meta.cls}">${C.esc(meta.label)}</span>
                        </div>
                        ${meta.step > 0 ? `
                            <div class="kc-track-steps">
                                ${["Confirmed", "Preparing", "On Way", "Delivered"].map((lbl, idx) => `
                                    <div class="kc-track-step ${meta.step >= idx + 1 ? "done" : ""}">
                                        <span class="dot"></span><span>${lbl}</span>
                                    </div>
                                `).join("")}
                            </div>
                        ` : ""}
                        ${(o.scheduled_delivery_date || o.scheduled_slot_label) ? `
                            <div class="kc-slot-chip">${KC_ICONS.clock}<span>Delivery Slot: <strong>${C.esc(o.scheduled_delivery_date || "Scheduled")}</strong> &bull; ${C.esc(o.scheduled_slot_label || "Standard")}</span></div>
                        ` : ""}
                        <div class="kc-order-items-line">
                            ${items.map(it => `<span>${C.esc(it.product_name || it.name || "Cut")} &times; ${Number(it.quantity || 1)}</span>`).join("")}
                        </div>
                        <div class="kc-order-v2-foot">
                            <div>
                                <div class="kc-order-total">₹${Number(o.total || 0).toFixed(0)}</div>
                                <span class="kc-pay-pill">${C.esc(o.payment_method || "Prepaid")} • ${C.esc(payStatus)}</span>
                            </div>
                            <div class="kc-order-actions">
                                <button type="button" class="kc-btn kc-btn-outline kc-btn-sm" data-view-idx="${i}">View Details</button>
                                <button type="button" class="kc-btn kc-btn-primary kc-btn-sm" data-reorder-idx="${i}">${KC_ICONS.refresh} Reorder</button>
                            </div>
                        </div>
                    </article>
                `;
            }).join("");

            listEl.querySelectorAll("[data-view-idx]").forEach(btn => {
                btn.onclick = () => showKcOrderDetailsModal(cur.list[Number(btn.dataset.viewIdx)]);
            });
            listEl.querySelectorAll("[data-reorder-idx]").forEach(btn => {
                btn.onclick = () => reorderKcItems(cur.list[Number(btn.dataset.reorderIdx)]);
            });
        };

        paint();
    }

    async function renderKCAccountDashboard(mountId) {
        const mount = document.getElementById(mountId);
        if (!mount) return;
        mount.innerHTML = `<div class="kc-state"><p>Checking your account session...</p></div>`;
        const sess = await C.ensureSession();
        const user = sess.ok ? sess.user : null;
        if (!user) {
            mount.innerHTML = `
                <div class="kc-acc-guest">
                    <img src="${C.KC_LOGO}" alt="Kari &amp; Catch" style="width:72px;height:72px;object-fit:contain;">
                    <h2>Sign in to Kari &amp; Catch</h2>
                    <p>Manage your profile, saved delivery addresses, pre-orders, and notification preferences.</p>
                    <a href="/pages/login.html?next=/kc/account.html" class="kc-btn kc-btn-primary">Sign In / Create Account</a>
                </div>
            `;
            return;
        }

        const initials = String(user.name || user.email || "KC").trim().split(/\s+/).map(p => p[0]).join("").slice(0, 2).toUpperCase();
        const rawCustId = String(user.id || "").trim();
        const displayCustId = rawCustId ? (rawCustId.startsWith("USR-") ? rawCustId : `USR-${rawCustId}`) : "MEMBER";
        const photoUrl = user.profile_photo || user.photoUrl || "";
        mount.innerHTML = `
            <section class="kc-profile-card">
                <div class="kc-acc-avatar" style="width:64px;height:64px;aspect-ratio:1/1;border-radius:50%;overflow:hidden;border:2.5px solid #D6AD45;flex-shrink:0;position:relative;display:flex;align-items:center;justify-content:center;">
                    ${photoUrl ? `<img id="kcAccAvatarImg" src="${C.esc(photoUrl)}" alt="${C.esc(user.name || "Customer")}" style="width:100%;height:100%;object-fit:cover;display:block;">` : C.esc(initials)}
                </div>
                <div class="kc-profile-info">
                    <h2 id="kcAccName">${C.esc(user.name || "Customer")}</h2>
                    <p id="kcAccEmail">${C.esc(user.email || "No email added")}</p>
                    <p id="kcAccPhone">${C.esc(user.phone || "No phone added")}</p>
                    <p style="font-size:11px;color:#E8C66F;margin-top:3px;font-weight:700;">Customer ID: #${C.esc(displayCustId)}</p>
                </div>
                <button type="button" class="kc-btn kc-btn-gold kc-btn-sm" id="kcEditProfileBtn">${KC_ICONS.edit} Manage</button>
            </section>

            <section class="kc-acc-stats">
                <a href="/kc/orders.html" class="kc-acc-stat">
                    <strong id="kcStatOrders">—</strong>
                    <span>My Orders</span>
                </a>
                <a href="/kc/orders.html?tab=preorders" class="kc-acc-stat">
                    <strong id="kcStatActive">—</strong>
                    <span>Active Pre-Orders</span>
                </a>
                <button type="button" class="kc-acc-stat" id="kcStatAddrBtn">
                    <strong id="kcStatAddrs">—</strong>
                    <span>Saved Addresses</span>
                </button>
            </section>

            <section class="kc-acc-card">
                <h3 class="kc-acc-group-title">Orders &amp; Delivery</h3>
                <div class="kc-acc-menu-list">
                    <a href="/kc/orders.html" class="kc-acc-menu-item">
                        <span class="ic">${KC_ICONS.package}</span>
                        <span class="txt"><strong>My Orders</strong><small>Track active cuts, invoices &amp; status</small></span>
                        <span class="chev">${KC_ICONS.chevronRight}</span>
                    </a>
                    <a href="/kc/orders.html?tab=preorders" class="kc-acc-menu-item">
                        <span class="ic">${KC_ICONS.clock}</span>
                        <span class="txt"><strong>Pre-Order History</strong><small>View scheduled delivery dates &amp; slots</small></span>
                        <span class="chev">${KC_ICONS.chevronRight}</span>
                    </a>
                    <button type="button" class="kc-acc-menu-item" id="kcOpenAddrsBtn">
                        <span class="ic">${KC_ICONS.mapPin}</span>
                        <span class="txt"><strong>Saved Delivery Addresses</strong><small>Manage KC-serviceable drop locations</small></span>
                        <span class="chev">${KC_ICONS.chevronRight}</span>
                    </button>
                </div>
            </section>

            <section class="kc-acc-card">
                <h3 class="kc-acc-group-title">Account &amp; Preferences</h3>
                <div class="kc-acc-menu-list">
                    <button type="button" class="kc-acc-menu-item" id="kcMenuProfileBtn">
                        <span class="ic">${KC_ICONS.user}</span>
                        <span class="txt"><strong>Manage Profile</strong><small>Update your name, email &amp; phone</small></span>
                        <span class="chev">${KC_ICONS.chevronRight}</span>
                    </button>
                    <button type="button" class="kc-acc-menu-item" id="kcOpenRewardsBtn">
                        <span class="ic">${KC_ICONS.star || KC_ICONS.fileText}</span>
                        <span class="txt"><strong>Wallet &amp; Rewards</strong><small>Balance, loyalty points &amp; cashback</small></span>
                        <span class="chev">${KC_ICONS.chevronRight}</span>
                    </button>
                    <button type="button" class="kc-acc-menu-item" id="kcOpenNotifBtn">
                        <span class="ic">${KC_ICONS.bell}</span>
                        <span class="txt"><strong>Notification Preferences</strong><small>Order updates, prep &amp; slot alerts</small></span>
                        <span class="chev">${KC_ICONS.chevronRight}</span>
                    </button>
                </div>
            </section>

            <section class="kc-acc-card">
                <h3 class="kc-acc-group-title">Support &amp; Legal</h3>
                <div class="kc-acc-menu-list">
                    <a href="/kc/contact.html" class="kc-acc-menu-item">
                        <span class="ic">${KC_ICONS.helpCircle}</span>
                        <span class="txt"><strong>Help &amp; Support</strong><small>+91 93606 71533 &bull; support@thulirva.com</small></span>
                        <span class="chev">${KC_ICONS.chevronRight}</span>
                    </a>
                    <button type="button" class="kc-acc-menu-item" id="kcOpenPrivacyBtn">
                        <span class="ic">${KC_ICONS.shield}</span>
                        <span class="txt"><strong>Privacy Policy</strong><small>How Kari &amp; Catch protects your data</small></span>
                        <span class="chev">${KC_ICONS.chevronRight}</span>
                    </button>
                    <button type="button" class="kc-acc-menu-item" id="kcOpenTermsBtn">
                        <span class="ic">${KC_ICONS.fileText}</span>
                        <span class="txt"><strong>Terms &amp; Conditions</strong><small>Pre-order cuts, cancellations &amp; delivery</small></span>
                        <span class="chev">${KC_ICONS.chevronRight}</span>
                    </button>
                    <button type="button" class="kc-acc-menu-item danger" id="kcLogoutBtn">
                        <span class="ic">${KC_ICONS.logOut}</span>
                        <span class="txt"><strong>Logout</strong><small>Sign out of your customer session</small></span>
                        <span class="chev">${KC_ICONS.chevronRight}</span>
                    </button>
                </div>
            </section>
        `;

        // Live KC counts from server (strictly separated; never stuck on dashes)
        const statOrdersEl = document.getElementById("kcStatOrders");
        const statActiveEl = document.getElementById("kcStatActive");
        const statAddrsEl = document.getElementById("kcStatAddrs");
        if (statOrdersEl) statOrdersEl.textContent = "...";
        if (statActiveEl) statActiveEl.textContent = "...";
        if (statAddrsEl) statAddrsEl.textContent = "...";

        fetchKcOrdersForUser().then(r => {
            if (r.authRequired) {
                if (statOrdersEl) statOrdersEl.textContent = "0";
                if (statActiveEl) statActiveEl.textContent = "0";
                return;
            }
            if (statOrdersEl) statOrdersEl.textContent = String(r.counts ? r.counts.all : r.orders.length);
            if (statActiveEl) statActiveEl.textContent = String(r.counts ? r.counts.active : 0);
        }).catch(() => {
            if (statOrdersEl) statOrdersEl.textContent = "0";
            if (statActiveEl) statActiveEl.textContent = "0";
        });

        const loadAddresses = async () => {
            const uid = String(user.id || "").replace(/^USR-/i, "");
            const tok = C.getToken();
            if (!uid || !tok) return [];
            const res = await fetch(`/api/addresses/user/${encodeURIComponent(uid)}`, {
                headers: { "Authorization": `Bearer ${tok}` },
                cache: "no-store"
            });
            if (!res.ok) return [];
            const d = await res.json();
            return Array.isArray(d.addresses) ? d.addresses : [];
        };

        loadAddresses().then(addrs => {
            if (statAddrsEl) statAddrsEl.textContent = String(addrs.length);
        }).catch(() => {
            if (statAddrsEl) statAddrsEl.textContent = "0";
        });

        const openProfileModal = () => {
            const cur = C.getUser() || user;
            const curPhoto = cur.profile_photo || cur.photoUrl || "";
            const bg = openKcModal("Manage Profile", `
                <div style="display:flex;align-items:center;gap:14px;margin-bottom:14px;padding-bottom:12px;border-bottom:1px solid var(--kc-border);">
                    <div style="position:relative;width:72px;height:72px;aspect-ratio:1/1;border-radius:50%;overflow:hidden;border:2.5px solid #D6AD45;background:#111111;color:#E8C66F;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:20px;flex-shrink:0;">
                        <img id="kcModalPhotoPreview" src="${C.esc(curPhoto)}" alt="" style="width:100%;height:100%;object-fit:cover;display:${curPhoto ? "block" : "none"};">
                        <span id="kcModalPhotoInit" style="display:${curPhoto ? "none" : "block"};">${C.esc(initials)}</span>
                    </div>
                    <div style="flex:1;">
                        <input type="file" id="kcProfPhotoInput" accept="image/*" style="display:none;">
                        <div style="display:flex;gap:8px;flex-wrap:wrap;">
                            <button type="button" class="kc-btn kc-btn-outline kc-btn-sm" id="kcChoosePhotoBtn">Choose Photo</button>
                            <button type="button" class="kc-btn kc-btn-primary kc-btn-sm" id="kcSavePhotoBtn" style="display:none;">Upload</button>
                        </div>
                        <small id="kcPhotoStatus" style="display:block;margin-top:4px;font-size:11.5px;color:#64748b;">1:1 circular avatar</small>
                    </div>
                </div>
                <form id="kcProfileForm" class="kc-form">
                    <label>Full Name<input type="text" id="kcProfName" required value="${C.esc(cur.name || "")}"></label>
                    <label>Email Address<input type="email" id="kcProfEmail" value="${C.esc(cur.email || "")}"></label>
                    <label>Phone Number<input type="tel" id="kcProfPhone" value="${C.esc(cur.phone || "")}"></label>
                    <div id="kcProfMsg" style="font-size:12.5px;min-height:18px;color:#991B1B;"></div>
                    <button type="submit" id="kcSaveProfBtn" class="kc-btn kc-btn-primary kc-btn-full">Save Changes</button>
                </form>
            `);
            let pendingFile = null;
            const photoInput = bg.querySelector("#kcProfPhotoInput");
            const savePhotoBtn = bg.querySelector("#kcSavePhotoBtn");
            const photoStatus = bg.querySelector("#kcPhotoStatus");
            bg.querySelector("#kcChoosePhotoBtn").onclick = () => photoInput.click();
            photoInput.onchange = () => {
                const f = photoInput.files?.[0];
                if (!f || !f.type.startsWith("image/")) return;
                pendingFile = f;
                const r = new FileReader();
                r.onload = (ev) => {
                    const img = bg.querySelector("#kcModalPhotoPreview");
                    img.src = ev.target.result;
                    img.style.display = "block";
                    bg.querySelector("#kcModalPhotoInit").style.display = "none";
                    savePhotoBtn.style.display = "inline-flex";
                    photoStatus.textContent = "Preview ready — click Upload.";
                };
                r.readAsDataURL(f);
            };
            savePhotoBtn.onclick = async () => {
                if (!pendingFile) return;
                savePhotoBtn.disabled = true;
                photoStatus.textContent = "Uploading...";
                try {
                    const fd = new FormData();
                    fd.append("photo", pendingFile);
                    const tok = C.getToken();
                    const res = await fetch("/api/auth/profile/photo", { method: "POST", headers: tok ? { "Authorization": `Bearer ${tok}` } : {}, body: fd });
                    const d = await res.json();
                    if (!res.ok || !d.success) throw new Error(d.message || "Photo upload failed");
                    const url = (d.profile_photo || d.photoUrl || "");
                    const updated = { ...(C.getUser() || cur), profile_photo: url };
                    localStorage.setItem("thulirva_user", JSON.stringify(updated));
                    localStorage.setItem("user", JSON.stringify(updated));
                    savePhotoBtn.style.display = "none";
                    photoStatus.textContent = "✓ Photo updated!";
                    const av = document.getElementById("kcAccAvatarImg");
                    if (av) av.src = url;
                    else C.toast("Profile photo updated — refresh to see it.");
                } catch (e) {
                    photoStatus.textContent = e.message;
                } finally {
                    savePhotoBtn.disabled = false;
                }
            };
            bg.querySelector("#kcProfileForm").onsubmit = async (e) => {
                e.preventDefault();
                const saveBtn = bg.querySelector("#kcSaveProfBtn");
                const msg = bg.querySelector("#kcProfMsg");
                saveBtn.disabled = true;
                saveBtn.textContent = "Saving...";
                const payload = {
                    name: bg.querySelector("#kcProfName").value.trim(),
                    email: bg.querySelector("#kcProfEmail").value.trim(),
                    phone: bg.querySelector("#kcProfPhone").value.trim()
                };
                try {
                    const tok = C.getToken();
                    const res = await fetch("/api/auth/profile", {
                        method: "PUT",
                        headers: {
                            "Content-Type": "application/json",
                            ...(tok ? { "Authorization": `Bearer ${tok}` } : {})
                        },
                        body: JSON.stringify(payload)
                    });
                    const data = await res.json();
                    if (!res.ok || data.success === false) throw new Error(data.message || "Could not update profile.");
                    const updated = { ...cur, ...(data.user || payload) };
                    localStorage.setItem("thulirva_user", JSON.stringify(updated));
                    localStorage.setItem("user", JSON.stringify(updated));
                    document.getElementById("kcAccName").textContent = updated.name || "Customer";
                    document.getElementById("kcAccEmail").textContent = updated.email || "No email added";
                    document.getElementById("kcAccPhone").textContent = updated.phone || "No phone added";
                    bg.classList.remove("open");
                    C.toast("Profile updated");
                } catch (err) {
                    msg.textContent = err.message;
                } finally {
                    saveBtn.disabled = false;
                    saveBtn.textContent = "Save Changes";
                }
            };
        };

        const openRewardsModal = async () => {
            const bg = openKcModal("Wallet & Rewards — Kari & Catch", `<p style="font-size:13px;color:var(--kc-muted);">Loading your wallet and loyalty points...</p>`, 520);
            const bodyEl = bg.querySelector(".kc-modal-body") || bg;
            try {
                const tok = C.getToken();
                const res = await fetch("/api/rewards/summary", { headers: tok ? { "Authorization": `Bearer ${tok}` } : {}, cache: "no-store" });
                const d = await res.json().catch(() => ({}));
                if (!res.ok || !d.success) {
                    throw new Error(d.message || "Unable to load Wallet & Rewards.");
                }
                const w = d.wallet || {};
                const l = d.loyalty || {};
                const cb = d.cashback || {};
                bodyEl.innerHTML = `
                    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px;">
                        <div style="background:linear-gradient(135deg,#111111,#080808);color:#F8F5EC;border:1px solid #D6AD45;border-radius:14px;padding:14px;">
                            <div style="font-size:10.5px;letter-spacing:1px;text-transform:uppercase;color:#D6AD45;font-weight:700;">Wallet Balance</div>
                            <div style="font-size:26px;font-weight:800;margin-top:4px;">₹${Number(w.available_balance || 0).toFixed(2)}</div>
                        </div>
                        <div style="background:#F8F5EC;color:#111111;border:1px solid #D6AD45;border-radius:14px;padding:14px;">
                            <div style="font-size:10.5px;letter-spacing:1px;text-transform:uppercase;color:#8a6b24;font-weight:700;">Loyalty Points</div>
                            <div style="font-size:26px;font-weight:800;margin-top:4px;">${Number(l.available_points || 0)} <span style="font-size:13px;">pts</span></div>
                        </div>
                    </div>
                    <div style="font-size:12.5px;color:#475569;background:#fff;border:1px solid var(--kc-border);border-radius:12px;padding:12px;">
                        Cashback available: <strong>₹${Number(cb.available_cashback || 0).toFixed(2)}</strong> &bull; Total credits: ₹${Number(w.total_credits || 0).toFixed(2)}
                    </div>
                `;
            } catch (e) {
                const raw = String(e?.message || "");
                const safe = /relation\s+"|column\s+"|syntax|pg_|does not exist/i.test(raw)
                    ? "Wallet & Rewards is temporarily unavailable. Please try again shortly."
                    : (raw || "Wallet & Rewards is temporarily unavailable.");
                bodyEl.innerHTML = `<div style="padding:14px;background:#F8F5EC;border:1px solid #D6AD45;border-radius:12px;color:#111111;font-size:13px;">${C.esc(safe)}</div>`;
            }
        };

        const openAddressesModal = async () => {
            let addrs = [];
            try { addrs = await loadAddresses(); } catch (_) {}
            const selLoc = window.ThulirvaLocation?.getSelected?.();
            const bg = openKcModal("Saved Delivery Addresses", `
                <div id="kcAddrListWrap" style="margin-bottom:14px;">
                    ${addrs.length ? addrs.map(a => {
                        const kcOk = a.kc_serviceable ?? a.services?.meat_seafood?.available ?? false;
                        return `
                            <div class="kc-addr-card">
                                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
                                    <div>
                                        <strong>${C.esc(a.name || "Home")} ${a.is_default ? `<span class="kc-mini-gold">Default</span>` : ""}</strong>
                                        <div style="font-size:12.5px;color:#475569;margin-top:3px;">${C.esc(a.address)}, ${C.esc(a.city || "")} - ${C.esc(a.pincode || "")}</div>
                                        <div style="font-size:11.5px;margin-top:5px;">
                                            <span class="kc-status-pill ${kcOk ? "delivered" : "cancelled"}">${kcOk ? "KC Deliverable" : "Outside KC Zone"}</span>
                                        </div>
                                    </div>
                                    <button type="button" class="kc-icon-btn-sm" data-del-addr="${C.esc(a.id)}" aria-label="Delete address">${KC_ICONS.trash}</button>
                                </div>
                            </div>
                        `;
                    }).join("") : `<p style="font-size:13px;color:var(--kc-muted);">No saved delivery addresses yet.</p>`}
                </div>
                <div style="border-top:1px solid var(--kc-border);padding-top:12px;">
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                        <strong style="font-size:13.5px;">Add New Address</strong>
                        <button type="button" class="kc-btn kc-btn-outline kc-btn-sm" id="kcPickMapForAddrBtn">${KC_ICONS.mapPin} Pick on Map</button>
                    </div>
                    <form id="kcNewAddrForm" class="kc-form">
                        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                            <label>Label / Name<input type="text" id="kcAddrName" required value="${C.esc(user.name || "")}"></label>
                            <label>Phone<input type="tel" id="kcAddrPhone" required value="${C.esc(user.phone || "")}"></label>
                        </div>
                        <label>Street &amp; House No.<input type="text" id="kcAddrLine" required value="${C.esc(selLoc?.address || "")}"></label>
                        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                            <label>City<input type="text" id="kcAddrCity" value="${C.esc(selLoc?.city || "Chennai")}"></label>
                            <label>PIN Code<input type="text" id="kcAddrPin" required maxlength="6" value="${C.esc(selLoc?.pincode || "")}"></label>
                        </div>
                        <button type="submit" class="kc-btn kc-btn-primary kc-btn-full">Save Address</button>
                    </form>
                </div>
            `, 560);
            bg.querySelector("#kcPickMapForAddrBtn").onclick = () => {
                bg.classList.remove("open");
                window.ThulirvaLocation?.openFullMap?.();
            };
            bg.querySelectorAll("[data-del-addr]").forEach(btn => {
                btn.onclick = async () => {
                    const tok = C.getToken();
                    const res = await fetch(`/api/addresses/${encodeURIComponent(btn.dataset.delAddr)}`, {
                        method: "DELETE",
                        headers: tok ? { "Authorization": `Bearer ${tok}` } : {}
                    });
                    if (!res.ok) {
                        C.toast("Unable to delete address");
                        return;
                    }
                    const updatedCount = (await loadAddresses()).length;
                    if (statAddrsEl) statAddrsEl.textContent = String(updatedCount);
                    C.toast("Address deleted");
                    openAddressesModal();
                };
            });
            bg.querySelector("#kcNewAddrForm").onsubmit = async (e) => {
                e.preventDefault();
                const tok = C.getToken();
                const locNow = window.ThulirvaLocation?.getSelected?.();
                const res = await fetch("/api/addresses", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        ...(tok ? { "Authorization": `Bearer ${tok}` } : {})
                    },
                    body: JSON.stringify({
                        name: bg.querySelector("#kcAddrName").value.trim(),
                        phone: bg.querySelector("#kcAddrPhone").value.trim(),
                        address: bg.querySelector("#kcAddrLine").value.trim(),
                        city: bg.querySelector("#kcAddrCity").value.trim(),
                        pincode: bg.querySelector("#kcAddrPin").value.trim(),
                        latitude: locNow?.latitude ?? undefined,
                        longitude: locNow?.longitude ?? undefined
                    })
                });
                const data = await res.json().catch(() => ({}));
                if (!res.ok || data.success === false) {
                    C.toast(data.message || "Unable to save address");
                    return;
                }
                const updatedCount = (await loadAddresses()).length;
                if (statAddrsEl) statAddrsEl.textContent = String(updatedCount);
                C.toast("Address saved");
                openAddressesModal();
            };
        };

        const openNotifModal = () => {
            const PREF_KEY = "kc_notification_prefs_v1";
            let prefs = { preorder_updates: true, delivery_alerts: true, slot_reminders: true };
            try { prefs = { ...prefs, ...(JSON.parse(localStorage.getItem(PREF_KEY) || "{}")) }; } catch (_) {}
            const bg = openKcModal("Notification Preferences", `
                <div class="kc-toggle-row"><div><strong>Pre-Order Updates</strong><small>Confirmation &amp; butcher preparation alerts</small></div><input type="checkbox" id="kcPrefPre" ${prefs.preorder_updates ? "checked" : ""}></div>
                <div class="kc-toggle-row"><div><strong>Delivery Alerts</strong><small>Out-for-delivery &amp; doorstep arrival pings</small></div><input type="checkbox" id="kcPrefDel" ${prefs.delivery_alerts ? "checked" : ""}></div>
                <div class="kc-toggle-row"><div><strong>Slot Reminders</strong><small>Reminders before your reserved delivery window</small></div><input type="checkbox" id="kcPrefSlot" ${prefs.slot_reminders ? "checked" : ""}></div>
                <button type="button" class="kc-btn kc-btn-primary kc-btn-full" style="margin-top:12px;" id="kcSaveNotifBtn">Save Preferences</button>
            `);
            bg.querySelector("#kcSaveNotifBtn").onclick = () => {
                localStorage.setItem(PREF_KEY, JSON.stringify({
                    preorder_updates: bg.querySelector("#kcPrefPre").checked,
                    delivery_alerts: bg.querySelector("#kcPrefDel").checked,
                    slot_reminders: bg.querySelector("#kcPrefSlot").checked
                }));
                bg.classList.remove("open");
                C.toast("Notification preferences saved");
            };
        };

        document.getElementById("kcEditProfileBtn").onclick = openProfileModal;
        document.getElementById("kcMenuProfileBtn").onclick = openProfileModal;
        document.getElementById("kcOpenAddrsBtn").onclick = openAddressesModal;
        document.getElementById("kcStatAddrBtn").onclick = openAddressesModal;
        document.getElementById("kcOpenNotifBtn").onclick = openNotifModal;
        document.getElementById("kcOpenRewardsBtn").onclick = openRewardsModal;
        document.getElementById("kcOpenPrivacyBtn").onclick = () => openKcModal("Privacy Policy — Kari & Catch", `
            <p style="font-size:13.5px;line-height:1.6;color:#334155;">Kari &amp; Catch uses your name, phone number, email, and delivery coordinates strictly to prepare custom meat &amp; seafood pre-orders, verify delivery-zone coverage, and share order status updates. We never sell customer contact details to third parties.</p>
            <p style="font-size:13px;color:var(--kc-muted);">For data requests, email support@thulirva.com or call +91 93606 71533.</p>
        `);
        document.getElementById("kcOpenTermsBtn").onclick = () => openKcModal("Terms & Conditions — Kari & Catch", `
            <p style="font-size:13.5px;line-height:1.6;color:#334155;">All Kari &amp; Catch items are freshly cut and cleaned to order for your reserved delivery slot. Cancellations are accepted before preparation begins. Delivery availability and charges are validated server-side against active Kari &amp; Catch delivery zones.</p>
            <p style="font-size:13px;color:var(--kc-muted);">Questions about an order? Reach us at +91 93606 71533.</p>
        `);
        document.getElementById("kcLogoutBtn").onclick = () => {
            ["thulirva_token", "token", "thulirva_user", "user", "thulirva_addresses"].forEach(k => localStorage.removeItem(k));
            try {
                for (let i = localStorage.length - 1; i >= 0; i--) {
                    const k = localStorage.key(i);
                    if (k && k.startsWith("thulirva_addresses_")) localStorage.removeItem(k);
                }
            } catch (_) {}
            window.location.href = "/kc/index.html";
        };
    }

    window.KCUI = {
        KCHeader: renderKCHeader,
        KCFooter: renderKCFooter,
        KCSearch: renderKCSearch,
        KCProductCategories: renderKCProductCategories,
        KCProductListing: renderKCProductListing,
        KCEmptyState: renderKCEmptyState,
        KCCart: renderKCCart,
        KCProductDetails: renderKCProductDetails,
        KCCheckout: renderKCCheckout,
        KCOrdersDashboard: renderKCOrdersDashboard,
        KCOrderHistory: renderKCOrdersDashboard,
        KCAccountDashboard: renderKCAccountDashboard
    };

    if (!window._thulirvaLocInit && !document.querySelector('script[src*="location-serviceability.js"]')) {
        const locScript = document.createElement("script");
        locScript.src = "/js/location-serviceability.js?v=20261231c";
        locScript.async = true;
        document.head.appendChild(locScript);
    }
    if (!window._thFestiveEngineV3Init && !document.querySelector('script[src*="festive-engine.js"]')) {
        const festScript = document.createElement("script");
        festScript.src = "/js/festive-engine.js?v=20261231g";
        festScript.async = true;
        document.head.appendChild(festScript);
    }
    // Sync dynamic KC logo & tagline from centralized backend config (zero APK/code rebuild needed!)
    fetch(`/api/config/branding?_t=${Date.now()}`, { cache: "no-store" })
        .then(r => r.json())
        .then(data => {
            const kc = data && data.kc;
            if (!kc) return;
            if (kc.tagline) {
                document.querySelectorAll(".kc-brand-tag, .kc-mob-sub").forEach(el => { el.textContent = kc.tagline; });
            }
            const deskLogo = kc.desktop_logo_url;
            const mobLogo = kc.mobile_logo_url || deskLogo;
            if (deskLogo) {
                document.querySelectorAll(".kc-brand-logo").forEach(img => { img.src = deskLogo; });
            }
            if (mobLogo) {
                document.querySelectorAll(".kc-mob-logo").forEach(img => { img.src = mobLogo; });
            }
        }).catch(() => {});
})();

