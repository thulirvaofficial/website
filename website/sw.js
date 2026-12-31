const CACHE_VERSION = "thulirva-kc-v2026-12-31k";
const SHELL_ASSETS = [
  "/",
  "/index.html",
  "/offline.html",
  "/pages/shop.html",
  "/pages/cart.html",
  "/pages/checkout.html",
  "/pages/orders.html",
  "/pages/account.html",
  "/pages/download-app.html",
  "/css/style.css",
  "/css/festive-engine.css",
  "/js/dual-service.js",
  "/js/festive-engine.js",
  "/js/smart-install.js",
  "/js/membership-benefits.js",
  "/js/main.js",
  "/kc/index.html",
  "/kc/download.html",
  "/kc/manifest.json",
  "/kc/shop.html",
  "/kc/product.html",
  "/kc/cart.html",
  "/kc/checkout.html",
  "/kc/account.html",
  "/kc/orders.html",
  "/kc/about.html",
  "/kc/contact.html",
  "/css/kc-theme.css",
  "/js/service-config.js",
  "/js/kc/kc-core.js",
  "/js/kc/kc-components.js",
  "/manifest.json",
  "/thulirva-favicon-192.png",
  "/thulirva-meat-favicon-192.png",
  "/assets/images/thulirva-favicon-512.png",
  "/assets/images/kari_and_catch_logo.png",
  "/assets/images/banners/kc_hero_banner.jpg",
  "/assets/images/products/kc_fresh_chicken.jpg",
  "/assets/images/products/kc_country_chicken.jpg",
  "/assets/images/products/kc_mutton.jpg",
  "/assets/images/products/kc_seer_fish.jpg",
  "/assets/images/products/kc_prawns.jpg",
  "/assets/images/products/kc_blue_crab.jpg",
  "/assets/images/products/kc_malabar_chicken_fry.jpg",
  "/assets/images/products/country_eggs.jpg",
  "/assets/images/products/white_eggs.jpg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) => cache.addAll(SHELL_ASSETS).catch(() => {}))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET") return;
  // Never cache API calls, admin routes, or dynamic uploaded product/category images
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/admin") || url.pathname.startsWith("/uploads/")) {
    return;
  }
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res && res.status === 200 && res.type === "basic") {
          const clone = res.clone();
          caches.open(CACHE_VERSION).then((c) => c.put(event.request, clone)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(event.request).then((cached) => {
        if (cached) return cached;
        if (event.request.mode === "navigate") return caches.match("/offline.html");
        return caches.match(url.pathname);
      }))
  );
});

self.addEventListener("push", (event) => {
  let data = { title: "THULIRVA", body: "You have a new order update.", url: "/pages/account.html" };
  try {
    if (event.data) data = { ...data, ...event.data.json() };
  } catch (_) {}
  const isKcPush = (data.data && data.data.service_type === "meat_seafood") || /kari\s*&\s*catch/i.test(data.title || "");
  const fallbackIcon = isKcPush ? "/thulirva-meat-favicon-192.png" : "/thulirva-favicon-192.png";
  const fallbackUrl = isKcPush ? "/kc/account.html" : "/pages/account.html";

  event.waitUntil(
    self.registration.showNotification(data.title || (isKcPush ? "Kari & Catch" : "THULIRVA"), {
      body: data.body || "",
      icon: data.icon || fallbackIcon,
      badge: data.badge || fallbackIcon,
      data: data.data || { url: data.url || fallbackUrl }
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || "/pages/account.html";
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if ("focus" in client) {
          client.navigate(targetUrl);
          return client.focus();
        }
      }
      return clients.openWindow(targetUrl);
    })
  );
});

