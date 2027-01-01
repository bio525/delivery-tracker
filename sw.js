const CACHE = "delivery-tracker-v0.99.44";
const ASSETS = ["./", "./index.html", "./manifest.json", "./icon-192.png", "./icon-512.png", "./wxb-clear.jpg", "./wxb-partly.jpg", "./wxb-cloudy.jpg", "./wxb-rain.jpg", "./wxb-snow.jpg", "./wxb-storm.jpg"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;

  // Network-first for HTML / navigation / manifest.json so name & updates appear immediately
  if (e.request.mode === "navigate" || url.pathname.endsWith("/") || url.pathname.endsWith("/index.html") || url.pathname.endsWith("/manifest.json") || url.pathname.endsWith("/notice.json")) {
    e.respondWith(
      fetch(e.request, { cache: "no-cache" })
        .then(res => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then(c => c.put(e.request, copy));
          }
          return res;
        })
        .catch(() => caches.match(e.request).then(r => r || caches.match("./index.html")))
    );
    return;
  }

  // Cache-first for static icons/manifest
  e.respondWith(
    caches.match(e.request).then(res => res || fetch(e.request).catch(() => caches.match("./index.html")))
  );
});
