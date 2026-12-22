/* ==========================================================================
   KC MEAT & SEAFOOD — ISOLATED UI COMPONENTS
   Exports: KCHeader, KCNavigation, KCSearch, KCProductCategories,
   KCProductListing, KCEmptyState, KCCart, KCProductDetails,
   KCCheckout, KCOrderHistory, KCFooter
   ========================================================================== */
(function () {
    const C = window.KCCore;
    const KC_TABS = [
        { key: "all", label: "All" },
        { key: "Meat", label: "Meat" },
        { key: "Seafood", label: "Seafood" },
        { key: "Chicken", label: "Chicken" },
        { key: "Mutton", label: "Mutton" },
        { key: "Fish", label: "Fish" },
        { key: "Prawns", label: "Prawns" },
        { key: "Crab", label: "Crab" },
        { key: "Squid", label: "Squid" },
        { key: "Eggs", label: "Eggs" }
    ];

    let _cachedProducts = null;

    function getSavedLocation() {
        return localStorage.getItem("thulirva_delivery_area") || "Chennai & Kanchipuram";
    }

    function promptLocation() {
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
                    <img src="${C.KC_LOGO}" alt="KC Meat &amp; Seafood">
                    <div class="kc-svc-opt-text">
                        <span class="kc-svc-opt-title">KC Meat &amp; Seafood</span>
                        <span class="kc-svc-opt-sub">Fresh Cuts &amp; Pre-Order</span>
                    </div>
                    <span class="kc-svc-check">✓</span>
                </a>
            </div>
        `;
    }

    function servicePillsHtml() {
        return `
            <a href="/index.html" class="kc-sw-pill">
                <img src="${C.THULIRVA_LOGO}" alt="Thulirva">
                <span class="kc-sw-pill-text"><strong>Thulirva</strong><small>Dairy &amp; Agro</small></span>
            </a>
            <a href="/kc/index.html" class="kc-sw-pill active" aria-current="true">
                <img src="${C.KC_LOGO}" alt="KC Meat &amp; Seafood">
                <span class="kc-sw-pill-text"><strong>KC Meat</strong><small>Meat &amp; Seafood</small></span>
            </a>
        `;
    }

    function renderKCHeader(activePage) {
        const mount = document.getElementById("kcHeaderMount");
        if (!mount) return;
        const loc = C.esc(getSavedLocation());
        const navItems = [
            { id: "home", label: "Home", href: "/kc/index.html" },
            { id: "shop", label: "All Products", href: "/kc/shop.html" },
            { id: "meat", label: "Meat", href: "/kc/shop.html?category=Meat" },
            { id: "seafood", label: "Seafood", href: "/kc/shop.html?category=Seafood" },
            { id: "eggs", label: "Eggs", href: "/kc/shop.html?category=Eggs" },
            { id: "about", label: "About KC", href: "/kc/about.html" },
            { id: "checkout", label: "Pre-Order", href: "/kc/checkout.html" }
        ];

        mount.innerHTML = `
            <div class="kc-announce">
                <div class="kc-container kc-announce-inner">
                    <span>Fresh Cuts Prepared to Order</span>
                    <span>Hygienically Cleaned &amp; Chill-Packed</span>
                    <span>Scheduled Pre-Order Delivery</span>
                    <span>Support: 93606 71533</span>
                </div>
            </div>
            <header class="kc-header">
                <div class="kc-container kc-header-inner">
                    <a href="/kc/index.html" class="kc-brand">
                        <img src="${C.KC_LOGO}" alt="KC Meat &amp; Seafood" class="kc-brand-logo">
                        <div class="kc-brand-text">
                            <span class="kc-brand-name">KC Meat &amp; Seafood</span>
                            <span class="kc-brand-tag">Fresh Cuts &bull; Pre-Order</span>
                        </div>
                    </a>
                    <div class="kc-sw-bar" role="navigation" aria-label="Switch Service">${servicePillsHtml()}</div>
                    <nav class="kc-nav" aria-label="KC Navigation">
                        ${navItems.map(n => `<a href="${n.href}" class="kc-nav-link ${activePage === n.id ? "active" : ""}">${n.label}</a>`).join("")}
                    </nav>
                    <div class="kc-header-actions">
                        <a href="/kc/shop.html#search" class="kc-icon-btn" title="Search KC Catalog" aria-label="Search">🔍</a>
                        <a href="/kc/account.html" class="kc-icon-btn ${activePage === "account" ? "active" : ""}" title="KC Orders &amp; Account" aria-label="Account">👤</a>
                        <a href="/kc/cart.html" class="kc-cart-pill">
                            <span>Cart</span>
                            <span class="kc-cart-count kc-js-cart-count">0</span>
                        </a>
                    </div>
                </div>
            </header>

            <div class="kc-mob-shell">
                <div class="kc-mob-sw-bar" role="navigation" aria-label="Switch Service">${servicePillsHtml()}</div>
                <div class="kc-mob-top">
                    <a href="/kc/index.html" class="kc-mob-left">
                        <img src="${C.KC_LOGO}" alt="KC Meat &amp; Seafood" class="kc-mob-logo">
                        <div class="kc-mob-meta">
                            <div class="kc-mob-title">KC Meat &amp; Seafood</div>
                            <button type="button" class="kc-mob-loc" id="kcMobLocBtn">
                                <span>📍</span>
                                <span class="kc-js-location">${loc}</span>
                                <span>▾</span>
                            </button>
                        </div>
                    </a>
                    <div class="kc-mob-actions">
                        <a href="/kc/account.html" class="kc-mob-icon" aria-label="Account">👤</a>
                        <a href="/kc/cart.html" class="kc-mob-icon" aria-label="KC Cart">
                            🛒
                            <span class="kc-mob-badge kc-js-cart-count" data-hide-zero="true" style="display:none;">0</span>
                        </a>
                    </div>
                </div>
                <div class="kc-mob-tabs" role="tablist" aria-label="KC Categories">
                    ${KC_TABS.map(t => `<button type="button" role="tab" class="kc-mob-tab" data-kc-tab="${C.esc(t.key)}">${C.esc(t.label)}</button>`).join("")}
                </div>
                <div class="kc-mob-search" id="kcMobSearchMount"></div>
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

        if (!document.getElementById("kcBottomBar")) {
            const bar = document.createElement("a");
            bar.id = "kcBottomBar";
            bar.href = "/kc/cart.html";
            bar.className = "kc-bottom-bar";
            bar.innerHTML = `
                <div class="kc-bottom-meta">
                    <small id="kcBottomCount">0 items</small>
                    <strong id="kcBottomTotal">₹0</strong>
                </div>
                <span class="kc-bottom-cta">View KC Cart →</span>
            `;
            document.body.appendChild(bar);
        }

        if (!document.getElementById("kcMobBottomNav")) {
            const bnav = document.createElement("nav");
            bnav.id = "kcMobBottomNav";
            bnav.className = "kc-mob-bottom-nav";
            bnav.setAttribute("aria-label", "KC Mobile Navigation");
            bnav.innerHTML = `
                <a href="/kc/index.html" class="kc-bnav-item ${activePage === "home" ? "active" : ""}"><span>🏠</span><span>Home</span></a>
                <a href="/kc/shop.html" class="kc-bnav-item ${["shop", "meat", "seafood", "eggs"].includes(activePage) ? "active" : ""}"><span>🥩</span><span>Categories</span></a>
                <button type="button" class="kc-bnav-item" id="kcBnavSearchBtn"><span>🔍</span><span>Search</span></button>
                <a href="/kc/account.html" class="kc-bnav-item ${activePage === "account" ? "active" : ""}"><span>📦</span><span>Orders</span></a>
                <a href="/kc/account.html" class="kc-bnav-item ${activePage === "account" ? "active" : ""}"><span>👤</span><span>Account</span></a>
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
                                <img src="${C.KC_LOGO}" alt="KC Meat &amp; Seafood" class="kc-brand-logo">
                                <div class="kc-brand-text">
                                    <span class="kc-brand-name">KC Meat &amp; Seafood</span>
                                    <span class="kc-brand-tag">Fresh Cuts &bull; Pre-Order</span>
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
                            <a href="/kc/cart.html">KC Cart</a>
                            <a href="/kc/checkout.html">Pre-Order Checkout</a>
                            <a href="/kc/account.html">Order History</a>
                        </div>
                        <div>
                            <h4>Other Services</h4>
                            <a href="/index.html">Switch to Thulirva (Dairy &amp; Groceries)</a>
                            <p style="font-size:13px;color:rgba(220,229,229,0.78);margin:10px 0 0;">
                                Support: +91 93606 71533<br>
                                support@thulirva.com
                            </p>
                        </div>
                    </div>
                    <div class="kc-footer-bottom">
                        <span>&copy; 2026 KC Meat &amp; Seafood. All rights reserved.</span>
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
                    <span aria-hidden="true">🔍</span>
                    <input type="search" id="${inputId}" placeholder="Search meat, seafood and more..." autocomplete="off" aria-label="Search KC Meat & Seafood">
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
                sugg.innerHTML = `<div class="kc-sugg-item" style="color:var(--kc-muted);cursor:default;">No matching KC cuts found</div>`;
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
                    const img = C.normalizeImg(cat.image || cat.category_image);
                    const isLogoOnly = img.includes("meat_seafood_logo");
                    const count = Number(cat.itemCount || 0);
                    return `
                        <button type="button" class="kc-cat-card ${active ? "active" : ""}" data-cat-key="${C.esc(key)}">
                            <div class="kc-cat-icon">
                                ${isLogoOnly ? (cat.emoji || "🥩") : `<img src="${C.esc(img)}" alt="${C.esc(title)}" loading="lazy" onerror="this.parentElement.textContent='${C.esc(cat.emoji || "🥩")}'">`}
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
        const img = C.normalizeImg(product.image || product.image_url);
        const mrp = Number(product.mrp || product.compare_price || 0);
        const price = Number(product.price || 0);
        const off = mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;
        const inStock = product.in_stock !== false && (product.stock === undefined || Number(product.stock) > 0);
        const existing = C.getCart().find(i => Number(i.id) === Number(product.id));
        const qty = existing ? Number(existing.quantity || 1) : 0;
        const itemKey = existing ? (existing._key || `${existing.id}__${existing.cut_type || ""}__${existing.cleaning_option || ""}`) : `${product.id}____`;

        card.innerHTML = `
            <span class="kc-card-badge">${C.esc(product.badge || "Pre-Order Fresh")}</span>
            <button type="button" class="kc-card-wish" aria-label="Save item" onclick="this.textContent=this.textContent==='♡'?'♥':'♡'">♡</button>
            <a href="/kc/product.html?id=${encodeURIComponent(product.id)}" class="kc-card-media">
                <img src="${C.esc(img)}" alt="${C.esc(product.name)}" loading="lazy" onerror="this.src='${C.KC_LOGO}'">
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
                actionSlot.innerHTML = `<button type="button" class="kc-add-btn" disabled>Unavailable</button>`;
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
                message: "Browse our KC Meat & Seafood catalog to choose your preferred cut and cleaning options.",
                actionHref: "/kc/shop.html",
                actionLabel: "Browse KC Cuts"
            });
            return;
        }
        try {
            const p = await C.fetchProductById(id);
            if (!p) throw new Error("Not found");
            document.title = `${p.name} | KC Meat & Seafood`;
            const bc = document.getElementById("kcProductBreadcrumb");
            if (bc) bc.textContent = p.name;

            const cuts = Array.isArray(p.cut_options) ? p.cut_options : [];
            const cleans = Array.isArray(p.cleaning_options) ? p.cleaning_options : [];
            const mrp = Number(p.mrp || p.compare_price || 0);
            const price = Number(p.price || 0);

            mount.innerHTML = `
                <div class="kc-detail-grid">
                    <div class="kc-detail-img">
                        <img src="${C.esc(C.normalizeImg(p.image || p.image_url))}" alt="${C.esc(p.name)}" onerror="this.src='${C.KC_LOGO}'">
                    </div>
                    <div>
                        <span class="kc-fresh-tag">${C.esc(p.category || "KC Meat & Seafood")} &bull; Pre-Order Fresh</span>
                        <h1 class="kc-h1" style="margin-top:8px;">${C.esc(p.name)}</h1>
                        <p style="color:var(--kc-muted);margin:0 0 14px;">${C.esc(p.description || p.short_description || "Freshly prepared, hygienically cleaned, and chill-packed for your delivery slot.")}</p>
                        <div class="kc-card-price-row" style="margin-bottom:16px;">
                            <span class="kc-price" style="font-size:26px;">₹${price}</span>
                            ${mrp > price ? `<span class="kc-mrp" style="font-size:15px;">₹${mrp}</span>` : ""}
                            <span class="kc-cat-count" style="margin-left:auto;">Net Weight: ${C.esc(p.weight || "500 g")}</span>
                        </div>
                        ${(cuts.length || cleans.length) ? `
                        <div class="kc-cut-box">
                            <h3 class="kc-h3" style="margin-bottom:10px;color:var(--kc-primary);">Customize Cut &amp; Cleaning</h3>
                            ${cuts.length ? `<div class="kc-field"><label for="kcCutSel">Cut Preference</label><select id="kcCutSel" class="kc-select">${cuts.map(c => `<option value="${C.esc(c)}">${C.esc(c)}</option>`).join("")}</select></div>` : ""}
                            ${cleans.length ? `<div class="kc-field" style="margin-bottom:0;"><label for="kcCleanSel">Cleaning Option</label><select id="kcCleanSel" class="kc-select">${cleans.map(c => `<option value="${C.esc(c)}">${C.esc(c)}</option>`).join("")}</select></div>` : ""}
                        </div>` : ""}
                        <div style="display:flex;gap:12px;align-items:center;margin-top:16px;">
                            <div class="kc-stepper" style="width:120px;height:44px;">
                                <button type="button" id="kcDetDec">−</button>
                                <span id="kcDetQty">1</span>
                                <button type="button" id="kcDetInc">+</button>
                            </div>
                            <button type="button" class="kc-btn kc-btn-primary" id="kcDetAdd" style="flex:1;">Add to KC Cart</button>
                        </div>
                        <div style="margin-top:14px;font-size:12.5px;color:var(--kc-muted);">
                            Prepared fresh before dispatch &bull; Select your delivery date &amp; time slot at checkout.
                        </div>
                    </div>
                </div>
            `;
            let qty = 1;
            const qEl = document.getElementById("kcDetQty");
            document.getElementById("kcDetDec").addEventListener("click", () => { if (qty > 1) qEl.textContent = --qty; });
            document.getElementById("kcDetInc").addEventListener("click", () => { qEl.textContent = ++qty; });
            document.getElementById("kcDetAdd").addEventListener("click", () => {
                const cut = (document.getElementById("kcCutSel") || {}).value || "";
                const clean = (document.getElementById("kcCleanSel") || {}).value || "";
                C.addToCart(p, { quantity: qty, cut_type: cut, cleaning_option: clean });
            });
        } catch (_) {
            mount.innerHTML = renderKCEmptyState({
                icon: "⚠️",
                title: "Unable to load KC product",
                message: "This cut may be unavailable or temporarily offline.",
                actionHref: "/kc/shop.html",
                actionLabel: "Back to KC Shop"
            });
        }
    }

    function renderKCCart(mountId) {
        const mount = document.getElementById(mountId);
        if (!mount) return;
        const paint = () => {
            const cart = C.getCart();
            const totals = C.getCartTotals();
            const subEl = document.getElementById("kcCartSubtitle");
            if (subEl) subEl.textContent = cart.length ? `${totals.count} item${totals.count !== 1 ? "s" : ""} ready for pre-order` : "Your KC Meat & Seafood cart is empty";

            if (!cart.length) {
                mount.innerHTML = renderKCEmptyState({
                    icon: "🐟",
                    title: "Your KC Meat & Seafood cart is empty",
                    message: "Explore fresh Chicken, Mutton, Fish, Prawns & Seafood prepared to order.",
                    actionHref: "/kc/shop.html",
                    actionLabel: "Browse Fresh Cuts"
                });
                return;
            }
            mount.innerHTML = `
                <div class="kc-two-col">
                    <div class="kc-panel">
                        <h3 class="kc-h3" style="margin-bottom:8px;color:var(--kc-primary);">Selected Cuts (${totals.count})</h3>
                        ${cart.map(item => {
                            const key = item._key || `${item.id}__${item.cut_type || ""}__${item.cleaning_option || ""}`;
                            return `
                                <div class="kc-cart-item">
                                    <img src="${C.esc(C.normalizeImg(item.image))}" alt="${C.esc(item.name)}" class="kc-cart-thumb" onerror="this.src='${C.KC_LOGO}'">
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
                        <h3 class="kc-h3" style="margin-bottom:12px;color:var(--kc-primary);">KC Order Summary</h3>
                        <div class="kc-summary-row"><span>Subtotal</span><strong>₹${Math.round(totals.subtotal)}</strong></div>
                        <div class="kc-summary-row"><span>Chilled Delivery</span><strong>${totals.deliveryFee === 0 ? "FREE" : `₹${totals.deliveryFee}`}</strong></div>
                        <div class="kc-summary-row total"><span>Total Payable</span><span>₹${Math.round(totals.total)}</span></div>
                        <p style="font-size:12px;color:var(--kc-muted);margin:8px 0 14px;">Free chilled delivery on KC orders of ₹500 or above.</p>
                        <a href="/kc/checkout.html" class="kc-btn kc-btn-primary kc-btn-full">Proceed to Pre-Order Checkout →</a>
                        <a href="/kc/shop.html" class="kc-btn kc-btn-outline kc-btn-full" style="margin-top:10px;">Continue Shopping</a>
                    </aside>
                </div>
            `;
            mount.querySelectorAll("[data-dec]").forEach(b => b.addEventListener("click", () => C.updateQty(b.dataset.dec, -1)));
            mount.querySelectorAll("[data-inc]").forEach(b => b.addEventListener("click", () => C.updateQty(b.dataset.inc, 1)));
            mount.querySelectorAll("[data-rm]").forEach(b => b.addEventListener("click", () => C.removeItem(b.dataset.rm)));
        };
        paint();
        window.addEventListener("kc:cartChanged", paint);
    }

    async function renderKCCheckout(mountId) {
        const mount = document.getElementById(mountId);
        if (!mount) return;
        const cart = C.getCart();
        if (!cart.length) {
            mount.innerHTML = renderKCEmptyState({
                icon: "🐟",
                title: "Add cuts before pre-ordering",
                message: "Your KC Meat & Seafood cart is empty. Select your cuts first.",
                actionHref: "/kc/shop.html",
                actionLabel: "Shop KC Meat & Seafood"
            });
            return;
        }
        const user = C.getUser() || {};
        const totals = C.getCartTotals();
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
                        <div class="kc-field" id="kcUtrWrap" style="display:none;">
                            <label for="kcUtr">UPI Transaction Reference / UTR</label>
                            <input id="kcUtr" class="kc-input" placeholder="Enter 12-digit UTR number">
                        </div>
                    </div>
                </div>
                <aside class="kc-panel">
                    <h3 class="kc-h3" style="margin-bottom:12px;color:var(--kc-primary);">KC Pre-Order Summary</h3>
                    ${cart.map(i => `<div class="kc-summary-row"><span>${C.esc(i.name)} &times; ${i.quantity}</span><strong>₹${Number(i.price) * Number(i.quantity)}</strong></div>`).join("")}
                    <div class="kc-summary-row"><span>Chilled Delivery</span><strong>${totals.deliveryFee === 0 ? "FREE" : `₹${totals.deliveryFee}`}</strong></div>
                    <div class="kc-summary-row total"><span>Total Payable</span><span>₹${Math.round(totals.total)}</span></div>
                    <button type="submit" id="kcPlaceOrderBtn" class="kc-btn kc-btn-primary kc-btn-full" style="margin-top:14px;">Place KC Pre-Order</button>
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
                    title: "KC Pre-Order Confirmed!",
                    message: `Order ${data.order?.order_number || `#${data.order?.id || ""}`} is scheduled for ${document.getElementById("kcDate").value} (${selectedSlotLabel}).`,
                    actionHref: "/kc/account.html",
                    actionLabel: "Track KC Orders"
                });
            } catch (err) {
                errEl.textContent = err.message;
                btn.disabled = false;
                btn.textContent = "Place KC Pre-Order";
            }
        });
    }

    async function renderKCOrderHistory(mountId) {
        const mount = document.getElementById(mountId);
        if (!mount) return;
        const user = C.getUser();
        const identifier = user?.id || user?.email || user?.phone;
        if (!identifier) {
            mount.innerHTML = renderKCEmptyState({
                icon: "👤",
                title: "Sign in to view KC orders",
                message: "Your shared customer login keeps KC Meat & Seafood and Thulirva orders under one account.",
                actionHref: "/pages/login.html?next=/kc/account.html",
                actionLabel: "Sign In"
            });
            return;
        }
        try {
            const headers = {};
            const tok = C.getToken();
            if (tok) headers["Authorization"] = `Bearer ${tok}`;
            const res = await fetch(`/api/orders/user/${encodeURIComponent(identifier)}?service_type=${C.KC_SERVICE}`, { headers, cache: "no-store" });
            const data = await res.json();
            const orders = (data.orders || []).filter(o => String(o.service_type || "").toLowerCase() === C.KC_SERVICE);
            if (!orders.length) {
                mount.innerHTML = renderKCEmptyState({
                    icon: "🥩",
                    title: "No KC Meat & Seafood pre-orders yet",
                    message: "Once you book a fresh cut or coastal catch pre-order, you can track its preparation and delivery here.",
                    actionHref: "/kc/shop.html",
                    actionLabel: "Explore KC Cuts"
                });
                return;
            }
            mount.innerHTML = orders.map(o => `
                <div class="kc-order-card">
                    <div class="kc-order-head">
                        <strong>Order ${C.esc(o.order_number || `#${o.id}`)}</strong>
                        <span class="kc-status-badge">${C.esc(o.preparation_status || o.order_status || "Confirmed")}</span>
                    </div>
                    <div style="font-size:13px;color:var(--kc-muted);margin-bottom:6px;">
                        Slot: ${C.esc(o.scheduled_delivery_date || "Scheduled")} &bull; ${C.esc(o.scheduled_slot_label || "Standard")}
                    </div>
                    <div style="font-size:13.5px;margin-bottom:8px;">
                        ${(o.items || []).map(it => `${C.esc(it.product_name || it.name)} &times; ${it.quantity}`).join(", ")}
                    </div>
                    <div style="display:flex;justify-content:space-between;font-weight:700;color:var(--kc-primary);">
                        <span>Total</span><span>₹${Number(o.total || 0)}</span>
                    </div>
                </div>
            `).join("");
        } catch (_) {
            mount.innerHTML = renderKCEmptyState({
                icon: "⚠️",
                title: "Could not load KC order history",
                message: "Please refresh the page to try again."
            });
        }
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
        KCOrderHistory: renderKCOrderHistory
    };
})();

