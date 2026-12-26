/* ==========================================================================
   THULIRVA — SERVICE SWITCHER (THULIRVA <-> KARI & CATCH),
   DESKTOP HEADER POLISH, LUCIDE MOBILE BOTTOM NAV & iOS PWA
   ========================================================================== */
(function () {
    const DAILY_SERVICE = "daily_essentials";
    const MEAT_SERVICE = "meat_seafood";

    // Crisp Lucide-style SVG icons (zero emojis for functional navigation!)
    const ICONS = {
        home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>`,
        layoutGrid: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/></svg>`,
        search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`,
        package: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>`,
        repeat: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg>`,
        user: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`
    };

    // Redirect legacy ?service=meat_seafood URLs straight to isolated Kari & Catch storefront
    try {
        const params = new URLSearchParams(window.location.search);
        const urlSvc = (params.get("service") || "").toLowerCase().trim();
        if (urlSvc === MEAT_SERVICE) {
            const p = window.location.pathname.replace(/\\/g, "/").toLowerCase();
            params.delete("service");
            const qs = params.toString() ? `?${params.toString()}` : "";
            let target = "/kc/index.html";
            if (p.endsWith("/shop.html")) target = "/kc/shop.html";
            else if (p.endsWith("/product.html")) target = "/kc/product.html";
            else if (p.endsWith("/cart.html")) target = "/kc/cart.html";
            else if (p.endsWith("/checkout.html")) target = "/kc/checkout.html";
            else if (p.endsWith("/orders.html")) target = "/kc/orders.html";
            else if (p.endsWith("/account.html")) target = "/kc/account.html";
            else if (p.endsWith("/about.html")) target = "/kc/about.html";
            else if (p.endsWith("/contact.html")) target = "/kc/contact.html";
            window.location.replace(target + qs);
            return;
        }
    } catch (_) {}

    try {
        const legacy = localStorage.getItem("thulirva_cart");
        if (legacy && !localStorage.getItem("thulirva_cart_daily_essentials")) {
            localStorage.setItem("thulirva_cart_daily_essentials", legacy);
        }
    } catch (_) {}

    window.getActiveService = function () { return DAILY_SERVICE; };
    window.getCartKeyForService = function (svc) {
        return svc === MEAT_SERVICE ? "thulirva_cart_meat_seafood" : "thulirva_cart_daily_essentials";
    };
    window.getServiceCart = function (svc) {
        try {
            const raw = JSON.parse(localStorage.getItem(window.getCartKeyForService(svc)) || "[]");
            if (!Array.isArray(raw)) return [];
            const target = svc === MEAT_SERVICE ? MEAT_SERVICE : DAILY_SERVICE;
            return raw.filter(i => !i.service_type || i.service_type === target);
        } catch (_) {
            return [];
        }
    };
    window.saveServiceCart = function (cart, svc) {
        const target = svc === MEAT_SERVICE ? MEAT_SERVICE : DAILY_SERVICE;
        const clean = (Array.isArray(cart) ? cart : []).map(i => ({ ...i, service_type: target }));
        localStorage.setItem(window.getCartKeyForService(target), JSON.stringify(clean));
        if (target === DAILY_SERVICE) {
            localStorage.setItem("thulirva_cart", JSON.stringify(clean));
        }
        if (typeof window.updateCartCount === "function") window.updateCartCount();
        updateSwitcherBadges();
    };
    window.setActiveService = function (svc) {
        if (svc === MEAT_SERVICE) window.location.href = "/kc/index.html";
    };

    function getRootPrefix() {
        return window.location.pathname.replace(/\\/g, "/").includes("/pages/") ? "../" : "";
    }

    function updateSwitcherBadges() {
        const kcCount = window.getServiceCart(MEAT_SERVICE).reduce((s, i) => s + Number(i.quantity || 1), 0);
        document.querySelectorAll(".js-kc-cart-badge").forEach(el => {
            el.textContent = kcCount;
            el.style.display = kcCount > 0 ? "inline-flex" : "none";
        });
    }

    function injectStyles() {
        if (document.getElementById("thulirvaKcUiStyles")) return;
        const style = document.createElement("style");
        style.id = "thulirvaKcUiStyles";
        style.textContent = `
            /* Row 2: Dual-Service Switcher Bar (Identical 50/50 cards across Thulirva & KC) */
            .th-top-svc-bar {
                background: #EEF2E9;
                border-bottom: 1px solid #D5E0CF;
                padding: 6px 12px;
                position: relative;
                z-index: 105;
            }
            .th-top-svc-inner {
                max-width: 560px;
                margin: 0 auto;
                display: grid;
                grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
                gap: 8px;
            }
            .th-loc-bar-row {
                background: #F6F8F3;
                border-bottom: 1px solid #DCE5D6;
                padding: 6px 12px;
                display: flex;
                align-items: center;
                justify-content: center;
                position: relative;
                z-index: 104;
            }
            .th-sw-card {
                display: inline-flex;
                align-items: center;
                gap: 10px;
                padding: 6px 14px;
                border-radius: 12px;
                text-decoration: none;
                background: #FFFFFF;
                border: 1.5px solid #D0DAC9;
                color: #1E2A18;
                min-width: 0;
                width: 100%;
                box-sizing: border-box;
                font-family: "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif;
                transition: all 0.18s ease;
                line-height: 1.18;
            }
            .th-sw-card:hover {
                border-color: #174B36;
                box-shadow: 0 3px 10px rgba(23, 75, 54, 0.10);
            }
            .th-sw-card img {
                width: 28px;
                height: 28px;
                border-radius: 50%;
                object-fit: contain;
                padding: 2px;
                background: #FFFDF7;
                border: 1.5px solid #D6B45C;
                flex-shrink: 0;
            }
            .th-sw-text {
                display: flex;
                flex-direction: column;
                min-width: 0;
            }
            .th-sw-text strong {
                font-size: 13.5px;
                font-weight: 700;
                white-space: nowrap;
            }
            .th-sw-text small {
                font-size: 11px;
                font-weight: 500;
                color: #546458;
                white-space: nowrap;
            }
            .th-sw-card.active {
                background: #174B36;
                border-color: #D6B45C;
                color: #FFFFFF;
                box-shadow: 0 4px 12px rgba(23, 75, 54, 0.22);
            }
            .th-sw-card.active small {
                color: #E8DFB9;
            }
            .th-sw-badge {
                margin-left: auto;
                min-width: 19px;
                height: 19px;
                padding: 0 6px;
                border-radius: 999px;
                background: #171717;
                color: #D4A63D;
                font-size: 11px;
                font-weight: 700;
                align-items: center;
                justify-content: center;
                flex-shrink: 0;
            }

            /* Clean Spacious Desktop Header (1024px - 1920px+) */
            @media (min-width: 901px) {
                .site-header .header-container {
                    display: flex !important;
                    align-items: center !important;
                    justify-content: space-between !important;
                    gap: 20px !important;
                    min-height: 70px !important;
                }
                .site-header .main-navigation {
                    display: flex !important;
                    align-items: center !important;
                    justify-content: center !important;
                    gap: 20px !important;
                    flex-wrap: nowrap !important;
                    flex: 1 !important;
                }
                .site-header .main-navigation .nav-link {
                    font-family: "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif !important;
                    font-size: 14.5px !important;
                    font-weight: 600 !important;
                    white-space: nowrap !important;
                    padding: 6px 4px !important;
                    letter-spacing: -0.01em !important;
                }
                .site-header .header-actions {
                    display: flex !important;
                    align-items: center !important;
                    gap: 8px !important;
                    flex-shrink: 0 !important;
                }
                .site-header .mobile-get-app-btn,
                .site-header .mobile-menu-button {
                    display: none !important;
                }
                .sw-mob-bottom-nav { display: none !important; }
            }

            @media (min-width: 1024px) and (max-width: 1220px) {
                .site-header .header-container { gap: 12px !important; padding-left: 16px !important; padding-right: 16px !important; }
                .site-header .brand-name { font-size: 18px !important; }
                .site-header .brand-tagline { font-size: 8px !important; }
                .site-header .main-navigation { gap: 12px !important; }
                .site-header .main-navigation .nav-link { font-size: 13px !important; padding: 5px 2px !important; }
                .site-header .header-actions { gap: 5px !important; }
                .site-header .header-icon,
                .site-header .cart-button { width: 34px !important; height: 34px !important; min-width: 34px !important; }
            }

            /* Mobile Top Switcher & Lucide Bottom Navigation */
            @media (max-width: 900px) {
                .th-top-svc-bar {
                    padding: 6px 10px;
                    background: #174B36;
                    border-bottom: 1px solid rgba(214, 180, 92, 0.3);
                }
                .th-top-svc-inner {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 6px;
                }
                .th-sw-card {
                    min-width: 0;
                    padding: 6px 8px;
                    gap: 7px;
                    background: rgba(255, 255, 255, 0.12);
                    border-color: rgba(255, 255, 255, 0.2);
                    color: #FFFFFF;
                }
                .th-sw-card img { width: 24px; height: 24px; }
                .th-sw-text strong { font-size: 12px; }
                .th-sw-text small { font-size: 10px; color: rgba(255,255,255,0.78); }
                .th-sw-card.active {
                    background: #F8F7EE;
                    color: #174B36;
                    border-color: #D6B45C;
                }
                .th-sw-card.active small { color: #3D5A4B; }

                body {
                    padding-bottom: calc(68px + env(safe-area-inset-bottom, 0px)) !important;
                }
                .mobile-floating-cart-btn {
                    bottom: calc(76px + env(safe-area-inset-bottom, 0px)) !important;
                    padding: 7px 12px !important;
                    font-size: 12px !important;
                }
                .sw-mob-bottom-nav {
                    display: grid;
                    grid-template-columns: repeat(5, 1fr);
                    position: fixed;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    z-index: 960;
                    background: #FFFFFF;
                    border-top: 1px solid #DDE5D8;
                    box-shadow: 0 -4px 16px rgba(23, 75, 54, 0.08);
                    padding: 6px 4px calc(6px + env(safe-area-inset-bottom, 0px));
                }
                .sw-bnav-item {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    gap: 3px;
                    text-decoration: none;
                    color: #5C6B62;
                    font-family: "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif;
                    font-size: 10.5px;
                    font-weight: 600;
                    padding: 2px 0;
                    background: none;
                    border: none;
                    cursor: pointer;
                    position: relative;
                }
                .sw-bnav-item svg {
                    width: 20px;
                    height: 20px;
                    flex-shrink: 0;
                }
                .sw-bnav-item.active {
                    color: #174B36;
                    font-weight: 700;
                }
                .sw-bnav-item.active::before {
                    content: "";
                    position: absolute;
                    top: -6px;
                    left: 25%;
                    right: 25%;
                    height: 3px;
                    border-radius: 0 0 3px 3px;
                    background: #174B36;
                }
            }
            .ios-pwa-banner {
                position: fixed;
                left: 12px;
                right: 12px;
                bottom: calc(74px + env(safe-area-inset-bottom, 0px));
                background: #174B36;
                color: #F8F7EE;
                border: 1.5px solid #D6B45C;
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

    function injectSwitcherAndBottomNav() {
        const header = document.querySelector(".site-header");
        const rootPrefix = getRootPrefix();

        if (header && !document.getElementById("thulirvaTopServiceBar")) {
            const curPath = window.location.pathname.replace(/\\/g, "/").toLowerCase();
            const kcTarget = curPath.endsWith("/orders.html")
                ? "/kc/orders.html"
                : curPath.endsWith("/account.html")
                    ? (window.location.hash === "#orders" ? "/kc/orders.html" : "/kc/account.html")
                    : "/kc/index.html";
            const bar = document.createElement("div");
            bar.id = "thulirvaTopServiceBar";
            bar.className = "th-top-svc-bar";
            bar.setAttribute("role", "navigation");
            bar.setAttribute("aria-label", "Switch Service");
            bar.innerHTML = `
                <div class="th-top-svc-inner">
                    <a href="/index.html" class="th-sw-card active" aria-current="true">
                        <img src="${rootPrefix}assets/images/thulirva-favicon-512.png?v=20261221" alt="Thulirva">
                        <span class="th-sw-text">
                            <strong>Thulirva</strong>
                            <small>Dairy &amp; Agro</small>
                        </span>
                    </a>
                    <a href="${kcTarget}" class="th-sw-card" id="thSwitchToKcLink">
                        <img src="${rootPrefix}assets/images/kari_and_catch_logo.png?v=20261223" alt="Kari &amp; Catch">
                        <span class="th-sw-text">
                            <strong>Kari &amp; Catch</strong>
                            <small>Meat &amp; Seafood</small>
                        </span>
                        <span class="th-sw-badge js-kc-cart-badge" style="display:none;">0</span>
                    </a>
                </div>
            `;
            header.insertAdjacentElement("beforebegin", bar);
            const locRow = document.createElement("div");
            locRow.className = "th-loc-bar-row";
            locRow.setAttribute("data-shared-loc-slot", "thulirva");
            bar.insertAdjacentElement("afterend", locRow);
        }

        if (!document.getElementById("thulirvaMobileBottomNav")) {
            const path = window.location.pathname.replace(/\\/g, "/").toLowerCase();
            const isHome = path === "/" || path.endsWith("/index.html");
            const isShop = path.endsWith("/shop.html");
            const isSubs = path.endsWith("/subscriptions.html");
            const isOrders = path.endsWith("/orders.html");
            const isAccount = path.endsWith("/account.html");
            const bnav = document.createElement("nav");
            bnav.id = "thulirvaMobileBottomNav";
            bnav.className = "sw-mob-bottom-nav";
            bnav.setAttribute("aria-label", "Mobile Navigation");
            bnav.innerHTML = `
                <a href="/index.html" class="sw-bnav-item ${isHome ? "active" : ""}">${ICONS.home}<span>Home</span></a>
                <a href="/pages/shop.html" class="sw-bnav-item ${isShop ? "active" : ""}">${ICONS.layoutGrid}<span>Categories</span></a>
                <a href="/pages/subscriptions.html" class="sw-bnav-item ${isSubs ? "active" : ""}">${ICONS.repeat}<span>Subscriptions</span></a>
                <a href="/pages/orders.html" id="thBnavOrders" class="sw-bnav-item ${isOrders ? "active" : ""}">${ICONS.package}<span>Orders</span></a>
                <a href="/pages/account.html" id="thBnavAccount" class="sw-bnav-item ${isAccount ? "active" : ""}">${ICONS.user}<span>Account</span></a>
            `;
            document.body.appendChild(bnav);
        }

        updateSwitcherBadges();
    }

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
                    <strong style="color:#D6B45C;">Install THULIRVA on iPhone</strong><br>
                    Tap <strong>Share</strong> then <strong>Add to Home Screen</strong> for instant app access &amp; notifications.
                </div>
                <button type="button" style="background:#D6B45C;color:#174B36;border:none;border-radius:8px;padding:6px 10px;font-weight:700;cursor:pointer;" onclick="localStorage.setItem('thulirva_ios_pwa_dismissed','1');this.parentElement.remove();">Got it</button>
            `;
            document.body.appendChild(banner);
        }
    }

    function init() {
        document.body.setAttribute("data-layout", "thulirva");
        document.body.setAttribute("data-service", DAILY_SERVICE);
        injectStyles();
        injectSwitcherAndBottomNav();
        registerServiceWorkerAndIosPrompt();
        if (!window._thulirvaLocInit && !document.querySelector('script[src*="location-serviceability.js"]')) {
            const locScript = document.createElement("script");
            locScript.src = "/js/location-serviceability.js?v=20261231c";
            locScript.async = true;
            document.head.appendChild(locScript);
        }
        if (!window._thulirvaFestivalInit && !document.querySelector('script[src*="festival-effects.js"]')) {
            const festScript = document.createElement("script");
            festScript.src = "/js/festival-effects.js?v=20261231d";
            festScript.async = true;
            document.head.appendChild(festScript);
        }
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
