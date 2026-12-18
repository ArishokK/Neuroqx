/* Service Worker para uso 100% offline en GitHub Pages / Tablets (PWA) */
const CACHE_NAME = "atlas-mnio-v1";
const PRECACHE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./css/styles.css",
  "./js/data-clinical.js",
  "./js/simulators.js",
  "./js/app.js",
  "./assets/app-icon.svg",
  "./assets/ssep-pathway.jpg",
  "./assets/mep-pathway.jpg",
  "./assets/temg-pedicle.jpg",
  "./assets/femg-neurotonic.jpg",
  "./assets/special-tests.jpg",
  "./assets/special-subcortical.jpg",
  "./assets/special-lsr-late.jpg",
  "./assets/axial-1020-head.jpg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networkFetch = fetch(event.request)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});
