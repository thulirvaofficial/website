const CACHE_VERSION = "thulirva-kc-v2026-12-31g";
const SHELL_ASSETS = [
  "/",
  "/index.html",
  "/pages/shop.html",
  "/pages/cart.html",
  "/pages/checkout.html",
  "/pages/orders.html",
  "/pages/account.html",
  "/css/style.css",
  "/css/festive-engine.css",
  "/js/dual-service.js",
  "/js/festive-engine.js",
  "/js/main.js",
  "/kc/index.html",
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
  "/assets/images/kari_and_catch_logo.png"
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
  // Never cache API calls or admin routes
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/admin")) {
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
      .catch(() => caches.match(event.request).then((cached) => cached || caches.match(url.pathname)))
  );
});

self.addEventListener("push", (event) => {
  let data = { title: "THULIRVA", body: "You have a new order update.", url: "/pages/account.html" };
  try {
    if (event.data) data = { ...data, ...event.data.json() };
  } catch (_) {}

  event.waitUntil(
    self.registration.showNotification(data.title || "THULIRVA", {
      body: data.body || "",
      icon: data.icon || "/thulirva-favicon-192.png",
      badge: "/thulirva-favicon-192.png",
      data: data.data || { url: data.url || "/pages/account.html" }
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

