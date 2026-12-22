/* ==========================================================================
   THULIRVA — SWIGGY/INSTAMART-STYLE SERVICE SWITCHER, MOBILE BOTTOM NAV & PWA
   Thulirva pages (/ & /pages/*) strictly remain Thulirva (daily_essentials).
   KC Meat & Seafood lives independently under /kc/* (KCLayout -> KCTheme).
   ========================================================================== */
(function () {
    const DAILY_SERVICE = "daily_essentials";
    const MEAT_SERVICE = "meat_seafood";

    // Redirect legacy ?service=meat_seafood URLs straight to isolated KC storefront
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
            else if (p.endsWith("/account.html")) target = "/kc/account.html";
            else if (p.endsWith("/about.html")) target = "/kc/about.html";
            else if (p.endsWith("/contact.html")) target = "/kc/contact.html";
            window.location.replace(target + qs);
            return;
        }
    } catch (_) {}

    // Migrate legacy single cart into daily_essentials cart once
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
        if (document.getElementById("thulirvaSwiggyUiStyles")) return;
        const style = document.createElement("style");
        style.id = "thulirvaSwiggyUiStyles";
        style.textContent = `
            /* Swiggy / Instamart-style Dual-Service Pill Switcher */
            .sw-switcher-wrap {
                display: inline-flex;
                align-items: center;
                background: rgba(255, 255, 255, 0.14);
                border: 1px solid rgba(214, 180, 92, 0.42);
                border-radius: 12px;
                padding: 3px;
                gap: 3px;
                flex-shrink: 0;
            }
            .sw-pill {
                display: inline-flex;
                align-items: center;
                gap: 6px;
                padding: 5px 10px;
                border-radius: 9px;
                text-decoration: none;
                font-family: "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif;
                font-size: 12px;
                font-weight: 700;
                line-height: 1.1;
                white-space: nowrap;
                transition: background 0.18s ease, color 0.18s ease, box-shadow 0.18s ease;
                color: rgba(255, 255, 255, 0.88);
            }
            .sw-pill img {
                width: 22px;
                height: 22px;
                border-radius: 50%;
                object-fit: cover;
                border: 1px solid #D6B45C;
                background: #FFFFFF;
                flex-shrink: 0;
            }
            .sw-pill-text { display: flex; flex-direction: column; }
            .sw-pill-sub { font-size: 9.5px; font-weight: 500; opacity: 0.82; }
            .sw-pill.active-thulirva {
                background: #FFFFFF;
                color: #174B36;
                box-shadow: 0 3px 10px rgba(0, 0, 0, 0.16);
            }
            .sw-pill.active-thulirva .sw-pill-sub { color: #3D5A4B; }
            .sw-badge {
                min-width: 17px;
                height: 17px;
                padding: 0 5px;
                border-radius: 999px;
                background: #D6A85F;
                color: #123F46;
                font-size: 10px;
                font-weight: 800;
                align-items: center;
                justify-content: center;
            }

            /* Mobile Top Switcher Bar (Prominent Swiggy / Instamart Toggle) */
            .sw-mob-bar { display: none; }
            .sw-mob-bottom-nav { display: none; }

            @media (max-width: 900px) {
                .site-header .sw-switcher-wrap { display: none !important; }
                .sw-mob-bar {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 6px;
                    padding: 6px 10px;
                    background: #174B36;
                    border-bottom: 1px solid rgba(214, 180, 92, 0.3);
                }
                .sw-mob-bar .sw-pill {
                    justify-content: center;
                    padding: 6px 8px;
                    background: rgba(255, 255, 255, 0.12);
                    border: 1px solid rgba(255, 255, 255, 0.18);
                }
                .sw-mob-bar .sw-pill.active-thulirva {
                    background: #F8F7EE;
                    color: #174B36;
                    border-color: #D6B45C;
                }

                /* Mobile Bottom Navigation (Home | Categories | Search | Orders | Account) */
                body {
                    padding-bottom: calc(68px + env(safe-area-inset-bottom, 0px)) !important;
                }
                .mobile-floating-cart-btn {
                    bottom: calc(74px + env(safe-area-inset-bottom, 0px)) !important;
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
                    gap: 2px;
                    text-decoration: none;
                    color: #5C6B62;
                    font-family: "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif;
                    font-size: 10.5px;
                    font-weight: 600;
                    padding: 2px 0;
                    background: none;
                    border: none;
                    cursor: pointer;
                }
                .sw-bnav-item.active {
                    color: #174B36;
                    font-weight: 700;
                }
                .sw-bnav-icon { font-size: 17px; line-height: 1.1; }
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

    function pillsHtml(rootPrefix) {
        return `
            <a href="/index.html" class="sw-pill active-thulirva" aria-current="true">
                <img src="${rootPrefix}assets/images/thulirva-favicon-512.png?v=20261221" alt="Thulirva">
                <div class="sw-pill-text">
                    <span>Thulirva</span>
                    <span class="sw-pill-sub">Dairy &amp; Agro</span>
                </div>
            </a>
            <a href="/kc/index.html" class="sw-pill">
                <img src="${rootPrefix}assets/images/meat_seafood_logo.png?v=20261222" alt="KC Meat &amp; Seafood">
                <div class="sw-pill-text">
                    <span>KC Meat</span>
                    <span class="sw-pill-sub">Meat &amp; Seafood</span>
                </div>
                <span class="sw-badge js-kc-cart-badge" style="display:none;">0</span>
            </a>
        `;
    }

    function injectSwitcherAndBottomNav() {
        const header = document.querySelector(".site-header");
        const headerContainer = document.querySelector(".site-header .header-container");
        const rootPrefix = getRootPrefix();

        if (headerContainer && !document.getElementById("thulirvaDesktopSwSwitcher")) {
            const desk = document.createElement("div");
            desk.id = "thulirvaDesktopSwSwitcher";
            desk.className = "sw-switcher-wrap";
            desk.setAttribute("role", "navigation");
            desk.setAttribute("aria-label", "Switch Service");
            desk.innerHTML = pillsHtml(rootPrefix);
            const brand = headerContainer.querySelector(".brand");
            if (brand) brand.insertAdjacentElement("afterend", desk);
            else headerContainer.prepend(desk);
        }

        if (header && !document.getElementById("thulirvaMobileSwSwitcher")) {
            const mobBar = document.createElement("div");
            mobBar.id = "thulirvaMobileSwSwitcher";
            mobBar.className = "sw-mob-bar";
            mobBar.setAttribute("role", "navigation");
            mobBar.setAttribute("aria-label", "Switch Service");
            mobBar.innerHTML = pillsHtml(rootPrefix);
            header.insertAdjacentElement("beforebegin", mobBar);
        }

        if (!document.getElementById("thulirvaMobileBottomNav")) {
            const path = window.location.pathname.replace(/\\/g, "/").toLowerCase();
            const isHome = path === "/" || path.endsWith("/index.html");
            const isShop = path.endsWith("/shop.html");
            const isAccount = path.endsWith("/account.html");
            const bnav = document.createElement("nav");
            bnav.id = "thulirvaMobileBottomNav";
            bnav.className = "sw-mob-bottom-nav";
            bnav.setAttribute("aria-label", "Mobile Navigation");
            bnav.innerHTML = `
                <a href="/index.html" class="sw-bnav-item ${isHome ? "active" : ""}"><span class="sw-bnav-icon">🏠</span><span>Home</span></a>
                <a href="/pages/shop.html" class="sw-bnav-item ${isShop ? "active" : ""}"><span class="sw-bnav-icon">🗂️</span><span>Categories</span></a>
                <button type="button" class="sw-bnav-item" id="thMobSearchFocus"><span class="sw-bnav-icon">🔍</span><span>Search</span></button>
                <a href="/pages/account.html#orders" class="sw-bnav-item ${isAccount ? "active" : ""}"><span class="sw-bnav-icon">📦</span><span>Orders</span></a>
                <a href="/pages/account.html" class="sw-bnav-item ${isAccount ? "active" : ""}"><span class="sw-bnav-icon">👤</span><span>Account</span></a>
            `;
            document.body.appendChild(bnav);
            const sb = document.getElementById("thMobSearchFocus");
            if (sb) {
                sb.addEventListener("click", () => {
                    const inp = document.getElementById("shopSearchInput");
                    if (inp) { inp.focus(); inp.scrollIntoView({ behavior: "smooth", block: "center" }); }
                    else window.location.href = "/pages/shop.html#search";
                });
            }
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
                    Tap <strong>Share</strong> ⎋ then <strong>Add to Home Screen</strong> for instant app access &amp; notifications.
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
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
