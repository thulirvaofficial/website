/* =========================================================
   SHOP PAGE JAVASCRIPT
========================================================= */

let shopAllProducts = [];
let shopFilteredProducts = [];
let currentCat = "all";
let shopCategories = [];

async function initShop() {
    const grid = document.getElementById("shopGrid");
    const activeSvc = (typeof window.getActiveService === "function") ? window.getActiveService() : "daily_essentials";
    const heroTitle = document.querySelector(".shop-hero h1, .page-hero h1");
    const heroSub = document.querySelector(".shop-hero p, .page-hero p");
    if (heroTitle) {
        heroTitle.textContent = activeSvc === "meat_seafood" ? "Kari & Catch" : "Our Daily Essentials";
    }
    if (heroSub) {
        heroSub.textContent = activeSvc === "meat_seafood"
            ? "Fresh cuts, hygienically cleaned, and scheduled for your preferred delivery slot."
            : "Fresh. Natural. Pure.";
    }
    try {
        const [prodRes, catRes] = await Promise.all([
            fetch(`/api/products?service_type=${encodeURIComponent(activeSvc)}&t=${Date.now()}`, { cache: "no-store" }),
            fetch(`/api/categories?service_type=${encodeURIComponent(activeSvc)}&t=${Date.now()}`, { cache: "no-store" })
        ]);
        if (!prodRes.ok || !catRes.ok) {
            throw new Error("Failed to fetch catalog from server");
        }
        const prodData = await prodRes.json();
        const catData = await catRes.json();
        shopAllProducts = (prodData && Array.isArray(prodData.products))
            ? prodData.products.filter(p => String(p.service_type || "daily_essentials").toLowerCase() === activeSvc)
            : [];
        window.shopAllProducts = shopAllProducts;
        shopCategories = (catData && Array.isArray(catData.categories))
            ? catData.categories.filter(c => c.is_active !== false && String(c.service_type || "daily_essentials").toLowerCase() === activeSvc)
            : [];
    } catch (err) {
        console.error("Shop catalog load failed:", err);
        shopAllProducts = [];
        shopCategories = [];
        if (grid) {
            const isKc = activeSvc === "meat_seafood";
            grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1">
                <div class="empty-icon">${isKc ? "🐟" : "🌾"}</div>
                <h3>${isKc ? "Unable to load Kari &amp; Catch catalog" : "Unable to load products right now"}</h3>
                <p>Please check your connection and try again.</p>
                <button class="btn btn-primary mt-2" onclick="initShop()">🔄 Retry</button>
            </div>`;
        }
    }

    renderCategorySidebar();
    renderKcCategoryStrip(activeSvc);

    // Check URL param for category
    const params = new URLSearchParams(window.location.search);
    const cat = params.get("category");
    if (cat) filterShop(cat);
    else filterShop("all");

    updateCounts();
}

window.addEventListener("thulirva:serviceChanged", () => {
    currentCat = "all";
    initShop();
});

function normalizeCatStr(v) {
    return String(v || "").toLowerCase().replace(/_/g, " ").trim();
}

function matchesCategory(product, targetCat, catObj = null) {
    if (!targetCat || targetCat === "all") return true;
    if (catObj && catObj.id !== undefined && product.category_id !== undefined && product.category_id !== null) {
        if (String(product.category_id) === String(catObj.id)) return true;
    }
    const target = normalizeCatStr(targetCat);
    const candidates = [
        product.category,
        product.category_name,
        product.category_display_name,
        product.category_slug,
        product.category_key
    ].filter(Boolean).map(normalizeCatStr);

    if (catObj) {
        const catNames = [catObj.name, catObj.displayName, catObj.display_name, catObj.slug, catObj.category_key]
            .filter(Boolean).map(normalizeCatStr);
        if (candidates.some(c => catNames.includes(c))) return true;
    }
    if (target === "meat") {
        return candidates.some(c => c.includes("chicken") || c.includes("mutton") || c.includes("meat") || c.includes("lamb") || c.includes("goat"));
    }
    if (target === "seafood") {
        return candidates.some(c => c.includes("fish") || c.includes("prawn") || c.includes("crab") || c.includes("squid") || c.includes("seafood") || c.includes("shrimp"));
    }
    return candidates.some(c => c === target || c.includes(target) || target.includes(c));
}

function countProductsForCat(catKey, catObj = null) {
    if (!shopAllProducts || !shopAllProducts.length) return 0;
    return shopAllProducts.filter(p => matchesCategory(p, catKey, catObj)).length;
}

function renderKcCategoryStrip(activeSvc) {
    let stripWrap = document.getElementById("kcCategoryStripWrap");
    const grid = document.getElementById("shopGrid");
    if (!grid) return;

    if (activeSvc !== "meat_seafood") {
        if (stripWrap) stripWrap.remove();
        return;
    }

    if (!stripWrap) {
        stripWrap = document.createElement("div");
        stripWrap.id = "kcCategoryStripWrap";
        stripWrap.className = "kc-category-strip-wrap";
        grid.parentElement.insertBefore(stripWrap, grid);
    }

    const kcVisualCats = [
        { key: "Chicken", label: "Chicken", emoji: "🍗" },
        { key: "Mutton", label: "Mutton", emoji: "🥩" },
        { key: "Fish", label: "Fish", emoji: "🐟" },
        { key: "Prawns", label: "Prawns", emoji: "🦐" },
        { key: "Crab", label: "Crab", emoji: "🦀" },
        { key: "Squid", label: "Squid", emoji: "🦑" },
        { key: "Eggs", label: "Eggs", emoji: "🥚" }
    ];

    stripWrap.innerHTML = `
        <div class="kc-category-strip-title">
            <span>Browse by Cut &amp; Catch</span>
            <button type="button" onclick="filterShop('all')" style="background:none;border:none;color:#1E6870;font-size:12.5px;font-weight:600;cursor:pointer;">View All</button>
        </div>
        <div class="kc-category-strip">
            ${kcVisualCats.map(vc => {
                const apiCat = shopCategories.find(c =>
                    (c.name || "").toLowerCase().includes(vc.key.toLowerCase()) ||
                    (c.display_name || c.displayName || "").toLowerCase().includes(vc.key.toLowerCase())
                );
                const imgUrl = apiCat ? (apiCat.image || apiCat.image_url || "").trim() : "";
                const targetKey = apiCat ? apiCat.name : vc.key;
                const active = String(currentCat).toLowerCase() === String(targetKey).toLowerCase();
                return `
                    <div class="kc-cat-card ${active ? "active" : ""}" data-kc-strip="${targetKey}" onclick="filterShop('${String(targetKey).replace(/'/g, "\\'")}')">
                        <div class="kc-cat-thumb">
                            ${imgUrl ? `<img src="${imgUrl}" alt="${vc.label}" loading="lazy" onerror="this.parentElement.textContent='${vc.emoji}';">` : vc.emoji}
                        </div>
                        <span class="kc-cat-label">${vc.label}</span>
                    </div>
                `;
            }).join("")}
        </div>
    `;
}

function renderCategorySidebar() {
    const container = document.getElementById("shopCategoriesList");
    if (!container) return;

    let html = `<div class="sidebar-category ${currentCat === 'all' ? 'active' : ''}" data-cat="all">
        <div class="sidebar-cat-thumb">🛒</div>
        <span class="sidebar-cat-name">All Products</span>
        <span class="sidebar-cat-count" id="cnt-all">${shopAllProducts.length}</span>
    </div>`;

    shopCategories.forEach(c => {
        const catKey = c.name;
        const count = countProductsForCat(catKey, c);
        const emoji = c.emoji || c.category_icon || "🌾";
        const imgUrl = (c.image || c.image_url || "").trim();
        const title = c.displayName || c.display_name || c.name;
        const safeKey = String(catKey || "").replace(/"/g, "&quot;");
        const thumbHtml = imgUrl
            ? `<img src="${imgUrl}" alt="${title}" loading="lazy" onerror="this.parentElement.textContent='${emoji}';">`
            : emoji;
        html += `<div class="sidebar-category ${currentCat === catKey ? 'active' : ''}" data-cat="${safeKey}">
            <div class="sidebar-cat-thumb">${thumbHtml}</div>
            <span class="sidebar-cat-name">${title}</span>
            <span class="sidebar-cat-count" data-cat-count="${safeKey}">${count}</span>
        </div>`;
    });

    container.innerHTML = html;
    container.querySelectorAll(".sidebar-category").forEach(el => {
        el.addEventListener("click", () => filterShop(el.dataset.cat));
    });
}

function updateCounts() {
    const allEl = document.getElementById("cnt-all");
    if (allEl) allEl.textContent = shopAllProducts.length;

    const container = document.getElementById("shopCategoriesList");
    if (!container) return;
    shopCategories.forEach(c => {
        const badge = Array.from(container.querySelectorAll("[data-cat-count]"))
            .find(el => el.dataset.catCount === c.name);
        if (badge) {
            badge.textContent = countProductsForCat(c.name, c);
        }
    });
}

function filterShop(cat) {
    currentCat = cat;
    if (cat === "all") {
        shopFilteredProducts = [...shopAllProducts];
    } else {
        const catObj = shopCategories.find(c =>
            String(c.name || "").toLowerCase() === String(cat).toLowerCase() ||
            String(c.displayName || c.display_name || "").toLowerCase() === String(cat).toLowerCase() ||
            String(c.slug || c.category_key || "").toLowerCase() === String(cat).toLowerCase()
        ) || null;
        shopFilteredProducts = shopAllProducts.filter(p => matchesCategory(p, cat, catObj));
    }

    // Update sidebar active state & KC mobile/desktop tabs
    document.querySelectorAll(".sidebar-category").forEach(el => {
        el.classList.toggle("active", el.dataset.cat === cat);
    });
    document.querySelectorAll(".kc-mob-tab, .kc-desk-link[data-kc-cat], .kc-nav-cat[data-kc-cat]").forEach(el => {
        el.classList.toggle("active", (el.dataset.kcCat || "").toLowerCase() === String(cat).toLowerCase());
    });
    document.querySelectorAll(".kc-cat-card").forEach(el => {
        el.classList.toggle("active", (el.dataset.kcStrip || "").toLowerCase() === String(cat).toLowerCase());
    });

    const sort = document.getElementById("sortSelect");
    if (sort) sortProducts(sort.value);
    else renderShopGrid(shopFilteredProducts);
}

function sortProducts(val) {
    let sorted = [...shopFilteredProducts];
    if (val === "price-asc")  sorted.sort((a, b) => a.price - b.price);
    if (val === "price-desc") sorted.sort((a, b) => b.price - a.price);
    if (val === "name")       sorted.sort((a, b) => a.name.localeCompare(b.name));
    renderShopGrid(sorted);
}

function renderShopGrid(products) {
    const grid = document.getElementById("shopGrid");
    const count = document.getElementById("shopResultCount");
    if (!grid) return;

    if (count) count.textContent = `Showing ${products.length} product${products.length !== 1 ? "s" : ""}`;

    grid.innerHTML = "";
    if (!products.length) {
        const activeSvc = (typeof window.getActiveService === "function") ? window.getActiveService() : "daily_essentials";
        const isKc = activeSvc === "meat_seafood";
        grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1">
            <div class="empty-icon">${isKc ? "🥩" : "🌾"}</div>
            <h3>${isKc ? "No cuts available in this category" : "No products in this category"}</h3>
            <p>${isKc ? "Explore our fresh Chicken, Mutton, Fish, Prawns & Seafood pre-orders." : "Check back soon or browse other categories."}</p>
        </div>`;
        return;
    }
    products.forEach(p => grid.appendChild(buildProductCard(p, true)));
}

function handleShopSearch(query) {
    const q = (query || "").trim().toLowerCase();
    if (!q) {
        filterShop(currentCat);
        return;
    }
    const baseList = currentCat === "all" ? shopAllProducts : shopFilteredProducts;
    const filtered = baseList.filter(p => 
        p.name.toLowerCase().includes(q) || 
        (p.category && p.category.toLowerCase().includes(q)) ||
        (p.weight && p.weight.toLowerCase().includes(q))
    );
    renderShopGrid(filtered);
}

document.addEventListener("DOMContentLoaded", initShop);
