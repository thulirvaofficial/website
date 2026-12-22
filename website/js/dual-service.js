/* =========================================================
   THULIRVA — DUAL-SERVICE ECOSYSTEM & iOS PWA CONTROLLER
   Services: 'daily_essentials' | 'meat_seafood'
========================================================= */
(function () {
    const VALID_SERVICES = ["daily_essentials", "meat_seafood"];
    const SERVICE_STORAGE_KEY = "thulirva_active_service";

    // Migrate legacy single cart into daily_essentials cart once
    try {
        const legacy = localStorage.getItem("thulirva_cart");
        if (legacy && !localStorage.getItem("thulirva_cart_daily_essentials")) {
            localStorage.setItem("thulirva_cart_daily_essentials", legacy);
        }
    } catch (_) {}

    // Allow ?service=meat_seafood or ?service=daily_essentials URL param
    try {
        const params = new URLSearchParams(window.location.search);
        const urlSvc = (params.get("service") || "").toLowerCase().trim();
        if (VALID_SERVICES.includes(urlSvc)) {
            localStorage.setItem(SERVICE_STORAGE_KEY, urlSvc);
        }
    } catch (_) {}

    window.getActiveService = function () {
        const val = (localStorage.getItem(SERVICE_STORAGE_KEY) || "daily_essentials").toLowerCase().trim();
        return VALID_SERVICES.includes(val) ? val : "daily_essentials";
    };

    window.getCartKeyForService = function (svc) {
        const target = VALID_SERVICES.includes(svc) ? svc : window.getActiveService();
        return `thulirva_cart_${target}`;
    };

    window.getServiceCart = function (svc) {
        try {
            return JSON.parse(localStorage.getItem(window.getCartKeyForService(svc)) || "[]");
        } catch (_) {
            return [];
        }
    };

    window.saveServiceCart = function (cart, svc) {
        const key = window.getCartKeyForService(svc);
        localStorage.setItem(key, JSON.stringify(cart || []));
        if ((svc || window.getActiveService()) === "daily_essentials") {
            localStorage.setItem("thulirva_cart", JSON.stringify(cart || []));
        }
        if (typeof window.updateCartCount === "function") window.updateCartCount();
        updateSwitcherBadges();
    };

    window.setActiveService = function (svc) {
        if (!VALID_SERVICES.includes(svc)) return;
        localStorage.setItem(SERVICE_STORAGE_KEY, svc);
        applyServiceBranding(svc);
        updateSwitcherUI(svc);
        if (typeof window.updateCartCount === "function") window.updateCartCount();
        window.dispatchEvent(new CustomEvent("thulirva:serviceChanged", { detail: { service: svc } }));
    };

    function getRootPrefix() {
        return window.location.pathname.replace(/\\/g, "/").includes("/pages/") ? "../" : "";
    }

    function applyServiceBranding(svc) {
        const rootPrefix = getRootPrefix();
        const isMeat = svc === "meat_seafood";
        const logoSrc = isMeat
            ? `${rootPrefix}assets/images/meat_seafood_logo.png?v=20261222`
            : `${rootPrefix}assets/images/thulirva-favicon-512.png?v=20261221`;

        document.querySelectorAll(".brand-logo-img, .mobile-nav-drawer-logo").forEach(img => {
            img.src = logoSrc;
        });

        document.querySelectorAll(".brand-tagline, .mobile-nav-drawer-subtitle").forEach(el => {
            el.textContent = isMeat ? "KC MEAT & SEAFOOD" : "ROOTED IN NATURE";
        });

        document.body.setAttribute("data-service", svc);
        updateKcBottomCartBar();
    }

    function updateSwitcherBadges() {
        const deCart = window.getServiceCart("daily_essentials");
        const msCart = window.getServiceCart("meat_seafood");
        const deCount = deCart.reduce((s, i) => s + Number(i.quantity || 1), 0);
        const msCount = msCart.reduce((s, i) => s + Number(i.quantity || 1), 0);
        const deBadge = document.getElementById("svcCartBadgeDaily");
        const msBadge = document.getElementById("svcCartBadgeMeat");
        if (deBadge) {
            deBadge.textContent = deCount;
            deBadge.style.display = deCount > 0 ? "inline-flex" : "none";
        }
        if (msBadge) {
            msBadge.textContent = msCount;
            msBadge.style.display = msCount > 0 ? "inline-flex" : "none";
        }
        const deskBadge = document.getElementById("kcDeskCartCount");
        const mobBadge = document.getElementById("kcMobCartCount");
        if (deskBadge) deskBadge.textContent = msCount;
        if (mobBadge) {
            mobBadge.textContent = msCount;
            mobBadge.style.display = msCount > 0 ? "inline-flex" : "none";
        }
        updateKcBottomCartBar();
    }

    function updateKcBottomCartBar() {
        const bar = document.getElementById("kcBottomCartBar");
        if (!bar) return;
        const isMeat = window.getActiveService() === "meat_seafood";
        const msCart = window.getServiceCart("meat_seafood");
        const count = msCart.reduce((s, i) => s + Number(i.quantity || 1), 0);
        const total = msCart.reduce((s, i) => s + (Number(i.price || 0) * Number(i.quantity || 1)), 0);

        if (isMeat && count > 0) {
            document.body.classList.add("kc-has-cart");
            const cEl = document.getElementById("kcBottomCartCount");
            const tEl = document.getElementById("kcBottomCartTotal");
            if (cEl) cEl.textContent = `${count} item${count !== 1 ? "s" : ""} added`;
            if (tEl) tEl.textContent = `₹${Math.round(total)}`;
        } else {
            document.body.classList.remove("kc-has-cart");
        }
    }

    function updateSwitcherUI(svc) {
        document.querySelectorAll(".thulirva-svc-pill").forEach(btn => {
            const active = btn.dataset.service === svc;
            btn.classList.toggle("active", active);
            btn.setAttribute("aria-pressed", active ? "true" : "false");
        });
    }

    function injectServiceSwitcher() {
        if (document.getElementById("thulirvaServiceSwitcher")) return;
        const header = document.querySelector(".site-header");
        if (!header) return;

        const rootPrefix = getRootPrefix();
        const svc = window.getActiveService();

        const bar = document.createElement("div");
        bar.id = "thulirvaServiceSwitcher";
        bar.className = "thulirva-service-switcher-bar";
        bar.innerHTML = `
            <div class="container thulirva-svc-inner">
                <button type="button" class="thulirva-svc-pill ${svc === "daily_essentials" ? "active" : ""}" data-service="daily_essentials" onclick="window.setActiveService('daily_essentials')">
                    <img src="${rootPrefix}assets/images/thulirva-favicon-512.png?v=20261221" alt="Daily Essentials" class="svc-pill-logo">
                    <div class="svc-pill-text">
                        <span class="svc-pill-title">Daily Essentials</span>
                        <span class="svc-pill-sub">Milk, Eggs &amp; Groceries</span>
                    </div>
                    <span class="svc-cart-badge" id="svcCartBadgeDaily" style="display:none;">0</span>
                </button>
                <button type="button" class="thulirva-svc-pill ${svc === "meat_seafood" ? "active" : ""}" data-service="meat_seafood" onclick="window.setActiveService('meat_seafood')">
                    <img src="${rootPrefix}assets/images/meat_seafood_logo.png?v=20261222" alt="Meat &amp; Seafood" class="svc-pill-logo">
                    <div class="svc-pill-text">
                        <span class="svc-pill-title">Meat &amp; Seafood</span>
                        <span class="svc-pill-sub">Fresh Cuts &bull; Pre-Order</span>
                    </div>
                    <span class="svc-cart-badge" id="svcCartBadgeMeat" style="display:none;">0</span>
                </button>
            </div>
        `;

        header.insertAdjacentElement("afterend", bar);
        injectKcNavigation(bar);
        updateSwitcherBadges();
        applyServiceBranding(svc);
    }

    const KC_TABS = [
        { key: "all", label: "All" },
        { key: "Meat", label: "Meat" },
        { key: "Seafood", label: "Seafood" },
        { key: "Chicken", label: "Chicken" },
        { key: "Mutton", label: "Mutton" },
        { key: "Fish", label: "Fish" },
        { key: "Prawns", label: "Prawns" },
        { key: "Crab", label: "Crab" },
        { key: "Eggs", label: "Eggs" }
    ];

    let kcSearchCatalogCache = null;

    async function getKcSearchCatalog() {
        if (Array.isArray(window.shopAllProducts) && window.shopAllProducts.length > 0) {
            return window.shopAllProducts;
        }
        if (Array.isArray(kcSearchCatalogCache)) return kcSearchCatalogCache;
        try {
            const res = await fetch("/api/products?service_type=meat_seafood");
            const data = await res.json();
            kcSearchCatalogCache = Array.isArray(data.products) ? data.products : [];
        } catch (_) {
            kcSearchCatalogCache = [];
        }
        return kcSearchCatalogCache;
    }

    window.kcSelectCategory = function (catKey) {
        document.querySelectorAll(".kc-mob-tab, .kc-desk-link[data-kc-cat]").forEach(el => {
            el.classList.toggle("active", (el.dataset.kcCat || "").toLowerCase() === String(catKey).toLowerCase());
        });

        const rootPrefix = getRootPrefix();
        if (typeof window.filterShop === "function" && window.location.pathname.includes("shop.html")) {
            if (window.getActiveService() !== "meat_seafood") {
                window.setActiveService("meat_seafood");
            }
            window.filterShop(catKey);
            const grid = document.getElementById("shopGrid");
            if (grid) grid.scrollIntoView({ behavior: "smooth", block: "start" });
        } else {
            const q = catKey && catKey !== "all" ? `&category=${encodeURIComponent(catKey)}` : "";
            window.location.href = `${rootPrefix}pages/shop.html?service=meat_seafood${q}`;
        }
    };

    window.kcPromptLocation = function () {
        const current = localStorage.getItem("thulirva_delivery_area") || "Chennai & Kanchipuram";
        const next = window.prompt("Enter your delivery area or pincode:", current);
        if (next && next.trim()) {
            localStorage.setItem("thulirva_delivery_area", next.trim());
            const el = document.getElementById("kcMobLocationText");
            if (el) el.textContent = next.trim();
        }
    };

    function injectKcNavigation(afterEl) {
        if (document.getElementById("kcDesktopNav")) return;
        const rootPrefix = getRootPrefix();
        const savedLoc = localStorage.getItem("thulirva_delivery_area") || "Chennai & Kanchipuram";

        // 1. Desktop Dedicated KC Navigation Bar
        const deskNav = document.createElement("nav");
        deskNav.id = "kcDesktopNav";
        deskNav.className = "kc-desktop-nav";
        deskNav.setAttribute("aria-label", "KC Meat & Seafood Navigation");
        deskNav.innerHTML = `
            <div class="container kc-desktop-nav-inner">
                <a href="${rootPrefix}index.html?service=meat_seafood" class="kc-desk-brand">
                    <img src="${rootPrefix}assets/images/meat_seafood_logo.png?v=20261222" alt="KC Meat &amp; Seafood">
                    <span class="kc-desk-brand-name">KC Meat &amp; Seafood</span>
                </a>
                <div class="kc-desk-links">
                    <a href="${rootPrefix}index.html?service=meat_seafood" class="kc-desk-link">Home</a>
                    <button type="button" class="kc-desk-link active" data-kc-cat="all" onclick="window.kcSelectCategory('all')">All Products</button>
                    <button type="button" class="kc-desk-link" data-kc-cat="Meat" onclick="window.kcSelectCategory('Meat')">Meat</button>
                    <button type="button" class="kc-desk-link" data-kc-cat="Seafood" onclick="window.kcSelectCategory('Seafood')">Seafood</button>
                    <button type="button" class="kc-desk-link" data-kc-cat="Eggs" onclick="window.kcSelectCategory('Eggs')">Eggs</button>
                    <a href="${rootPrefix}pages/checkout.html?service=meat_seafood" class="kc-desk-link">Pre-Order</a>
                    <button type="button" class="kc-desk-link" onclick="const s=document.getElementById('shopSearchInput')||document.getElementById('kcMobSearchInput'); if(s){s.focus(); s.scrollIntoView({behavior:'smooth',block:'center'});}else{window.kcSelectCategory('all');}">Search</button>
                </div>
                <div class="kc-desk-actions">
                    <a href="${rootPrefix}pages/account.html" class="kc-desk-link">Account</a>
                    <a href="${rootPrefix}pages/cart.html?service=meat_seafood" class="kc-desk-cart-btn">
                        <span>Cart</span>
                        <span class="kc-desk-cart-count" id="kcDeskCartCount">0</span>
                    </a>
                </div>
            </div>
        `;

        // 2. Mobile Swiggy-Inspired Sticky Header + Horizontal Tabs + Search
        const mobShell = document.createElement("div");
        mobShell.id = "kcMobileNavShell";
        mobShell.className = "kc-mobile-nav-shell";
        mobShell.innerHTML = `
            <div class="kc-mob-top">
                <div class="kc-mob-left">
                    <img src="${rootPrefix}assets/images/meat_seafood_logo.png?v=20261222" alt="KC Meat &amp; Seafood" class="kc-mob-logo">
                    <div class="kc-mob-loc-wrap">
                        <div class="kc-mob-brand-row">KC Meat &amp; Seafood</div>
                        <button type="button" class="kc-mob-loc-btn" onclick="window.kcPromptLocation()" title="Change delivery location">
                            <span>📍</span>
                            <span id="kcMobLocationText">${savedLoc}</span>
                            <span>▾</span>
                        </button>
                    </div>
                </div>
                <div class="kc-mob-right">
                    <a href="${rootPrefix}pages/account.html" class="kc-mob-icon-btn" title="Account" aria-label="Account">👤</a>
                    <a href="${rootPrefix}pages/cart.html?service=meat_seafood" class="kc-mob-icon-btn" title="Cart" aria-label="Shopping Cart">
                        🛒
                        <span class="kc-mob-badge" id="kcMobCartCount" style="display:none;">0</span>
                    </a>
                </div>
            </div>
            <div class="kc-mob-tabs-bar" role="tablist" aria-label="KC Categories">
                ${KC_TABS.map((t, i) => `
                    <button type="button" role="tab" class="kc-mob-tab ${i === 0 ? "active" : ""}" data-kc-cat="${t.key}" onclick="window.kcSelectCategory('${t.key}')">${t.label}</button>
                `).join("")}
            </div>
            <div class="kc-mob-search-wrap">
                <div class="kc-mob-search-box">
                    <span class="kc-mob-search-icon">🔍</span>
                    <input type="search" id="kcMobSearchInput" class="kc-mob-search-input" placeholder="Search meat, seafood and more..." autocomplete="off">
                    <button type="button" id="kcMobSearchClear" class="kc-mob-search-clear" aria-label="Clear search">&times;</button>
                </div>
                <div id="kcSearchSuggestions" class="kc-search-suggestions"></div>
            </div>
        `;

        afterEl.insertAdjacentElement("afterend", mobShell);
        afterEl.insertAdjacentElement("afterend", deskNav);

        // 3. Mobile Fixed Bottom Cart Bar
        if (!document.getElementById("kcBottomCartBar")) {
            const bottomBar = document.createElement("a");
            bottomBar.id = "kcBottomCartBar";
            bottomBar.className = "kc-bottom-cart-bar";
            bottomBar.href = `${rootPrefix}pages/cart.html?service=meat_seafood`;
            bottomBar.innerHTML = `
                <div class="kc-bottom-cart-left">
                    <span class="kc-bottom-cart-count" id="kcBottomCartCount">0 items</span>
                    <span class="kc-bottom-cart-total" id="kcBottomCartTotal">₹0</span>
                </div>
                <span class="kc-bottom-cart-cta">View Cart →</span>
            `;
            document.body.appendChild(bottomBar);
        }

        // Wire search input + clear + suggestions
        const searchInput = document.getElementById("kcMobSearchInput");
        const clearBtn = document.getElementById("kcMobSearchClear");
        const suggBox = document.getElementById("kcSearchSuggestions");

        if (searchInput) {
            searchInput.addEventListener("input", async () => {
                const q = searchInput.value.trim();
                if (clearBtn) clearBtn.style.display = q ? "inline-flex" : "none";

                if (typeof window.handleShopSearch === "function" && window.location.pathname.includes("shop.html")) {
                    const desktopInput = document.getElementById("shopSearchInput");
                    if (desktopInput) desktopInput.value = q;
                    window.handleShopSearch(q);
                }

                if (!q || q.length < 2) {
                    if (suggBox) suggBox.style.display = "none";
                    return;
                }

                const items = await getKcSearchCatalog();
                const matches = items.filter(p =>
                    (p.name || "").toLowerCase().includes(q.toLowerCase()) ||
                    (p.category || "").toLowerCase().includes(q.toLowerCase())
                ).slice(0, 6);

                if (!suggBox) return;
                if (!matches.length) {
                    suggBox.innerHTML = `<div class="kc-search-suggestion-item" style="color:#6B7575;">No matching cuts found</div>`;
                } else {
                    suggBox.innerHTML = matches.map(m => `
                        <div class="kc-search-suggestion-item" onclick="window.location.href='${rootPrefix}pages/product.html?id=${m.id}'">
                            <span>${m.name}</span>
                            <span style="color:#123F46;font-weight:700;">₹${m.price}</span>
                        </div>
                    `).join("");
                }
                suggBox.style.display = "block";
            });

            searchInput.addEventListener("keydown", (e) => {
                if (e.key === "Enter" && !window.location.pathname.includes("shop.html")) {
                    window.location.href = `${rootPrefix}pages/shop.html?service=meat_seafood`;
                }
            });

            if (clearBtn) {
                clearBtn.addEventListener("click", () => {
                    searchInput.value = "";
                    clearBtn.style.display = "none";
                    if (suggBox) suggBox.style.display = "none";
                    if (typeof window.handleShopSearch === "function") window.handleShopSearch("");
                });
            }

            document.addEventListener("click", (e) => {
                if (suggBox && !mobShell.contains(e.target)) {
                    suggBox.style.display = "none";
                }
            });
        }
    }

    function injectSwitcherStyles() {
        const rootPrefix = getRootPrefix();
        if (!document.getElementById("kcMeatCssLink")) {
            const link = document.createElement("link");
            link.id = "kcMeatCssLink";
            link.rel = "stylesheet";
            link.href = `${rootPrefix}css/kc-meat.css?v=20261222`;
            document.head.appendChild(link);
        }
        if (document.getElementById("thulirvaDualServiceStyles")) return;
        const style = document.createElement("style");
        style.id = "thulirvaDualServiceStyles";
        style.textContent = `
            .thulirva-service-switcher-bar {
                background: #FAF8EF;
                border-bottom: 1px solid #EADBBE;
                padding: 10px 0;
                position: relative;
                z-index: 90;
            }
            .thulirva-svc-inner {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 10px;
                max-width: 780px;
                margin: 0 auto;
            }
            .thulirva-svc-pill {
                display: flex;
                align-items: center;
                gap: 10px;
                padding: 8px 14px;
                border-radius: 14px;
                border: 1.5px solid #D9CBA8;
                background: #FFFFFF;
                cursor: pointer;
                text-align: left;
                transition: all 0.2s ease;
                position: relative;
                min-width: 0;
            }
            .thulirva-svc-pill:hover {
                border-color: #173F2D;
                transform: translateY(-1px);
            }
            .thulirva-svc-pill.active {
                background: linear-gradient(135deg, #173F2D 0%, #23573E 100%);
                border-color: #C2A649;
                box-shadow: 0 6px 16px rgba(23, 63, 45, 0.18);
            }
            .svc-pill-logo {
                width: 38px;
                height: 38px;
                border-radius: 50%;
                object-fit: cover;
                flex-shrink: 0;
                border: 1.5px solid #C2A649;
                background: #FAF8EF;
            }
            .svc-pill-text {
                display: flex;
                flex-direction: column;
                min-width: 0;
                flex: 1;
            }
            .svc-pill-title {
                font-size: 13.5px;
                font-weight: 700;
                color: #173F2D;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }
            .thulirva-svc-pill.active .svc-pill-title {
                color: #FFFFFF;
            }
            .svc-pill-sub {
                font-size: 11px;
                color: #64748B;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }
            .thulirva-svc-pill.active .svc-pill-sub {
                color: #EADBBE;
            }
            .svc-cart-badge {
                min-width: 20px;
                height: 20px;
                padding: 0 6px;
                border-radius: 999px;
                background: #D97706;
                color: #FFFFFF;
                font-size: 11px;
                font-weight: 700;
                align-items: center;
                justify-content: center;
                flex-shrink: 0;
            }
            @media (max-width: 540px) {
                .thulirva-svc-inner { gap: 8px; }
                .thulirva-svc-pill { padding: 7px 10px; gap: 8px; }
                .svc-pill-logo { width: 32px; height: 32px; }
                .svc-pill-title { font-size: 12.5px; }
                .svc-pill-sub { font-size: 10px; }
            }
            /* iOS Safe Area & PWA Install Prompt */
            body { padding-bottom: env(safe-area-inset-bottom, 0px); }
            .ios-pwa-banner {
                position: fixed;
                left: 12px;
                right: 12px;
                bottom: calc(12px + env(safe-area-inset-bottom, 0px));
                background: #173F2D;
                color: #FAF8EF;
                border: 1.5px solid #C2A649;
                border-radius: 16px;
                padding: 12px 14px;
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 10px;
                z-index: 9998;
                box-shadow: 0 12px 30px rgba(0,0,0,0.28);
                font-size: 12.5px;
            }
        `;
        document.head.appendChild(style);
    }

    // Service Worker & Web Push (iOS 16.4+ PWA & browsers)
    function urlBase64ToUint8Array(base64String) {
        const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
        const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
        const rawData = window.atob(base64);
        const outputArray = new Uint8Array(rawData.length);
        for (let i = 0; i < rawData.length; ++i) outputArray[i] = rawData.charCodeAt(i);
        return outputArray;
    }

    window.enableThulirvaWebPush = async function () {
        if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
            if (typeof showToast === "function") showToast("Push notifications require Safari 16.4+ Add to Home Screen on iOS or a modern browser.", "error");
            return false;
        }
        const permission = await Notification.requestPermission();
        if (permission !== "granted") {
            if (typeof showToast === "function") showToast("Notification permission was not granted.", "error");
            return false;
        }
        const reg = await navigator.serviceWorker.ready;
        const keyRes = await fetch("/api/push/vapid-public-key");
        const keyData = await keyRes.json();
        const sub = await reg.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: urlBase64ToUint8Array(keyData.publicKey)
        });
        const token = localStorage.getItem("thulirva_token") || localStorage.getItem("token");
        const headers = { "Content-Type": "application/json" };
        if (token) headers["Authorization"] = `Bearer ${token}`;
        await fetch("/api/push/subscribe", {
            method: "POST",
            headers,
            body: JSON.stringify({ subscription: sub, platform: /iphone|ipad|ipod/i.test(navigator.userAgent) ? "ios_pwa" : "web" })
        });
        if (typeof showToast === "function") showToast("Real-time order notifications enabled!");
        return true;
    };

    function registerServiceWorkerAndIosPrompt() {
        if ("serviceWorker" in navigator) {
            navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {});
        }
        const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
        const isStandalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
        if (isIos && !isStandalone && !localStorage.getItem("thulirva_ios_pwa_dismissed")) {
            const banner = document.createElement("div");
            banner.className = "ios-pwa-banner";
            banner.innerHTML = `
                <div>
                    <strong style="color:#E6B943;">Install THULIRVA on iPhone</strong><br>
                    Tap <strong>Share</strong> ⎋ then <strong>Add to Home Screen</strong> for instant app access &amp; notifications.
                </div>
                <button type="button" style="background:#C2A649;color:#173F2D;border:none;border-radius:8px;padding:6px 10px;font-weight:700;cursor:pointer;" onclick="localStorage.setItem('thulirva_ios_pwa_dismissed','1');this.parentElement.remove();">Got it</button>
            `;
            document.body.appendChild(banner);
        }
    }

    document.addEventListener("DOMContentLoaded", () => {
        injectSwitcherStyles();
        injectServiceSwitcher();
        registerServiceWorkerAndIosPrompt();
    });
})();

