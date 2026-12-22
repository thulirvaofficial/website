/* ==========================================================================
   CENTRAL DUAL-SERVICE CONFIGURATION
   Authoritative registry for Thulirva (Agro & Dairy) and KC (Meat & Seafood).
   ========================================================================== */
window.PLATFORM_SERVICES = {
    daily_essentials: {
        id: "daily_essentials",
        key: "thulirva",
        name: "Thulirva",
        shortName: "Thulirva",
        tagline: "Dairy & Agro",
        fullTitle: "Thulirva – Agro & Dairy",
        logo: "/assets/images/thulirva-favicon-512.png?v=20261221",
        homeUrl: "/index.html",
        shopUrl: "/pages/shop.html",
        cartUrl: "/pages/cart.html",
        checkoutUrl: "/pages/checkout.html",
        aboutUrl: "/pages/about.html",
        contactUrl: "/pages/contact.html",
        accountUrl: "/pages/account.html",
        cartKey: "thulirva_cart_daily_essentials",
        theme: {
            primary: "#174B36",
            dark: "#0F3320",
            accent: "#D6B45C",
            bg: "#F8F7EE",
            soft: "#EAF1E6"
        },
        mobileBottomNav: [
            { id: "home", label: "Home", icon: "🏠", href: "/index.html" },
            { id: "categories", label: "Categories", icon: "🗂️", href: "/pages/shop.html" },
            { id: "search", label: "Search", icon: "🔍", href: "/pages/shop.html#search" },
            { id: "orders", label: "Orders", icon: "📦", href: "/pages/account.html#orders" },
            { id: "account", label: "Account", icon: "👤", href: "/pages/account.html" }
        ]
    },
    meat_seafood: {
        id: "meat_seafood",
        key: "kc",
        name: "KC Meat & Seafood",
        shortName: "KC Meat",
        tagline: "Meat & Seafood",
        fullTitle: "KC Meat & Seafood – Fresh Cuts & Pre-Order",
        logo: "/assets/images/meat_seafood_logo.png?v=20261222",
        homeUrl: "/kc/index.html",
        shopUrl: "/kc/shop.html",
        cartUrl: "/kc/cart.html",
        checkoutUrl: "/kc/checkout.html",
        aboutUrl: "/kc/about.html",
        contactUrl: "/kc/contact.html",
        accountUrl: "/kc/account.html",
        cartKey: "thulirva_cart_meat_seafood",
        theme: {
            primary: "#123F46",
            dark: "#0B2A2F",
            ocean: "#1B6175",
            accent: "#D6A85F",
            bg: "#F4F7F7",
            soft: "#E8F1F2"
        },
        mobileBottomNav: [
            { id: "home", label: "Home", icon: "🏠", href: "/kc/index.html" },
            { id: "categories", label: "Categories", icon: "🥩", href: "/kc/shop.html" },
            { id: "search", label: "Search", icon: "🔍", href: "/kc/shop.html#search" },
            { id: "orders", label: "Orders", icon: "📦", href: "/kc/account.html" },
            { id: "account", label: "Account", icon: "👤", href: "/kc/account.html" }
        ]
    }
};

