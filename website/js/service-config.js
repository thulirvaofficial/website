/* ==========================================================================
   CENTRAL DUAL-SERVICE CONFIGURATION
   Authoritative registry for:
   - Thulirva (Dairy & Agro)
   - Kari & Catch (Meat & Seafood)
   ========================================================================== */
window.PLATFORM_SERVICES = {
    daily_essentials: {
        id: "daily_essentials",
        key: "thulirva",
        name: "Thulirva",
        shortName: "Thulirva",
        tagline: "Dairy & Agro",
        fullTitle: "Thulirva – Dairy & Agro",
        logo: "/assets/images/thulirva-favicon-512.png?v=20261228",
        emblem: "/assets/images/logo/thulirva_emblem.png?v=20261228",
        wordmark: "/assets/images/logo/thulirva_brand_logo.png?v=20261228",
        supportEmail: "support@thulirva.com",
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
            soft: "#EAF1E6",
            text: "#1E2A18"
        }
    },
    meat_seafood: {
        id: "meat_seafood",
        key: "kc",
        name: "Kari & Catch",
        shortName: "Kari & Catch",
        tagline: "QUALITY IN EVERY CUT",
        fullTitle: "Kari & Catch – QUALITY IN EVERY CUT",
        logo: "/assets/images/kari_and_catch_logo.png?v=20261231b",
        heroBanner: "/assets/images/banners/kc_hero_banner.jpg?v=20261228",
        supportEmail: "support@kariandcatch.com",
        homeUrl: "/kc/index.html",
        shopUrl: "/kc/shop.html",
        cartUrl: "/kc/cart.html",
        checkoutUrl: "/kc/checkout.html",
        aboutUrl: "/kc/about.html",
        contactUrl: "/kc/contact.html",
        accountUrl: "/kc/account.html",
        cartKey: "thulirva_cart_meat_seafood",
        theme: {
            primary: "#171717",
            secondary: "#080808",
            accent: "#D4A63D",
            accentLight: "#E8C66F",
            bg: "#FFFDF7",
            card: "#FFFFFF",
            text: "#171717"
        }
    }
};
