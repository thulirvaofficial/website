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

    let savedDailyNavHtml = null;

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

        // Swap main-navigation links cleanly without creating a second stacked navbar
        const mainNav = document.querySelector(".site-header .main-navigation");
        if (mainNav) {
            if (savedDailyNavHtml === null) savedDailyNavHtml = mainNav.innerHTML;
            if (isMeat) {
                mainNav.innerHTML = `
                    <a href="${rootPrefix}index.html?service=meat_seafood" class="nav-link">Home</a>
                    <a href="javascript:void(0)" class="nav-link kc-nav-cat active" data-kc-cat="all" onclick="window.kcSelectCategory('all')">All Products</a>
                    <a href="javascript:void(0)" class="nav-link kc-nav-cat" data-kc-cat="Meat" onclick="window.kcSelectCategory('Meat')">Meat</a>
                    <a href="javascript:void(0)" class="nav-link kc-nav-cat" data-kc-cat="Seafood" onclick="window.kcSelectCategory('Seafood')">Seafood</a>
                    <a href="javascript:void(0)" class="nav-link kc-nav-cat" data-kc-cat="Eggs" onclick="window.kcSelectCategory('Eggs')">Eggs</a>
                    <a href="${rootPrefix}pages/checkout.html?service=meat_seafood" class="nav-link">Pre-Order</a>
                `;
            } else {
                mainNav.innerHTML = savedDailyNavHtml;
            }
        }

        document.body.setAttribute("data-service", svc);
        updateSwitcherUI(svc);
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
        const rootPrefix = getRootPrefix();
        const isMeat = svc === "meat_seafood";
        const triggerImg = document.getElementById("svcTriggerLogo");
        const triggerLabel = document.getElementById("svcTriggerLabel");
        if (triggerImg) {
            triggerImg.src = isMeat
                ? `${rootPrefix}assets/images/meat_seafood_logo.png?v=20261222`
                : `${rootPrefix}assets/images/thulirva-favicon-512.png?v=20261221`;
        }
        if (triggerLabel) {
            triggerLabel.textContent = isMeat ? "KC Meat" : "Daily";
        }
        document.querySelectorAll(".thulirva-svc-option").forEach(btn => {
            const active = btn.dataset.service === svc;
            btn.classList.toggle("active", active);
            btn.setAttribute("aria-checked", active ? "true" : "false");
        });
    }

    function injectServiceSwitcher() {
        if (document.getElementById("thulirvaServiceDropdownWrap")) return;
        const header = document.querySelector(".site-header");
        const headerContainer = document.querySelector(".site-header .header-container");
        if (!header || !headerContainer) return;

        const rootPrefix = getRootPrefix();
        const svc = window.getActiveService();
        const isMeat = svc === "meat_seafood";

        const wrap = document.createElement("div");
        wrap.id = "thulirvaServiceDropdownWrap";
        wrap.className = "thulirva-svc-dropdown-wrap";
        wrap.innerHTML = `
            <button type="button" id="thulirvaServiceTrigger" class="thulirva-svc-trigger" aria-haspopup="menu" aria-expanded="false" title="Switch Shopping Service">
                <img id="svcTriggerLogo" src="${isMeat ? `${rootPrefix}assets/images/meat_seafood_logo.png?v=20261222` : `${rootPrefix}assets/images/thulirva-favicon-512.png?v=20261221`}" alt="Service" class="svc-trigger-logo">
                <span id="svcTriggerLabel" class="svc-trigger-label">${isMeat ? "KC Meat" : "Daily"}</span>
                <span class="svc-trigger-caret">▾</span>
            </button>
            <div id="thulirvaServiceMenu" class="thulirva-svc-menu" role="menu">
                <button type="button" role="menuitemradio" class="thulirva-svc-option ${!isMeat ? "active" : ""}" data-service="daily_essentials" aria-checked="${!isMeat}">
                    <img src="${rootPrefix}assets/images/thulirva-favicon-512.png?v=20261221" alt="Daily Essentials" class="svc-opt-logo">
                    <div class="svc-opt-text">
                        <span class="svc-opt-title">Daily Essentials</span>
                        <span class="svc-opt-sub">Milk, Eggs &amp; Groceries</span>
                    </div>
                    <span class="svc-cart-badge" id="svcCartBadgeDaily" style="display:none;">0</span>
                    <span class="svc-opt-check">✓</span>
                </button>
                <button type="button" role="menuitemradio" class="thulirva-svc-option ${isMeat ? "active" : ""}" data-service="meat_seafood" aria-checked="${isMeat}">
                    <img src="${rootPrefix}assets/images/meat_seafood_logo.png?v=20261222" alt="KC Meat &amp; Seafood" class="svc-opt-logo">
                    <div class="svc-opt-text">
                        <span class="svc-opt-title">KC Meat &amp; Seafood</span>
                        <span class="svc-opt-sub">Fresh Cuts &amp; Pre-Order</span>
                    </div>
                    <span class="svc-cart-badge" id="svcCartBadgeMeat" style="display:none;">0</span>
                    <span class="svc-opt-check">✓</span>
                </button>
            </div>
        `;

        const brandEl = headerContainer.querySelector(".brand");
        if (brandEl) brandEl.insertAdjacentElement("afterend", wrap);
        else headerContainer.prepend(wrap);

        const trigger = document.getElementById("thulirvaServiceTrigger");
        const menu = document.getElementById("thulirvaServiceMenu");
        const closeMenu = () => {
            wrap.classList.remove("open");
            if (trigger) trigger.setAttribute("aria-expanded", "false");
        };

        if (trigger && menu) {
            trigger.addEventListener("click", (e) => {
                e.stopPropagation();
                const willOpen = !wrap.classList.contains("open");
                wrap.classList.toggle("open", willOpen);
                trigger.setAttribute("aria-expanded", willOpen ? "true" : "false");
            });

            menu.querySelectorAll(".thulirva-svc-option").forEach(btn => {
                btn.addEventListener("click", () => {
                    window.setActiveService(btn.dataset.service);
                    closeMenu();
                });
            });

            document.addEventListener("click", (e) => {
                if (!wrap.contains(e.target)) closeMenu();
            });
            document.addEventListener("keydown", (e) => {
                if (e.key === "Escape") closeMenu();
            });
        }

        injectKcNavigation(header);
        updateSwitcherBadges();
        applyServiceBranding(svc);
    }

    const KC_TABS = [
        { key: "all", label: "All" },
        { key: "Chicken", label: "Chicken" },
        { key: "Mutton", label: "Mutton" },
        { key: "Fish", label: "Fish" },
        { key: "Prawns", label: "Prawns" },
        { key: "Crab", label: "Crab" },
        { key: "Squid", label: "Squid" },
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
        document.querySelectorAll(".kc-mob-tab, .kc-desk-link[data-kc-cat], .kc-nav-cat[data-kc-cat]").forEach(el => {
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
        if (document.getElementById("kcMobileNavShell")) return;
        const rootPrefix = getRootPrefix();
        const savedLoc = localStorage.getItem("thulirva_delivery_area") || "Chennai & Kanchipuram";

        // Mobile Swiggy-Inspired Sticky Header + Horizontal Tabs + Search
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
                    <button type="button" class="kc-mob-icon-btn" title="Switch to Daily Essentials" aria-label="Switch Service" onclick="window.setActiveService('daily_essentials')" style="width:auto;padding:0 9px;border-radius:999px;font-size:11px;font-weight:600;gap:4px;">🌿 Daily</button>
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
            /* Compact Header Service Selector Dropdown */
            .thulirva-svc-dropdown-wrap {
                position: relative;
                display: inline-flex;
                align-items: center;
                flex-shrink: 0;
            }
            .thulirva-svc-trigger {
                display: inline-flex;
                align-items: center;
                gap: 6px;
                padding: 4px 10px 4px 5px;
                border-radius: 999px;
                background: rgba(255, 255, 255, 0.13);
                border: 1px solid rgba(214, 180, 92, 0.45);
                color: #FFFFFF;
                cursor: pointer;
                font-size: 12px;
                font-weight: 600;
                line-height: 1;
                transition: background 0.18s ease, border-color 0.18s ease;
                white-space: nowrap;
            }
            .thulirva-svc-trigger:hover {
                background: rgba(255, 255, 255, 0.22);
            }
            .svc-trigger-logo {
                width: 22px;
                height: 22px;
                border-radius: 50%;
                object-fit: cover;
                background: #FFFFFF;
                border: 1px solid #D6B45C;
                flex-shrink: 0;
            }
            .svc-trigger-caret {
                font-size: 10px;
                opacity: 0.9;
            }
            .thulirva-svc-menu {
                position: absolute;
                top: calc(100% + 8px);
                left: 0;
                width: 268px;
                background: #FFFFFF;
                border: 1px solid #DDE2D8;
                border-radius: 14px;
                box-shadow: 0 14px 34px rgba(18, 45, 34, 0.18);
                padding: 6px;
                z-index: 9999;
                opacity: 0;
                visibility: hidden;
                transform: translateY(-6px);
                transition: opacity 0.16s ease, transform 0.16s ease, visibility 0.16s ease;
            }
            .thulirva-svc-dropdown-wrap.open .thulirva-svc-menu {
                opacity: 1;
                visibility: visible;
                transform: translateY(0);
            }
            .thulirva-svc-option {
                width: 100%;
                display: flex;
                align-items: center;
                gap: 10px;
                padding: 9px 10px;
                border-radius: 10px;
                border: none;
                background: transparent;
                cursor: pointer;
                text-align: left;
                transition: background 0.15s ease;
            }
            .thulirva-svc-option:hover {
                background: #F4F6F1;
            }
            .thulirva-svc-option.active {
                background: #EAF1E6;
            }
            body[data-service="meat_seafood"] .thulirva-svc-option.active {
                background: #E7F1F2;
            }
            .svc-opt-logo {
                width: 32px;
                height: 32px;
                border-radius: 50%;
                object-fit: cover;
                border: 1px solid #D6B45C;
                flex-shrink: 0;
            }
            .svc-opt-text {
                display: flex;
                flex-direction: column;
                flex: 1;
                min-width: 0;
            }
            .svc-opt-title {
                font-size: 13px;
                font-weight: 700;
                color: #174B36;
                line-height: 1.25;
            }
            .svc-opt-sub {
                font-size: 11px;
                font-weight: 500;
                color: #5F6B6B;
            }
            .svc-opt-check {
                font-size: 13px;
                font-weight: 700;
                color: #174B36;
                opacity: 0;
            }
            .thulirva-svc-option.active .svc-opt-check {
                opacity: 1;
            }
            .svc-cart-badge {
                min-width: 18px;
                height: 18px;
                padding: 0 5px;
                border-radius: 999px;
                background: #D6A85F;
                color: #123F46;
                font-size: 10.5px;
                font-weight: 700;
                align-items: center;
                justify-content: center;
                flex-shrink: 0;
            }
            @media (max-width: 540px) {
                .svc-trigger-label { display: none; }
                .thulirva-svc-trigger { padding: 3px 7px 3px 3px; gap: 4px; }
                .thulirva-svc-menu { left: -40px; width: 256px; }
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

