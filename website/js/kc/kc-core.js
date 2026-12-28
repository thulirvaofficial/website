/* ==========================================================================
   KARI & CATCH — ISOLATED CORE MODULE
   Maintains strict separation from Thulirva storefront & cart,
   while preserving the shared authenticated customer session.
   ========================================================================== */
(function () {
    const KC_SERVICE = "meat_seafood";
    const KC_CART_KEY = "thulirva_cart_meat_seafood";
    const KC_LOGO = "/assets/images/kari_and_catch_logo.png?v=20261228";
    const THULIRVA_LOGO = "/assets/images/thulirva-favicon-512.png?v=20261228";
    const KC_PHOTO_VER = "20261228";

    function resolveKcProductImage(raw, name, category) {
        const src = String(raw || "").trim();
        const isBadPlaceholder = !src || /kari_and_catch_logo|meat_seafood_logo|prod_daily_essentials_eggs|fresh_cow_milk|thulirva-favicon/i.test(src);
        if (!isBadPlaceholder) return normalizeImg(src);
        const hay = `${name || ""} ${category || ""}`.toLowerCase();
        if (hay.includes("white egg")) return `/assets/images/products/white_eggs.jpg?v=${KC_PHOTO_VER}`;
        if (hay.includes("country egg") || hay.includes("nattu kozhi mutta") || hay.includes("egg")) return `/assets/images/products/country_eggs.jpg?v=${KC_PHOTO_VER}`;
        if (hay.includes("malabar") || hay.includes("marinat") || hay.includes("fry pack") || hay.includes("ready-to-cook") || hay.includes("ready to cook")) return `/assets/images/products/kc_malabar_chicken_fry.jpg?v=${KC_PHOTO_VER}`;
        if (hay.includes("country chicken") || hay.includes("nattu kozhi")) return `/assets/images/products/kc_country_chicken.jpg?v=${KC_PHOTO_VER}`;
        if (hay.includes("chicken")) return `/assets/images/products/kc_fresh_chicken.jpg?v=${KC_PHOTO_VER}`;
        if (hay.includes("mutton") || hay.includes("goat") || hay.includes("lamb")) return `/assets/images/products/kc_mutton.jpg?v=${KC_PHOTO_VER}`;
        if (hay.includes("prawn") || hay.includes("shrimp")) return `/assets/images/products/kc_prawns.jpg?v=${KC_PHOTO_VER}`;
        if (hay.includes("crab") || hay.includes("nandu") || hay.includes("squid") || hay.includes("seafood")) return `/assets/images/products/kc_blue_crab.jpg?v=${KC_PHOTO_VER}`;
        if (hay.includes("seer") || hay.includes("vanjaram") || hay.includes("fish")) return `/assets/images/products/kc_seer_fish.jpg?v=${KC_PHOTO_VER}`;
        return `/assets/images/products/kc_fresh_chicken.jpg?v=${KC_PHOTO_VER}`;
    }

    function esc(str) {
        return String(str ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    function normalizeImg(raw, ver) {
        let src = String(raw || "").trim();
        if (!src) return "";
        if (src.startsWith("/images/meat_seafood_logo.png") || src.startsWith("/assets/images/meat_seafood_logo.png")) return KC_LOGO;
        if (!src.startsWith("http") && !src.startsWith("/") && !src.startsWith("data:")) {
            src = "/" + src.replace(/^\.\//, "");
        }
        if (ver && !src.startsWith("data:") && !src.includes("?v=")) {
            src += (src.includes("?") ? "&" : "?") + "v=" + encodeURIComponent(String(ver));
        }
        return src;
    }

    function getToken() {
        return localStorage.getItem("thulirva_token") || localStorage.getItem("token") || "";
    }

    function getUser() {
        try {
            const raw = localStorage.getItem("thulirva_user") || localStorage.getItem("user") || "";
            return raw ? JSON.parse(raw) : null;
        } catch (_) {
            return null;
        }
    }

    function getCart() {
        try {
            const parsed = JSON.parse(localStorage.getItem(KC_CART_KEY) || "[]");
            if (!Array.isArray(parsed)) return [];
            // Strict isolation: keep only KC meat_seafood items
            return parsed.filter(i => !i.service_type || i.service_type === KC_SERVICE);
        } catch (_) {
            return [];
        }
    }

    function saveCart(items) {
        const clean = (Array.isArray(items) ? items : []).map(i => ({ ...i, service_type: KC_SERVICE }));
        localStorage.setItem(KC_CART_KEY, JSON.stringify(clean));
        syncCartBadges();
        window.dispatchEvent(new CustomEvent("kc:cartChanged", { detail: { cart: clean } }));
    }

    function clearSession() {
        ["thulirva_token", "token", "thulirva_user", "user"].forEach(k => localStorage.removeItem(k));
    }

    async function ensureSession() {
        const tok = getToken();
        const cachedUser = getUser();
        if (!tok) {
            return { ok: false, user: null, token: "", reason: "missing_token" };
        }
        try {
            const res = await fetch("/api/auth/profile", {
                headers: { "Authorization": `Bearer ${tok}` },
                cache: "no-store"
            });
            if (res.status === 401) {
                clearSession();
                return { ok: false, user: null, token: "", reason: "invalid_token" };
            }
            if (res.ok) {
                const data = await res.json();
                if (data && data.success && data.user) {
                    const merged = { ...(cachedUser || {}), ...data.user };
                    localStorage.setItem("thulirva_user", JSON.stringify(merged));
                    localStorage.setItem("user", JSON.stringify(merged));
                    return { ok: true, user: merged, token: tok };
                }
            }
        } catch (_) {
            // Network offline: allow read from cached session without clearing it
            if (cachedUser) return { ok: true, user: cachedUser, token: tok, offline: true };
        }
        return cachedUser
            ? { ok: true, user: cachedUser, token: tok }
            : { ok: false, user: null, token: "", reason: "profile_unavailable" };
    }

    function addToCart(product, opts = {}) {
        const pSvc = String(product?.service_type || "").toLowerCase().trim();
        if (pSvc && pSvc !== KC_SERVICE && !["kc", "kari_and_catch"].includes(pSvc)) {
            toast("Only Kari & Catch products can be added to this cart.");
            return;
        }
        const cart = getCart();
        const cut = opts.cut_type || "";
        const cleaning = opts.cleaning_option || "";
        const qty = Math.max(1, Number(opts.quantity) || 1);
        const key = `${product.id}__${cut}__${cleaning}`;
        const existing = cart.find(i => (i._key || `${i.id}__${i.cut_type || ""}__${i.cleaning_option || ""}`) === key);
        if (existing) {
            existing.quantity = Number(existing.quantity || 1) + qty;
        } else {
            cart.push({
                _key: key,
                id: product.id,
                product_id: product.id,
                name: product.name,
                price: Number(product.price) || 0,
                weight: opts.weight || product.weight || "500 g",
                image: normalizeImg(product.image || product.image_url),
                category: product.category || product.category_name || "Meat & Seafood",
                quantity: qty,
                cut_type: cut,
                cleaning_option: cleaning,
                service_type: KC_SERVICE
            });
        }
        saveCart(cart);
        toast(`${product.name} added to Cart`);
    }

    function updateQty(itemKey, delta) {
        const cart = getCart();
        const idx = cart.findIndex(i => (i._key || `${i.id}__${i.cut_type || ""}__${i.cleaning_option || ""}`) === itemKey);
        if (idx === -1) return;
        const nextQty = Number(cart[idx].quantity || 1) + delta;
        if (nextQty <= 0) cart.splice(idx, 1);
        else cart[idx].quantity = nextQty;
        saveCart(cart);
    }

    function removeItem(itemKey) {
        const cart = getCart().filter(i => (i._key || `${i.id}__${i.cut_type || ""}__${i.cleaning_option || ""}`) !== itemKey);
        saveCart(cart);
    }

    function clearCart() {
        saveCart([]);
    }

    function getCartTotals() {
        const cart = getCart();
        const count = cart.reduce((s, i) => s + Number(i.quantity || 1), 0);
        const subtotal = cart.reduce((s, i) => s + (Number(i.price || 0) * Number(i.quantity || 1)), 0);
        const deliveryFee = subtotal === 0 || subtotal >= 500 ? 0 : 40;
        const total = subtotal + deliveryFee;
        return { count, subtotal, deliveryFee, total };
    }

    function syncCartBadges() {
        const { count, subtotal } = getCartTotals();
        document.querySelectorAll(".kc-js-cart-count").forEach(el => {
            el.textContent = count;
            if (el.dataset.hideZero === "true") {
                el.style.display = count > 0 ? "inline-flex" : "none";
            }
        });
        const bar = document.getElementById("kcBottomBar");
        const barCount = document.getElementById("kcBottomCount");
        const barTotal = document.getElementById("kcBottomTotal");
        const isCartOrCheckout = /\/(cart|checkout)\.html$/i.test(window.location.pathname);
        if (bar && count > 0 && !isCartOrCheckout) {
            document.body.classList.add("kc-has-cart");
            if (barCount) barCount.textContent = `${count} item${count !== 1 ? "s" : ""} in Cart`;
            if (barTotal) barTotal.textContent = `₹${Math.round(subtotal)}`;
        } else {
            document.body.classList.remove("kc-has-cart");
        }
    }

    function toast(msg) {
        let el = document.getElementById("kcToast");
        if (!el) {
            el = document.createElement("div");
            el.id = "kcToast";
            el.className = "kc-toast";
            document.body.appendChild(el);
        }
        el.textContent = msg;
        el.classList.add("show");
        clearTimeout(el._t);
        el._t = setTimeout(() => el.classList.remove("show"), 2200);
    }

    async function fetchProducts() {
        const res = await fetch(`/api/products?service_type=${KC_SERVICE}&_t=${Date.now()}`, { cache: "no-store" });
        if (!res.ok) throw new Error(`Catalog API ${res.status}`);
        const data = await res.json();
        return Array.isArray(data.products)
            ? data.products.filter(p => String(p.service_type || "").toLowerCase() === KC_SERVICE)
            : [];
    }

    async function fetchCategories() {
        const res = await fetch(`/api/categories?service_type=${KC_SERVICE}&_t=${Date.now()}`, { cache: "no-store" });
        if (!res.ok) throw new Error(`Categories API ${res.status}`);
        const data = await res.json();
        return Array.isArray(data.categories)
            ? data.categories.filter(c => c.is_active !== false && String(c.service_type || "").toLowerCase() === KC_SERVICE)
            : [];
    }

    async function fetchProductById(id) {
        const res = await fetch(`/api/products/${encodeURIComponent(id)}?service_type=${KC_SERVICE}&_t=${Date.now()}`, { cache: "no-store" });
        if (!res.ok) throw new Error(`Product API ${res.status}`);
        const data = await res.json();
        const product = data.product || null;
        if (product && String(product.service_type || "").toLowerCase() !== KC_SERVICE) {
            return null;
        }
        return product;
    }

    function matchesCategory(product, catKey) {
        if (!catKey || catKey === "all") return true;
        const t = String(catKey).toLowerCase().replace(/_/g, " ").trim();
        const cands = [
            product.category,
            product.category_name,
            product.category_display_name,
            product.category_slug,
            product.category_key
        ].filter(Boolean).map(v => String(v).toLowerCase().replace(/_/g, " ").trim());
        if (t === "meat") {
            return cands.some(c => c.includes("chicken") || c.includes("mutton") || c.includes("meat"));
        }
        if (t === "seafood") {
            return cands.some(c => c.includes("fish") || c.includes("prawn") || c.includes("crab") || c.includes("squid") || c.includes("seafood"));
        }
        return cands.some(c => c === t || c.includes(t) || t.includes(c));
    }

    window.KCCore = {
        KC_SERVICE,
        KC_CART_KEY,
        KC_LOGO,
        THULIRVA_LOGO,
        esc,
        normalizeImg,
        resolveKcProductImage,
        getToken,
        getUser,
        clearSession,
        ensureSession,
        getCart,
        saveCart,
        addToCart,
        updateQty,
        removeItem,
        clearCart,
        getCartTotals,
        syncCartBadges,
        toast,
        fetchProducts,
        fetchCategories,
        fetchProductById,
        matchesCategory
    };
})();

