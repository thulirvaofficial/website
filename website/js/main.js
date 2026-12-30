/* =========================================================
   THULIRVA — MAIN JAVASCRIPT v2.0
========================================================= */

const API = "/api";

// Auto-load Global Connectivity & Dual-Service Ecosystem Managers
(function() {
    const isPagesDir = window.location.pathname.includes('/pages/');
    const prefix = isPagesDir ? '../' : '';
    if (!window.ThulirvaConnectivity && !document.querySelector('script[src*="connectivity.js"]')) {
        const script = document.createElement('script');
        script.src = prefix + 'js/connectivity.js';
        script.async = true;
        document.head.appendChild(script);
    }
    if (!window.getActiveService && !document.querySelector('script[src*="dual-service.js"]')) {
        const dsScript = document.createElement('script');
        dsScript.src = prefix + 'js/dual-service.js?v=20261223';
        dsScript.async = false;
        document.head.appendChild(dsScript);
    }
})();

/* ---- Premium Mobile Navigation Drawer with Backdrop & Touch Controls ---- */
const TH_LUCIDE = {
    home: `<svg class="lucide-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>`,
    bag: `<svg class="lucide-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`,
    repeat: `<svg class="lucide-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg>`,
    leaf: `<svg class="lucide-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`,
    sprout: `<svg class="lucide-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 20h10"/><path d="M10 20c5.5-2.5.8-6.4 3-10"/><path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z"/><path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z"/></svg>`,
    phone: `<svg class="lucide-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`,
    smartphone: `<svg class="lucide-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/></svg>`,
    user: `<svg class="lucide-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
    cart: `<svg class="lucide-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>`,
    bell: `<svg class="lucide-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>`,
    menu: `<svg class="lucide-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>`,
    close: `<svg class="lucide-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`,
    clock: `<svg class="lucide-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
    mapPin: `<svg class="lucide-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`
};

function initMobileNavigationDrawer() {
    const mobileNav = document.getElementById("mobileNavigation");
    const menuBtn = document.getElementById("mobileMenuButton");
    if (!mobileNav) return;

    // Detect if current page is within /pages/ or at root
    const pathname = window.location.pathname.replace(/\\/g, "/");
    const isPages = pathname.includes("/pages/");
    const rootPrefix = isPages ? "../" : "";
    const pagesPrefix = isPages ? "" : "pages/";

    // Ensure a direct "Get App" button is visible in the mobile header bar (next to cart/menu)
    const headerActions = document.querySelector(".header-actions");
    if (headerActions && !headerActions.querySelector(".mobile-get-app-btn")) {
        const appBtn = document.createElement("a");
        appBtn.href = `${rootPrefix}download-app.html`;
        appBtn.className = "mobile-get-app-btn";
        appBtn.title = "Download THULIRVA Android App";
        appBtn.innerHTML = `${TH_LUCIDE.smartphone} <span>Get App</span>`;
        if (menuBtn && menuBtn.parentElement === headerActions) {
            headerActions.insertBefore(appBtn, menuBtn);
        } else {
            headerActions.appendChild(appBtn);
        }
    }

    // Ensure mobile navigation drawer is a direct child of document.body for correct z-index stacking above backdrop
    if (mobileNav.parentElement !== document.body) {
        document.body.appendChild(mobileNav);
    }

    const filename = pathname.split("/").pop() || "index.html";

    // Build the elite mobile drawer layout
    mobileNav.innerHTML = `
        <div class="mobile-nav-drawer-header">
            <div class="mobile-nav-drawer-brand">
                <div class="mobile-nav-drawer-logo-wrap">
                    <img src="${rootPrefix}assets/images/thulirva-favicon-512.png?v=20261221" alt="THULIRVA" class="mobile-nav-drawer-logo" onerror="this.onerror=null;this.src='${rootPrefix}assets/images/logo_circle_emblem.png';">
                </div>
                <div class="mobile-nav-drawer-brand-text">
                    <span class="mobile-nav-drawer-title">THULIRVA</span>
                    <span class="mobile-nav-drawer-subtitle">ROOTED IN NATURE</span>
                    <span class="mobile-nav-drawer-tagline">AGRO &amp; DAIRY PRODUCTS</span>
                </div>
            </div>
            <button class="mobile-nav-drawer-close" id="mobileNavCloseBtn" aria-label="Close navigation menu" title="Close menu">${TH_LUCIDE.close}</button>
        </div>

        <div class="mobile-nav-trust-banner">
            <span>🌿 Pure Dairy &amp; Agro &bull; Fresh Daily</span>
        </div>

        <div class="mobile-nav-scroll-area">
            <div class="mobile-nav-group-label">EXPLORE &amp; SHOP</div>
            <nav class="mobile-nav-menu-list">
                <a href="${rootPrefix}index.html" class="mobile-nav-link ${filename === 'index.html' || filename === '' ? 'active' : ''}">
                    <span class="nav-link-icon">${TH_LUCIDE.home}</span>
                    <span class="nav-link-label">Home</span>
                    <span class="nav-link-chevron">›</span>
                </a>
                <a href="${pagesPrefix}shop.html" class="mobile-nav-link ${filename === 'shop.html' ? 'active' : ''}">
                    <span class="nav-link-icon">${TH_LUCIDE.bag}</span>
                    <span class="nav-link-label">Shop</span>
                    <span class="nav-link-chevron">›</span>
                </a>
                <a href="${pagesPrefix}subscriptions.html" class="mobile-nav-link ${filename === 'subscriptions.html' ? 'active' : ''}">
                    <span class="nav-link-icon">${TH_LUCIDE.repeat}</span>
                    <span class="nav-link-label">Subscriptions</span>
                    <span class="nav-link-badge">Daily Morning</span>
                    <span class="nav-link-chevron">›</span>
                </a>
                <a href="${pagesPrefix}about.html" class="mobile-nav-link ${filename === 'about.html' ? 'active' : ''}">
                    <span class="nav-link-icon">${TH_LUCIDE.leaf}</span>
                    <span class="nav-link-label">About Us</span>
                    <span class="nav-link-chevron">›</span>
                </a>
                <a href="${pagesPrefix}farms.html" class="mobile-nav-link ${filename === 'farms.html' ? 'active' : ''}">
                    <span class="nav-link-icon">${TH_LUCIDE.sprout}</span>
                    <span class="nav-link-label">Our Farms</span>
                    <span class="nav-link-chevron">›</span>
                </a>
                <a href="${pagesPrefix}contact.html" class="mobile-nav-link ${filename === 'contact.html' ? 'active' : ''}">
                    <span class="nav-link-icon">${TH_LUCIDE.phone}</span>
                    <span class="nav-link-label">Contact Us</span>
                    <span class="nav-link-chevron">›</span>
                </a>
                <a href="${rootPrefix}download-app.html" class="mobile-nav-link ${filename === 'download-app.html' ? 'active' : ''}" style="background: linear-gradient(135deg, #FAF5E4, #FFF8E1); border: 1px solid rgba(212, 175, 55, 0.45); margin-top: 6px;">
                    <span class="nav-link-icon">${TH_LUCIDE.smartphone}</span>
                    <span class="nav-link-label" style="color: #123F2B; font-weight: 700;">Get App</span>
                    <span class="nav-link-badge" style="background: #123F2B; color: #E6B943;">Android APK</span>
                    <span class="nav-link-chevron">›</span>
                </a>
            </nav>

            <div class="mobile-nav-group-label" style="margin-top: 14px;">MY ACCOUNT &amp; CART</div>
            <nav class="mobile-nav-menu-list">
                <a href="${pagesPrefix}account.html" class="mobile-nav-link ${filename === 'account.html' ? 'active' : ''}">
                    <span class="nav-link-icon">${TH_LUCIDE.user}</span>
                    <span class="nav-link-label">My Orders &amp; Account</span>
                    <span class="nav-link-chevron">›</span>
                </a>
                <a href="${pagesPrefix}cart.html" class="mobile-nav-link ${filename === 'cart.html' ? 'active' : ''}">
                    <span class="nav-link-icon">${TH_LUCIDE.cart}</span>
                    <span class="nav-link-label">Shopping Cart</span>
                    <span class="nav-link-cart-count" id="drawerCartCount">0</span>
                    <span class="nav-link-chevron">›</span>
                </a>
            </nav>

            <div class="mobile-nav-drawer-footer">
                <a href="tel:9360671533" class="mobile-nav-phone-pill">
                    <span class="phone-pill-icon">${TH_LUCIDE.phone}</span>
                    <div class="phone-pill-text">
                        <span class="phone-pill-title">Doorstep Order Helpline</span>
                        <span class="phone-pill-num">93606 71533</span>
                    </div>
                </a>
                <div class="mobile-nav-hours">
                    <span style="display:inline-flex;align-items:center;gap:5px;">${TH_LUCIDE.clock} Daily Morning Dispatch: 6:00 AM – 8:00 PM</span>
                    <span style="display:inline-flex;align-items:center;gap:5px;">${TH_LUCIDE.mapPin} Kanchipuram &bull; Chennai</span>
                </div>
            </div>
        </div>
    `;

    // Portal mobileNav directly under document.body so sticky header stacking contexts never trap fixed positioning
    if (mobileNav.parentElement !== document.body) {
        document.body.appendChild(mobileNav);
    }

    // Ensure backdrop element exists
    let backdrop = document.querySelector(".mobile-nav-backdrop");
    if (!backdrop) {
        backdrop = document.createElement("div");
        backdrop.className = "mobile-nav-backdrop";
        document.body.appendChild(backdrop);
    }

    let drawerPushedState = false;
    function openMobileDrawer() {
        mobileNav.classList.add("open");
        backdrop.classList.add("active");
        document.body.classList.add("mobile-nav-open");
        document.documentElement.style.overflow = "hidden";
        document.body.style.overflow = "hidden";
        if (!drawerPushedState && window.history && typeof window.history.pushState === "function") {
            try {
                window.history.pushState({ thulirvaDrawer: true }, "");
                drawerPushedState = true;
            } catch (_) {}
        }
        if (menuBtn) {
            menuBtn.setAttribute("aria-expanded", "true");
            menuBtn.innerHTML = TH_LUCIDE.close;
        }
        updateDrawerCartCount();
    }

    function closeMobileDrawer(fromPopState = false) {
        const wasOpen = mobileNav.classList.contains("open");
        mobileNav.classList.remove("open");
        backdrop.classList.remove("active");
        document.body.classList.remove("mobile-nav-open");
        document.documentElement.style.overflow = "";
        document.body.style.overflow = "";
        if (wasOpen && drawerPushedState && !fromPopState && window.history && typeof window.history.back === "function") {
            drawerPushedState = false;
            try { window.history.back(); } catch (_) {}
        } else {
            drawerPushedState = false;
        }
        if (menuBtn) {
            menuBtn.setAttribute("aria-expanded", "false");
            menuBtn.innerHTML = TH_LUCIDE.menu;
        }
    }

    window.addEventListener("popstate", () => {
        if (mobileNav.classList.contains("open")) {
            closeMobileDrawer(true);
        }
    });

    function updateDrawerCartCount() {
        const count = getCart().reduce((s, i) => s + Number(i.quantity), 0);
        const drawerBadge = document.getElementById("drawerCartCount");
        if (drawerBadge) drawerBadge.textContent = count;
    }

    if (menuBtn) {
        menuBtn.onclick = (e) => {
            e.stopPropagation();
            if (mobileNav.classList.contains("open")) {
                closeMobileDrawer();
            } else {
                openMobileDrawer();
            }
        };
    }

    const closeBtn = document.getElementById("mobileNavCloseBtn");
    if (closeBtn) {
        closeBtn.onclick = (e) => {
            e.stopPropagation();
            closeMobileDrawer();
        };
    }

    backdrop.onclick = () => closeMobileDrawer(false);

    // Close when tapping links
    mobileNav.querySelectorAll(".mobile-nav-link").forEach(link => {
        link.onclick = () => {
            closeMobileDrawer();
        };
    });

    // Close on Escape key
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && mobileNav.classList.contains("open")) {
            closeMobileDrawer();
        }
    });

    updateDrawerCartCount();
}

// Initialize on DOM ready
if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initMobileNavigationDrawer);
} else {
    initMobileNavigationDrawer();
}

// Mark cart & checkout pages to avoid floating elements overlapping buttons
if (window.location.pathname.includes("cart.html") || window.location.pathname.includes("/cart")) {
    document.body.classList.add("is-cart-page");
}
if (window.location.pathname.includes("checkout.html") || window.location.pathname.includes("/checkout")) {
    document.body.classList.add("is-checkout-page");
}

/* ---- Quick Header Search Interaction ---- */
document.querySelectorAll("#searchBtn").forEach(btn => {
    btn.addEventListener("click", () => {
        const isPages = window.location.pathname.includes("/pages/");
        const shopUrl = isPages ? "shop.html" : "pages/shop.html";
        window.location.href = shopUrl;
    });
});

/* ---- Sticky header shadow on scroll ---- */
window.addEventListener("scroll", () => {
    const h = document.querySelector(".site-header");
    if (h) h.style.boxShadow = window.scrollY > 10
        ? "0 4px 20px rgba(26,74,46,.12)"
        : "0 2px 12px rgba(26,74,46,.06)";
});


/* =========================================================
   TOAST NOTIFICATION
========================================================= */
function showToast(msg, duration = 3000) {
    let t = document.getElementById("toast");
    if (!t) { t = document.createElement("div"); t.id = "toast"; document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add("show");
    setTimeout(() => t.classList.remove("show"), duration);
}


/* =========================================================
   CART UTILITIES
========================================================= */
function getCart(svc) {
    if (typeof window.getServiceCart === "function") return window.getServiceCart(svc);
    return JSON.parse(localStorage.getItem("thulirva_cart") || "[]");
}

function saveCart(cart, svc) {
    if (typeof window.saveServiceCart === "function") {
        window.saveServiceCart(cart, svc);
        return;
    }
    localStorage.setItem("thulirva_cart", JSON.stringify(cart));
    updateCartCount();
}

function updateCartCount() {
    const cart = getCart();
    const count = cart.reduce((s, i) => s + Number(i.quantity || 1), 0);
    const subtotal = cart.reduce((s, i) => s + (Number(i.price || 0) * Number(i.quantity || 1)), 0);
    document.querySelectorAll("#cartCount, #drawerCartCount, #mobileNavCartCount, #mobileFloatingCartCount, #thFloatCartBadge").forEach(el => el.textContent = count);

    const wrap = document.getElementById("thFloatingCartWrap");
    const summaryCount = document.getElementById("thFloatSummaryCount");
    const subtotalEl = document.getElementById("thFloatSubtotal");
    const isCartOrCheckout = /\/(cart|checkout)\.html$/i.test(window.location.pathname) ||
        document.body.classList.contains("is-cart-page") ||
        document.body.classList.contains("is-checkout-page");

    if (summaryCount) summaryCount.textContent = `${count} item${count !== 1 ? "s" : ""}`;
    if (subtotalEl) subtotalEl.textContent = `₹${Math.round(subtotal)}`;

    if (wrap && count > 0 && !isCartOrCheckout) {
        wrap.classList.add("is-visible");
    } else if (wrap) {
        wrap.classList.remove("is-visible");
        if (typeof window.__thCollapseFloatingCart === "function") window.__thCollapseFloatingCart();
    }
}

function addToCart(product, qty = 1) {
    const isKcRoute = window.location.pathname.replace(/\\/g, "/").startsWith("/kc");
    const rawSvc = String(product.service_type || "").toLowerCase().trim();
    if (!isKcRoute && ["meat_seafood", "kc", "kari_and_catch"].includes(rawSvc)) {
        showToast("Please switch to Kari & Catch to order meat & seafood items.", "error");
        return;
    }
    const svc = product.service_type || (typeof window.getActiveService === "function" ? window.getActiveService() : "daily_essentials");
    const cart = getCart(svc);
    const ex = cart.find(i =>
        i.id === product.id &&
        (i.cut_type || "") === (product.cut_type || "") &&
        (i.cleaning_option || "") === (product.cleaning_option || "")
    );
    if (ex) ex.quantity += qty;
    else cart.push({
        id: product.id,
        name: product.name,
        price: Number(product.price),
        weight: product.weight || "",
        emoji: product.emoji || (svc === "meat_seafood" ? "🍗" : "🥛"),
        image: product.image || "",
        service_type: svc,
        cut_type: product.cut_type || null,
        cleaning_option: product.cleaning_option || null,
        special_instructions: product.special_instructions || null,
        quantity: qty
    });
    saveCart(cart, svc);
    showToast(`✅ ${product.name} added to cart!`);
}

function removeFromCart(id) {
    saveCart(getCart().filter(i => i.id !== id));
}

function updateCartQty(id, qty) {
    const cart = getCart();
    const item = cart.find(i => i.id === id);
    if (item) {
        item.quantity = Math.max(1, qty);
        saveCart(cart);
    }
}

function getCartSubtotal() {
    return getCart().reduce((s, i) => s + i.price * i.quantity, 0);
}


/* =========================================================
   PRODUCT CARD BUILDER
========================================================= */
const EMOJIS = {
    "Milk":    "🥛",
    "Curd":    "🫙",
    "Paneer":  "🧀",
    "Ghee":    "🧈",
    "Oils":    "🫗",
    "Masalas": "🌶️",
    "Vegan":   "🌱",
};

function buildProductCard(product, isShop = false) {
    const isPagesDir = window.location.pathname.includes('/pages/') || isShop;
    const productHref = isPagesDir ? `product.html?id=${product.id}` : `pages/product.html?id=${product.id}`;
    let imgSrc = (product.image || product.image_url || "").trim();
    if (imgSrc && !imgSrc.startsWith('http') && !imgSrc.startsWith('/') && !imgSrc.startsWith('data:')) {
        imgSrc = isPagesDir && !imgSrc.startsWith('../') ? '../' + imgSrc : imgSrc;
    }
    if (imgSrc && imgSrc.startsWith('/uploads/') && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') && window.location.port !== '5500') {
        imgSrc = `${window.location.protocol}//${window.location.hostname}:5500${imgSrc}`;
    }
    if (imgSrc && !imgSrc.startsWith('data:')) {
        const v = product.updated_at ? new Date(product.updated_at).getTime() : (product.id ? `p${product.id}` : '');
        if (v && !imgSrc.includes('?')) {
            imgSrc = `${imgSrc}?v=${v}`;
        }
    }
    const emoji = product.emoji || EMOJIS[product.category] || "🌿";
    const card = document.createElement("div");
    card.className = "product-card";
    card.dataset.category = product.category || "";

    const activeSvc = (typeof window.getActiveService === "function") ? window.getActiveService() : "daily_essentials";
    const isKcMeat = product.service_type === "meat_seafood" || activeSvc === "meat_seafood";
    const isMilkSub = !isKcMeat && (product.category === 'Milk' || (product.name && product.name.toLowerCase().includes('milk')));
    const subHref = isPagesDir ? 'subscriptions.html' : 'pages/subscriptions.html';
    const inStock = product.in_stock !== false && product.manual_out_of_stock !== true && (product.stock === undefined || Number(product.stock) > 0);
    const currentCart = (typeof getCart === "function") ? getCart() : [];
    const existingItem = currentCart.find(i => String(i.id) === String(product.id));
    const currentQty = existingItem ? Number(existingItem.quantity || 1) : 0;

    card.innerHTML = `
        ${!inStock ? `<div class="product-badge oos">OUT OF STOCK</div>` : (product.badge ? `<div class="product-badge fresh">${product.badge}</div>` : (isKcMeat ? `<div class="product-badge fresh">Pre-Order Fresh</div>` : ""))}
        <button class="product-wishlist" title="Add to Wishlist" onclick="toggleWishlist(this)" type="button">♡</button>
        <a href="${productHref}" class="product-image${inStock ? "" : " oos"}">
            ${imgSrc
                ? `<img src="${imgSrc}" alt="${product.name}" loading="lazy" onerror="this.onerror=null;var d=document.createElement('div');d.className='product-emoji';d.textContent='${emoji}';this.replaceWith(d);">`
                : `<div class="product-emoji">${emoji}</div>`}
        </a>
        <div class="product-info">
            <h3 class="product-name" title="${product.name}">
                <a href="${productHref}">${product.name}</a>
            </h3>
            <div class="product-weight">${product.weight || (isKcMeat ? "500g" : "Standard Pack")}</div>
            ${isKcMeat ? `
                <div class="kc-meta-row">
                    <span class="kc-fresh-pill">✓ Fresh Cut</span>
                    <span class="kc-avail-pill ${inStock ? "" : "out"}">${inStock ? "In Stock" : "Out of Stock"}</span>
                </div>
            ` : ""}
            <div class="product-price-row">
                <span class="product-price">₹${product.price}</span>
                ${product.mrp && Number(product.mrp) > Number(product.price)
                    ? `<span class="product-old-price">₹${product.mrp}</span><span class="product-discount-badge">${Math.round(((Number(product.mrp) - Number(product.price)) / Number(product.mrp)) * 100)}% OFF</span>`
                    : (product.mrp ? `<span class="product-old-price">₹${product.mrp}</span>` : "")}
            </div>
            <div class="product-actions">
                ${isKcMeat && currentQty > 0 && inStock ? `
                    <div class="kc-qty-stepper" data-pid="${product.id}">
                        <button type="button" class="kc-qty-dec" aria-label="Decrease">−</button>
                        <span class="kc-qty-val">${currentQty}</span>
                        <button type="button" class="kc-qty-inc" aria-label="Increase">+</button>
                    </div>
                ` : `
                    <button class="add-to-cart btn-add-cart${inStock ? "" : " btn-oos"}" id="btn-${product.id}" type="button" ${!inStock ? "disabled" : ""}>${inStock ? (isKcMeat ? "+ ADD" : "Add to Cart") : "OUT OF STOCK"}</button>
                `}
                ${!isKcMeat ? (isMilkSub ? `
                    <a href="${subHref}" class="sub-card-btn" title="Subscribe daily morning">
                        🥛 Daily Morning Subscription
                    </a>
                ` : `
                    <div class="sub-card-tag">
                        <span class="sub-card-tag-icon">🌿</span> ${product.category_display_name || product.category || "Farm Fresh"}
                    </div>
                `) : ""}
            </div>
        </div>
    `;

    const bindKcStepper = (stepperEl) => {
        if (!stepperEl) return;
        const valEl = stepperEl.querySelector(".kc-qty-val");
        stepperEl.querySelector(".kc-qty-dec").addEventListener("click", (e) => {
            e.preventDefault(); e.stopPropagation();
            const cart = getCart();
            const idx = cart.findIndex(i => String(i.id) === String(product.id));
            if (idx > -1) {
                if (Number(cart[idx].quantity || 1) <= 1) {
                    cart.splice(idx, 1);
                    saveCart(cart);
                    const actions = card.querySelector(".product-actions");
                    actions.innerHTML = `<button class="add-to-cart btn-add-cart" id="btn-${product.id}" type="button">+ ADD</button>`;
                    actions.querySelector(".add-to-cart").addEventListener("click", onAddClick);
                } else {
                    cart[idx].quantity = Number(cart[idx].quantity) - 1;
                    saveCart(cart);
                    if (valEl) valEl.textContent = cart[idx].quantity;
                }
            }
        });
        stepperEl.querySelector(".kc-qty-inc").addEventListener("click", (e) => {
            e.preventDefault(); e.stopPropagation();
            addToCart(product);
            const updated = getCart().find(i => String(i.id) === String(product.id));
            if (valEl && updated) valEl.textContent = updated.quantity;
        });
    };

    const onAddClick = function(e) {
        e.preventDefault();
        e.stopPropagation();
        addToCart(product);
        if (isKcMeat) {
            const actions = card.querySelector(".product-actions");
            const updated = getCart().find(i => String(i.id) === String(product.id));
            const qty = updated ? updated.quantity : 1;
            actions.innerHTML = `<div class="kc-qty-stepper" data-pid="${product.id}"><button type="button" class="kc-qty-dec">−</button><span class="kc-qty-val">${qty}</span><button type="button" class="kc-qty-inc">+</button></div>`;
            bindKcStepper(actions.querySelector(".kc-qty-stepper"));
        } else {
            this.textContent = "✓ Added!";
            this.classList.add("added");
            setTimeout(() => { this.textContent = "Add to Cart"; this.classList.remove("added"); }, 2000);
        }
    };

    const addBtn = card.querySelector(".add-to-cart");
    if (addBtn) addBtn.addEventListener("click", onAddClick);
    const existingStepper = card.querySelector(".kc-qty-stepper");
    if (existingStepper) bindKcStepper(existingStepper);

    return card;
}


/* =========================================================
   HOMEPAGE — LOAD PRODUCTS WITH FILTER TABS
========================================================= */
let allProducts = [];

async function loadProducts() {
    const grid = document.getElementById("productGrid");
    if (!grid) return;

    try {
        const activeSvc = (typeof window.getActiveService === "function") ? window.getActiveService() : "daily_essentials";
        const res = await fetch(`${API}/products?service_type=${encodeURIComponent(activeSvc)}&_t=${Date.now()}`, {
            cache: "no-store",
            headers: { "Cache-Control": "no-cache", "Pragma": "no-cache" }
        });
        if (!res.ok) throw new Error("API status " + res.status);
        const data = await res.json();
        allProducts = (data && Array.isArray(data.products))
            ? data.products.filter(p => String(p.service_type || "daily_essentials").toLowerCase() === activeSvc)
            : [];
        if (allProducts.length > 0) {
            renderProductGrid(allProducts, grid);
        } else {
            grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1">
                <div class="empty-icon">🌾</div>
                <h3>No products available right now</h3>
                <p>Check back soon for fresh farm produce.</p>
            </div>`;
        }
        setupFilterTabs();
    } catch (err) {
        console.warn("Product loading error:", err);
        allProducts = [];
        grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1">
            <div class="empty-icon">🌾</div>
            <h3>Unable to load products right now</h3>
            <p>Please check your connection and try again.</p>
            <button class="btn btn-secondary mt-2" onclick="loadProducts()" style="padding:8px 20px; font-weight:700;">🔄 Retry</button>
        </div>`;
    }
}

function renderProductGrid(products, grid) {
    grid.innerHTML = "";
    if (!products.length) {
        grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1">
            <div class="empty-icon">🌾</div>
            <h3>No products found</h3>
            <p>Try a different filter</p>
        </div>`;
        return;
    }
    products.forEach(p => grid.appendChild(buildProductCard(p)));
}

function setupFilterTabs() {
    document.querySelectorAll(".filter-tab").forEach(btn => {
        btn.onclick = () => {
            document.querySelectorAll(".filter-tab").forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            const filter = (btn.dataset.filter || "").toLowerCase().trim();
            const filterId = btn.dataset.catId ? String(btn.dataset.catId) : "";
            const filtered = filter === "all"
                ? allProducts
                : allProducts.filter(p => {
                    if (filterId && p.category_id !== undefined && p.category_id !== null && String(p.category_id) === filterId) {
                        return true;
                    }
                    const candidates = [p.category, p.category_name, p.category_display_name, p.category_slug, p.category_key]
                        .filter(Boolean)
                        .map(v => String(v).toLowerCase().trim());
                    return candidates.some(c => c === filter || c.includes(filter) || filter.includes(c));
                });
            renderProductGrid(filtered, document.getElementById("productGrid"));
        };
    });
}

function handleHomeProductSearch(query) {
    const q = (query || "").trim().toLowerCase();
    const grid = document.getElementById("productGrid");
    if (!grid) return;
    if (!q) {
        renderProductGrid(allProducts.slice(0, 16), grid);
        return;
    }
    const filtered = allProducts.filter(p => 
        p.name.toLowerCase().includes(q) || 
        (p.category && p.category.toLowerCase().includes(q)) ||
        (p.weight && p.weight.toLowerCase().includes(q))
    );
    renderProductGrid(filtered, grid);
}


/* =========================================================
   STATIC SAMPLE PRODUCTS (Official Thulirva Catalogue)
========================================================= */
function getSampleProducts() {
    return [
        { id: 1, name: "Fresh Cow Milk (500 ml)", category: "Milk", price: 44, weight: "500 ml", badge: "Fresh Supply", emoji: "🥛", image: "/assets/images/products/fresh_cow_milk.jpg" },
        { id: 2, name: "Fresh Cow Milk (1 Litre)", category: "Milk", price: 82, weight: "1 Litre", badge: "Everyday Pack", emoji: "🥛", image: "/assets/images/products/fresh_cow_milk.jpg" },
        { id: 3, name: "Fresh Cow Ghee", category: "Ghee", price: 1200, weight: "1 Litre", badge: "Traditional Ghee", emoji: "🧈", image: "/assets/images/products/pure_cow_ghee.jpg" },
        { id: 13, name: "Tomato (1 kg)", category: "Vegetables", price: 40, weight: "1 kg", badge: "Fresh", emoji: "🍅", image: "/assets/images/products/prod_vegetables_tomato.png" },
        { id: 14, name: "Onion (1 kg)", category: "Vegetables", price: 40, weight: "1 kg", badge: "Fresh", emoji: "🧅", image: "/assets/images/products/prod_vegetables_onion.png" },
        { id: 16, name: "Potato (1 kg)", category: "Vegetables", price: 35, weight: "1 kg", badge: "Fresh", emoji: "🥔", image: "/assets/images/products/prod_vegetables_potato.png" },
        { id: 48, name: "Arai Keerai (1 bunch)", category: "Leafy Greens", price: 15, weight: "1 bunch", badge: "Daily Keerai", emoji: "🥬", image: "/assets/images/products/prod_leafy_greens_arai_keerai.png" },
        { id: 62, name: "Banana (1 kg)", category: "Fresh Fruits", price: 50, weight: "1 kg", badge: "Juicy & Fresh", emoji: "🍌", image: "/assets/images/products/prod_fruits_banana.png" },
        { id: 63, name: "Apple (1 kg)", category: "Fresh Fruits", price: 180, weight: "1 kg", badge: "Juicy & Fresh", emoji: "🍎", image: "/assets/images/products/prod_fruits_apple.png" },
        { id: 80, name: "Rice (1 kg)", category: "Groceries", price: 70, weight: "1 kg", badge: "Purity Assured", emoji: "🌾", image: "/assets/images/products/prod_groceries_rice.png" },
        { id: 81, name: "Ponni Rice (1 kg)", category: "Groceries", price: 65, weight: "1 kg", badge: "Purity Assured", emoji: "🌾", image: "/assets/images/products/prod_groceries_ponni_rice.png" },
        { id: 83, name: "Toor Dal (1 kg)", category: "Groceries", price: 150, weight: "1 kg", badge: "Purity Assured", emoji: "🌾", image: "/assets/images/products/prod_groceries_toor_dal.png" },
        { id: 105, name: "Bread (1 pack)", category: "Daily Essentials", price: 40, weight: "1 pack", badge: "Morning Delivery", emoji: "🍞", image: "/assets/images/products/prod_daily_essentials_bread.png" },
        { id: 108, name: "Curd (500 g)", category: "Daily Essentials", price: 40, weight: "500 g", badge: "Daily Fresh", emoji: "🥣", image: "/assets/images/products/prod_daily_essentials_curd.png" }
    ];
}


/* =========================================================
   WISHLIST TOGGLE
========================================================= */
function toggleWishlist(btn) {
    btn.classList.toggle("active");
    btn.textContent = btn.classList.contains("active") ? "♥" : "♡";
    const msg = btn.classList.contains("active") ? "❤️ Added to wishlist!" : "💔 Removed from wishlist";
    showToast(msg);
}


/* Newsletter feature removed cleanly across storefront */


/* =========================================================
   ORDER PLACEMENT
========================================================= */
function placeOrder() {
    const cart = getCart();
    if (!cart.length) { showToast("⚠️ Your cart is empty!"); return; }
    showToast("🎉 Order placed successfully! We will contact you soon.");
    saveCart([]);
    setTimeout(() => window.location.href = "../index.html", 2500);
}


/* =========================================================
   OFFERS & PROMO CODES DRAWER & ANNOUNCEMENTS
========================================================= */
let activeCouponsCache = [];

async function initOffersDrawer() {
    // Only inject if not already present
    if (document.getElementById("offersFloatingBtn")) return;

    // 1. Floating Offers Button (Desktop) & Mobile Floating Cart Button (Bottom-Right)
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "offers-floating-btn";
    btn.id = "offersFloatingBtn";
    btn.onclick = toggleOffersDrawer;
    btn.innerHTML = `🎟️ Offers <span class="offers-badge-pulse">NEW</span>`;
    document.body.appendChild(btn);

    if (!document.getElementById("thFloatingCartWrap")) {
        const isPages = window.location.pathname.includes("/pages/");
        const cartHref = isPages ? "cart.html" : "pages/cart.html";
        const wrap = document.createElement("div");
        wrap.className = "th-floating-cart";
        wrap.id = "thFloatingCartWrap";
        wrap.setAttribute("aria-live", "polite");
        wrap.innerHTML = `
            <div class="th-cart-summary" id="thCartSummary" role="dialog" aria-label="Thulirva Cart Summary" hidden>
                <div class="th-cart-summary-head">
                    <span class="th-cart-summary-title">Thulirva Cart</span>
                    <button type="button" class="th-cart-summary-close" id="thCartSummaryClose" aria-label="Collapse cart summary">✕</button>
                </div>
                <div class="th-cart-summary-row">
                    <span id="thFloatSummaryCount">0 items</span>
                    <strong id="thFloatSubtotal">₹0</strong>
                </div>
                <a href="${cartHref}" class="th-cart-summary-cta" id="thCartSummaryViewBtn">View Cart →</a>
            </div>
            <button type="button" class="th-float-cart-btn" id="mobileFloatingCartBtn" aria-label="Open Cart Summary" aria-expanded="false" aria-controls="thCartSummary">
                ${TH_LUCIDE.cart}
                <span class="mobile-floating-cart-count" id="thFloatCartBadge">0</span>
            </button>
        `;
        document.body.appendChild(wrap);

        const toggleBtn = document.getElementById("mobileFloatingCartBtn");
        const closeBtn = document.getElementById("thCartSummaryClose");
        const summary = document.getElementById("thCartSummary");
        const setExpanded = (open) => {
            wrap.classList.toggle("is-expanded", open);
            if (summary) summary.hidden = !open;
            if (toggleBtn) toggleBtn.setAttribute("aria-expanded", open ? "true" : "false");
        };
        window.__thCollapseFloatingCart = () => setExpanded(false);
        toggleBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            setExpanded(!wrap.classList.contains("is-expanded"));
        });
        closeBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            setExpanded(false);
        });
        document.getElementById("thCartSummaryViewBtn").addEventListener("click", () => setExpanded(false));
        document.addEventListener("click", (e) => {
            if (!wrap.contains(e.target)) setExpanded(false);
        });
        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape") setExpanded(false);
        });
        ["pagehide", "popstate", "hashchange"].forEach(evt => {
            window.addEventListener(evt, () => setExpanded(false));
        });
        updateCartCount();
    }

    // 2. Backdrop & Drawer
    const backdrop = document.createElement("div");
    backdrop.className = "offers-drawer-backdrop";
    backdrop.id = "offersDrawerBackdrop";
    backdrop.onclick = toggleOffersDrawer;
    document.body.appendChild(backdrop);

    const drawer = document.createElement("div");
    drawer.className = "offers-drawer";
    drawer.id = "offersDrawer";
    drawer.innerHTML = `
        <div class="offers-drawer-header">
            <h3>🎁 Pure Farm Offers &amp; Promo Codes</h3>
            <button type="button" class="offers-drawer-close" onclick="toggleOffersDrawer()">✕</button>
        </div>
        <div style="background:#eaf2e4; padding:10px 18px; border-bottom:1px solid #c8dbbf; font-size:12px; color:#1a4a2e; display:flex; align-items:center; gap:8px;">
            <span>📢</span>
            <span>Apply promo codes at checkout to get instant discounts!</span>
        </div>
        <div class="offers-drawer-body" id="offersDrawerBody">
            <div style="text-align:center; padding:30px 10px; color:var(--text-muted);">
                <div class="loading"></div>
                <p style="margin-top:10px; font-size:13px;">Fetching latest farm offers...</p>
            </div>
        </div>
    `;
    document.body.appendChild(drawer);

    await loadOffersDrawerCoupons();
}

async function loadOffersDrawerCoupons() {
    const body = document.getElementById("offersDrawerBody");
    if (!body) return;

    activeCouponsCache = [];
    try {
        const res = await fetch(`/api/coupons?_t=${Date.now()}`, { cache: "no-store" });
        if (res.ok) {
            const data = await res.json();
            if (Array.isArray(data.coupons)) {
                activeCouponsCache = data.coupons.filter(c => c.status === "active");
            }
        }
    } catch {}

    // Remove any previous promo pill before re-evaluating active coupons
    document.querySelectorAll(".announcement-content .promo-announcement-pill").forEach(el => el.remove());

    if (!activeCouponsCache.length) {
        body.innerHTML = `<div style="text-align:center; padding:32px 16px; color:var(--text-muted); font-size:13px;">No active promo codes available right now.</div>`;
        return;
    }

    // Render coupons in drawer
    body.innerHTML = activeCouponsCache.map(c => {
        const discType = c.discount_type || c.type || 'percent';
        const discVal = c.discount_value !== undefined ? c.discount_value : (c.value || 0);
        const discBadge = discType === 'percent' ? `${discVal}% OFF` : `₹${discVal} OFF`;
        return `
            <div class="offer-coupon-card">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                    <span style="background:#eaf2e4; color:#1a4a2e; font-size:11px; font-weight:800; padding:3px 10px; border-radius:20px; border:1px solid #c8dbbf; text-transform:uppercase;">
                        🏷️ ${discBadge}
                    </span>
                    <span style="font-size:11px; color:#c67d0a; font-weight:700;">
                        ${c.min_order ? 'Min ₹' + c.min_order : 'No Min Order'}
                    </span>
                </div>
                <div style="font-size:13px; font-weight:700; color:var(--text-dark); margin-bottom:4px;">
                    ${c.description || 'Exclusive fresh discount'}
                </div>
                ${c.expiry_date ? `<div style="font-size:11px; color:var(--text-muted); margin-bottom:8px;">Valid till: ${c.expiry_date}</div>` : ''}
                <div style="display:flex; justify-content:space-between; align-items:center; background:#f5f7f2; border:1px dashed #c8dbbf; border-radius:8px; padding:6px 10px; margin-top:8px;">
                    <span style="font-family:monospace; font-size:14px; font-weight:800; color:var(--forest-green); letter-spacing:1px;">
                        ${c.code}
                    </span>
                    <button type="button" onclick="copyOfferCode('${c.code}', ${discVal})" style="background:var(--forest-green); color:#e5c97a; border:none; border-radius:6px; padding:5px 12px; font-size:11.5px; font-weight:700; cursor:pointer;">
                        📋 Copy Code
                    </button>
                </div>
            </div>
        `;
    }).join("");

    // Also update announcement bar with top coupon if present
    const topCoupon = activeCouponsCache[0];
    if (topCoupon) {
        const topType = topCoupon.discount_type || topCoupon.type || 'percent';
        const topVal = topCoupon.discount_value !== undefined ? topCoupon.discount_value : (topCoupon.value || 0);
        const topDiscText = topType === 'percent' ? `${topVal}%` : `₹${topVal}`;
        document.querySelectorAll(".announcement-content").forEach(bar => {
            if (!bar.querySelector(".promo-announcement-pill")) {
                const span = document.createElement("span");
                span.className = "promo-announcement-pill";
                span.style.cssText = "background:rgba(229,201,122,0.25); border:1px solid #e5c97a; padding:2px 8px; border-radius:12px; cursor:pointer;";
                span.onclick = toggleOffersDrawer;
                span.innerHTML = `🎟️ Use Code <b>${topCoupon.code}</b> for ${topDiscText} OFF!`;
                bar.appendChild(span);
            }
        });
    }
}

function toggleOffersDrawer() {
    const backdrop = document.getElementById("offersDrawerBackdrop");
    const drawer = document.getElementById("offersDrawer");
    if (!backdrop || !drawer) return;

    const isActive = drawer.classList.contains("active");
    if (isActive) {
        drawer.classList.remove("active");
        backdrop.classList.remove("active");
    } else {
        drawer.classList.add("active");
        backdrop.classList.add("active");
    }
}

function copyOfferCode(code, discVal) {
    navigator.clipboard.writeText(code).then(() => {
        showToast(`✓ Code ${code} copied to clipboard!`);
    }).catch(() => {
        showToast(`Code: ${code}`);
    });

    // Save in session so checkout or cart auto-fills
    try {
        sessionStorage.setItem("thulirva_applied_coupon", JSON.stringify({ code: code }));
    } catch {}

    // If on checkout page, immediately apply it
    if (typeof applyCheckoutPromo === 'function') {
        const input = document.getElementById("checkoutPromoInput");
        if (input) input.value = code;
        applyCheckoutPromo(code);
    }
    // If on cart page, immediately apply it
    if (typeof applyCoupon === 'function') {
        const input = document.getElementById("couponInput");
        if (input) input.value = code;
        applyCoupon(code);
    }
    // If on subscription page or modal, set it
    const subPromoInput = document.getElementById("subPromoCodeInput") || document.getElementById("subPagePromoInput");
    if (subPromoInput) {
        subPromoInput.value = code;
        if (typeof applySubPromoCode === 'function') applySubPromoCode();
        if (typeof applySubPagePromo === 'function') applySubPagePromo();
    }

    setTimeout(() => {
        toggleOffersDrawer();
    }, 600);
}

/* =========================================================
   DYNAMIC ACTIVE ANNOUNCEMENTS SYSTEM
========================================================= */
async function loadActiveAnnouncements() {
    const topBarContainer = document.getElementById("announcementTopBar");
    const heroContainer = document.getElementById("announcementHeroBanner");

    try {
        const res = await fetch(`/api/announcements/active?service_type=daily_essentials&_t=${Date.now()}`, {
            cache: "no-store",
            headers: { "Cache-Control": "no-cache, no-store, must-revalidate" }
        });

        if (!res.ok) {
            if (topBarContainer) topBarContainer.innerHTML = "";
            if (heroContainer) heroContainer.innerHTML = "";
            return;
        }

        const data = await res.json();
        const list = (data.success && Array.isArray(data.announcements) ? data.announcements : [])
            .filter(a => {
                const svc = String(a.service_type || "").toLowerCase().trim();
                return !svc || svc === "all" || svc === "daily_essentials" || svc === "dairy_agro" || svc === "dairy" || svc === "thulirva";
            });

        // When all announcements are disabled or expired, immediately purge all banners
        if (!list.length) {
            if (topBarContainer) topBarContainer.innerHTML = "";
            if (heroContainer) heroContainer.innerHTML = "";
            return;
        }

        // 1. Top bar sticky announcement
        const topBarAnn = list.find(a => (a.position === "top_bar" || a.position === "all") && (a.is_active === true || a.is_active === "true"));
        if (topBarContainer) {
            if (topBarAnn) {
                topBarContainer.innerHTML = `
                    <div style="background:${topBarAnn.bg_color || '#1B4332'}; color:${topBarAnn.text_color || '#ffffff'}; padding:8px 16px; font-size:12.5px; text-align:center; display:flex; justify-content:center; align-items:center; gap:12px; font-weight:600; border-bottom:1px solid rgba(229,201,122,0.3);">
                        ${topBarAnn.badge_text ? `<span style="background:${topBarAnn.accent_color || '#E5C97A'}; color:${topBarAnn.bg_color || '#1B4332'}; padding:2px 8px; border-radius:12px; font-size:10.5px; font-weight:800;">${topBarAnn.badge_text}</span>` : ''}
                        <span>${topBarAnn.title}</span>
                        ${topBarAnn.cta_text ? `<a href="${topBarAnn.cta_url || 'pages/shop.html'}" style="color:${topBarAnn.accent_color || '#E5C97A'}; text-decoration:underline; font-weight:700;">${topBarAnn.cta_text} &rarr;</a>` : ''}
                        <button onclick="this.parentElement.remove()" style="background:none; border:none; color:${topBarAnn.text_color || '#fff'}; cursor:pointer; font-size:14px; margin-left:12px; opacity:0.8;">✕</button>
                    </div>
                `;
            } else {
                topBarContainer.innerHTML = "";
            }
        }

        // 2. Homepage Hero Banner / Multi-Announcement Carousel
        const heroList = list.filter(a => (a.position === "homepage_hero" || a.position === "all") && (a.is_active === true || a.is_active === "true"));
        if (heroContainer) {
            if (!heroList.length) {
                heroContainer.innerHTML = "";
            } else if (heroList.length === 1) {
                const heroAnn = heroList[0];
                const rawImg = String(heroAnn.image_url || heroAnn.image || "").trim();
                const mediaHtml = rawImg
                    ? `<div style="flex:0 0 auto; width:min(220px, 100%); aspect-ratio:1/1; background:#FAF8F1; border-radius:14px; overflow:hidden; display:flex; align-items:center; justify-content:center; padding:6px; box-sizing:border-box; border:1px solid rgba(229,201,122,0.5);"><img src="${rawImg}" alt="${(heroAnn.title || 'Thulirva Banner').replace(/"/g, '&quot;')}" style="width:100%; height:100%; object-fit:contain; display:block;" onerror="this.onerror=null;this.src='/assets/images/thulirva_official_banner.png';"></div>`
                    : "";
                heroContainer.innerHTML = `
                    <div class="container" style="margin-top:16px; margin-bottom:16px;">
                        <div style="background:${heroAnn.bg_color || '#1B4332'}; color:${heroAnn.text_color || '#fff'}; border-radius:16px; padding:20px 24px; box-shadow:0 8px 24px rgba(27,67,50,0.2); display:flex; justify-content:space-between; align-items:center; gap:20px; flex-wrap:wrap; border:1.5px solid rgba(229,201,122,0.4); position:relative; overflow:hidden;">
                            <div style="flex:1; min-width:240px; z-index:2;">
                                ${heroAnn.badge_text ? `<span style="background:rgba(229,201,122,0.25); color:${heroAnn.accent_color || '#E5C97A'}; border:1px solid rgba(229,201,122,0.6); padding:4px 12px; border-radius:20px; font-size:11px; font-weight:800; letter-spacing:0.5px; display:inline-block; margin-bottom:10px;">${heroAnn.badge_text}</span>` : ''}
                                <h2 style="font-family:'Plus Jakarta Sans', 'Noto Sans Tamil', sans-serif; font-size:24px; font-weight:800; color:${heroAnn.text_color || '#fff'}; margin-bottom:6px; line-height:1.2;">
                                    ${heroAnn.title}
                                </h2>
                                <p style="font-size:14px; opacity:0.92; line-height:1.5; max-width:620px; color:${heroAnn.text_color || '#fff'};">
                                    ${heroAnn.description}
                                </p>
                                ${heroAnn.cta_text ? `
                                    <div style="margin-top:14px;">
                                        <a href="${heroAnn.cta_url || 'pages/shop.html'}" style="background:${heroAnn.accent_color || '#E5C97A'}; color:${heroAnn.bg_color || '#1B4332'}; font-weight:800; font-size:14px; padding:11px 22px; border-radius:10px; text-decoration:none; display:inline-block; box-shadow:0 4px 12px rgba(0,0,0,0.15); transition:transform 0.2s;" onmouseover="this.style.transform='scale(1.04)'" onmouseout="this.style.transform='none'">
                                            ${heroAnn.cta_text} &rarr;
                                        </a>
                                    </div>
                                ` : ''}
                            </div>
                            ${mediaHtml}
                        </div>
                    </div>
                `;
            } else {
                // Multi-announcement horizontal rotation
                window._activeHeroIndex = window._activeHeroIndex || 0;
                if (window._activeHeroIndex >= heroList.length) window._activeHeroIndex = 0;
                const heroAnn = heroList[window._activeHeroIndex];
                
                const dotsHtml = heroList.map((_, i) => `
                    <span style="display:inline-block; width:${i === window._activeHeroIndex ? '20px' : '6px'}; height:6px; border-radius:3px; background:${i === window._activeHeroIndex ? (heroAnn.accent_color || '#E5C97A') : 'rgba(255,255,255,0.4)'}; margin:0 3px; transition:all 0.3s ease; cursor:pointer;" onclick="window._activeHeroIndex=${i}; loadActiveAnnouncements();"></span>
                `).join("");

                const rawImgMulti = String(heroAnn.image_url || heroAnn.image || "").trim();
                const mediaHtmlMulti = rawImgMulti
                    ? `<div style="flex:0 0 auto; width:min(220px, 100%); aspect-ratio:1/1; background:#FAF8F1; border-radius:14px; overflow:hidden; display:flex; align-items:center; justify-content:center; padding:6px; box-sizing:border-box; border:1px solid rgba(229,201,122,0.5);"><img src="${rawImgMulti}" alt="${(heroAnn.title || 'Thulirva Banner').replace(/"/g, '&quot;')}" style="width:100%; height:100%; object-fit:contain; display:block;" onerror="this.onerror=null;this.src='/assets/images/thulirva_official_banner.png';"></div>`
                    : "";
                heroContainer.innerHTML = `
                    <div class="container" style="margin-top:16px; margin-bottom:16px;">
                        <div style="background:${heroAnn.bg_color || '#1B4332'}; color:${heroAnn.text_color || '#fff'}; border-radius:16px; padding:20px 24px; box-shadow:0 8px 24px rgba(27,67,50,0.2); display:flex; justify-content:space-between; align-items:center; gap:20px; flex-wrap:wrap; border:1.5px solid rgba(229,201,122,0.4); position:relative; overflow:hidden; transition:background 0.4s ease;">
                            <div style="flex:1; min-width:240px; z-index:2;">
                                ${heroAnn.badge_text ? `<span style="background:rgba(229,201,122,0.25); color:${heroAnn.accent_color || '#E5C97A'}; border:1px solid rgba(229,201,122,0.6); padding:4px 12px; border-radius:20px; font-size:11px; font-weight:800; letter-spacing:0.5px; display:inline-block; margin-bottom:10px;">${heroAnn.badge_text}</span>` : ''}
                                <h2 style="font-family:'Plus Jakarta Sans', 'Noto Sans Tamil', sans-serif; font-size:24px; font-weight:800; color:${heroAnn.text_color || '#fff'}; margin-bottom:6px; line-height:1.2;">
                                    ${heroAnn.title}
                                </h2>
                                <p style="font-size:14px; opacity:0.92; line-height:1.5; max-width:620px; color:${heroAnn.text_color || '#fff'};">
                                    ${heroAnn.description}
                                </p>
                                ${heroAnn.cta_text ? `
                                    <div style="margin-top:12px;">
                                        <a href="${heroAnn.cta_url || 'pages/shop.html'}" style="background:${heroAnn.accent_color || '#E5C97A'}; color:${heroAnn.bg_color || '#1B4332'}; font-weight:800; font-size:14px; padding:11px 22px; border-radius:10px; text-decoration:none; display:inline-block; box-shadow:0 4px 12px rgba(0,0,0,0.15); transition:transform 0.2s;" onmouseover="this.style.transform='scale(1.04)'" onmouseout="this.style.transform='none'">
                                            ${heroAnn.cta_text} &rarr;
                                        </a>
                                    </div>
                                ` : ''}
                                <div style="display:flex; align-items:center; margin-top:12px;">
                                    ${dotsHtml}
                                </div>
                            </div>
                            ${mediaHtmlMulti}
                        </div>
                    </div>
                `;

                if (!window._heroRotateTimer) {
                    window._heroRotateTimer = setInterval(() => {
                        window._activeHeroIndex = (window._activeHeroIndex + 1) % heroList.length;
                        loadActiveAnnouncements();
                    }, 5000);
                }
            }
        }
    } catch (_) {
        if (topBarContainer) topBarContainer.innerHTML = "";
        if (heroContainer) heroContainer.innerHTML = "";
    }
}

/* =========================================================
   DYNAMIC HOMEPAGE CATEGORIES SYNCHRONIZATION
========================================================= */
async function loadDynamicHomepageCategories() {
    const grid = document.querySelector(".category-grid");
    if (!grid) return;

    try {
        const activeSvc = (typeof window.getActiveService === "function") ? window.getActiveService() : "daily_essentials";
        const res = await fetch(`/api/categories?service_type=${encodeURIComponent(activeSvc)}&t=${Date.now()}`, { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (!data || !data.categories || !data.categories.length) return;

        const activeCats = data.categories.filter(c => c.is_active !== false);
        if (!activeCats.length) {
            grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1"><p>No categories available right now.</p></div>`;
            return;
        }

        const filterTabsWrap = document.querySelector(".product-filter-tabs");
        if (filterTabsWrap) {
            filterTabsWrap.innerHTML = `<button class="filter-tab active" data-filter="all">All</button>` +
                activeCats.map(c => {
                    const title = c.displayName || c.display_name || c.name;
                    const catId = c.id || c.category_id || "";
                    const safeName = String(c.name || "").replace(/"/g, "&quot;");
                    return `<button class="filter-tab" data-filter="${safeName}" data-cat-id="${catId}">${title}</button>`;
                }).join("");
            setupFilterTabs();
        }

        const isPages = window.location.pathname.includes("/pages/");
        const shopPrefix = isPages ? "shop.html" : "pages/shop.html";

        const brandTags = {
            "Milk": "THULIRVA PURE",
            "Ghee": "THULIRVA BILONA",
            "Paneer": "THULIRVA FRESH",
            "Curd": "THULIRVA NATURAL",
            "Oils": "THULIRVA WOOD PRESSED",
            "Masalas": "THULIRVA NATURAL",
            "Vegan": "THULIRVA VEGAN"
        };

        grid.innerHTML = activeCats.map(c => {
            const rawImg = c.category_image || c.website_image || c.image || "/assets/images/products/fresh_cow_milk.jpg";
            const tag = brandTags[c.name] || (c.category_icon ? `${c.category_icon} THULIRVA` : "THULIRVA FRESH");
            const title = c.displayName || c.display_name || c.name;
            const desc = c.category_description || c.description || "";
            const slug = encodeURIComponent(c.name);
            const cacheBustImg = rawImg.includes("?") 
                ? `${rawImg}&v=${encodeURIComponent(c.updated_at || Date.now())}` 
                : `${rawImg}?v=${encodeURIComponent(c.updated_at || Date.now())}`;

            return `
                <a href="${shopPrefix}?category=${slug}" class="category-card">
                    <div class="category-card-img-wrap">
                        <img src="${cacheBustImg}" alt="THULIRVA ${title}" onerror="this.onerror=null;this.src='/assets/images/products/fresh_cow_milk.jpg';">
                        <span class="category-brand-tag">${tag}</span>
                    </div>
                    <div class="category-content" style="padding:14px 16px;">
                        <h3>${title}</h3>
                        ${desc ? `<span>${desc}</span>` : `<span>Fresh &amp; Direct</span>`}
                        ${Number(c.itemCount) > 0 ? `<small class="category-item-count">${c.itemCount} item${Number(c.itemCount) !== 1 ? "s" : ""}</small>` : ""}
                    </div>
                </a>
            `;
        }).join("");
    } catch (_) {}
}

/* =========================================================
   CONTINUOUS ANIMATED MARQUEE SYSTEM
========================================================= */
function initContinuousMarquee() {
    const bars = document.querySelectorAll(".announcement-bar");
    if (!bars.length) return;

    const items = [
        "🌿 Pure by Nature, Made for You!",
        "🌾 Fresh",
        "✨ Quality Products",
        "🌱 Natural Goodness",
        "✕ No Preservatives",
        "🚚 Morning Doorstep Delivery",
        "📞 Support: 93606 71533"
    ];

    const groupHtml = items.map(it => `
        <span class="announcement-marquee-item">${it}</span>
        <span class="announcement-marquee-sep">•</span>
    `).join("");

    bars.forEach(bar => {
        if (bar.querySelector(".announcement-marquee-track")) return;
        bar.innerHTML = `
            <div class="announcement-marquee-track">
                <div class="announcement-marquee-group">
                    ${groupHtml}
                </div>
                <div class="announcement-marquee-group" aria-hidden="true">
                    ${groupHtml}
                </div>
            </div>
        `;
    });
}

/* =========================================================
   WEBSITE NOTIFICATION CENTER (Bell + Dropdown + Real-time)
========================================================= */
let thulirvaNotifs = [];

function getLoggedInNotifIdentifier() {
    try {
        const raw = localStorage.getItem("thulirva_user") || localStorage.getItem("user");
        if (!raw) return null;
        const u = JSON.parse(raw);
        return u.id || u.email || u.phone || u.mobile || null;
    } catch {
        return null;
    }
}

function initNotificationCenter() {
    const actions = document.querySelector(".header-actions");
    if (!actions || document.getElementById("notifBellWrap")) return;

    const wrap = document.createElement("div");
    wrap.id = "notifBellWrap";
    wrap.className = "notif-bell-wrap";
    wrap.innerHTML = `
        <button type="button" class="header-icon notif-bell-btn" id="notifBellBtn" title="Notifications" aria-label="Notifications">
            ${TH_LUCIDE.bell}<span class="notif-badge" id="notifBadge" style="display:none;">0</span>
        </button>
        <div class="notif-dropdown" id="notifDropdown" style="display:none;">
            <div class="notif-dropdown-header">
                <strong>Notifications</strong>
                <button type="button" class="notif-mark-all-btn" id="notifMarkAllBtn">Mark all read</button>
            </div>
            <div class="notif-dropdown-list" id="notifDropdownList">
                <div class="notif-empty">Loading notifications...</div>
            </div>
            <div class="notif-dropdown-footer">
                <a href="${window.location.pathname.includes("/pages/") ? "account.html#notifications" : "pages/account.html#notifications"}">View All in Account &rarr;</a>
            </div>
        </div>
    `;

    const cartBtn = actions.querySelector(".cart-button");
    if (cartBtn) actions.insertBefore(wrap, cartBtn);
    else actions.appendChild(wrap);

    const btn = document.getElementById("notifBellBtn");
    const dd = document.getElementById("notifDropdown");
    const markAll = document.getElementById("notifMarkAllBtn");

    btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const isOpen = dd.style.display === "block";
        dd.style.display = isOpen ? "none" : "block";
        if (!isOpen) loadCustomerNotifications();
    });

    markAll.addEventListener("click", async (e) => {
        e.stopPropagation();
        await markAllNotificationsRead();
    });

    document.addEventListener("click", (e) => {
        if (!wrap.contains(e.target)) dd.style.display = "none";
    });

    loadCustomerNotifications();
}

async function loadCustomerNotifications() {
    const listEl = document.getElementById("notifDropdownList");
    const badgeEl = document.getElementById("notifBadge");
    if (!listEl || !badgeEl) return;

    const identifier = getLoggedInNotifIdentifier();
    if (!identifier) {
        badgeEl.style.display = "none";
        const loginHref = window.location.pathname.includes("/pages/") ? "login.html" : "pages/login.html";
        listEl.innerHTML = `<div class="notif-empty">Please <a href="${loginHref}" style="color:var(--forest-green);font-weight:700;">sign in</a> to view your order and subscription notifications.</div>`;
        return;
    }

    try {
        const res = await fetch(`${API}/notifications/user/${encodeURIComponent(identifier)}?_t=${Date.now()}`, { cache: "no-store" });
        const data = await res.json();
        thulirvaNotifs = Array.isArray(data.notifications) ? data.notifications : [];
        const unread = thulirvaNotifs.filter(n => !n.is_read).length;
        if (unread > 0) {
            badgeEl.textContent = unread > 99 ? "99+" : String(unread);
            badgeEl.style.display = "inline-flex";
        } else {
            badgeEl.style.display = "none";
        }

        if (!thulirvaNotifs.length) {
            listEl.innerHTML = `<div class="notif-empty">No notifications yet.</div>`;
            return;
        }

        const isPages = window.location.pathname.includes("/pages/");
        listEl.innerHTML = thulirvaNotifs.slice(0, 15).map(n => {
            const when = n.created_at ? new Date(n.created_at).toLocaleString() : "";
            const isSub = String(n.type || "").includes("sub");
            const href = isSub
                ? (isPages ? "subscriptions.html" : "pages/subscriptions.html")
                : (isPages ? "orders.html" : "pages/orders.html");
            return `
                <a href="${href}" class="notif-item ${n.is_read ? "" : "unread"}" data-notif-id="${n.id}">
                    <div class="notif-item-title">${n.title || "THULIRVA Update"}</div>
                    <div class="notif-item-msg">${n.message || ""}</div>
                    ${when ? `<div class="notif-item-time">${when}</div>` : ""}
                </a>
            `;
        }).join("");

        listEl.querySelectorAll(".notif-item").forEach(el => {
            el.addEventListener("click", () => {
                const nid = el.dataset.notifId;
                if (nid) fetch(`${API}/notifications/${encodeURIComponent(nid)}/read`, { method: "PUT" }).catch(() => {});
            });
        });
    } catch {
        listEl.innerHTML = `<div class="notif-empty">Unable to load notifications right now.</div>`;
    }
}

async function markAllNotificationsRead() {
    const identifier = getLoggedInNotifIdentifier();
    if (!identifier) return;
    try {
        await fetch(`${API}/notifications/user/${encodeURIComponent(identifier)}/read-all`, { method: "PUT" });
        await loadCustomerNotifications();
    } catch (_) {}
}

/* =========================================================
   INIT & EVENT LISTENERS
========================================================= */
updateCartCount();
loadProducts();
initContinuousMarquee();
document.addEventListener("DOMContentLoaded", () => {
    initContinuousMarquee();
    initOffersDrawer();
    initNotificationCenter();
    loadActiveAnnouncements();
    loadDynamicHomepageCategories();
    if (!document.getElementById("thulirvaAiScript")) {
        const s = document.createElement("script");
        s.id = "thulirvaAiScript";
        const isPages = window.location.pathname.includes("/pages/");
        s.src = (isPages ? "../js/ai-assistant.js?v=20261203" : "js/ai-assistant.js?v=20261203");
        document.body.appendChild(s);
    }
});

// Real-time synchronization
if (typeof io !== "undefined") {
    try {
        const socket = io();
        socket.on("announcement:updated", () => loadActiveAnnouncements());
        socket.on("announcement:status", () => loadActiveAnnouncements());
        socket.on("announcement:deleted", () => loadActiveAnnouncements());
        socket.on("announcement:sync", () => loadActiveAnnouncements());
        socket.on("config:banner_updated", () => loadActiveAnnouncements());
        socket.on("category:updated", () => {
            loadDynamicHomepageCategories();
            loadProducts();
        });
        socket.on("notification:new", () => loadCustomerNotifications());
        socket.on("order:updated", () => loadCustomerNotifications());
        socket.on("offers:updated", () => loadOffersDrawerCoupons());
    } catch (_) {}
}

// Window visibility and focus listeners
document.addEventListener("visibilitychange", () => {
    if (!document.hidden) loadCustomerNotifications();
    if (!document.hidden) {
        loadActiveAnnouncements();
        loadDynamicHomepageCategories();
    }
});
window.addEventListener("focus", () => {
    loadActiveAnnouncements();
    loadDynamicHomepageCategories();
});

window.addEventListener("thulirva:serviceChanged", () => {
    loadDynamicHomepageCategories();
    loadProducts();
});
