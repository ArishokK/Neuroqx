/* Service Worker inteligente para Atlas Clínico MNIO (GitHub Pages + Tablet PWA)
 * - version.json: siempre desde red (nunca en caché) para detectar actualizaciones al instante.
 * - HTML / CSS / JS: Network-First con respaldo offline inmediato.
 * - Láminas anatómicas (.jpg / .svg): Cache-First con refresco en segundo plano.
 */
const CACHE_NAME = "atlas-mnio-v1.5.1";
const PRECACHE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./css/styles.css",
  "./js/data-clinical.js",
  "./js/simulators.js",
  "./js/head3d.js",
  "./js/app.js",
  "./assets/app-icon.jpg",
  "./assets/app-icon-180.png",
  "./assets/app-icon-512.png",
  "./assets/ssep-pathway.jpg",
  "./assets/mep-pathway.jpg",
  "./assets/temg-pedicle.jpg",
  "./assets/femg-neurotonic.jpg",
  "./assets/special-phase.jpg",
  "./assets/special-subcortical.jpg",
  "./assets/special-baep.jpg",
  "./assets/special-bcr.jpg",
  "./assets/special-lsr.jpg",
  "./assets/special-late.jpg",
  "./assets/special-other.jpg",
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

self.addEventListener("message", (event) => {
  if (!event.data) return;
  if (event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
  if (event.data.type === "FORCE_REFRESH") {
    event.waitUntil(
      caches.keys().then((keys) => Promise.all(keys.map((k) => caches.delete(k))))
    );
  }
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // Nunca cachear version.json (siempre consulta red)
  if (url.pathname.endsWith("/version.json") || url.pathname.endsWith("version.json")) {
    event.respondWith(fetch(event.request, { cache: "no-store" }));
    return;
  }

  // Código (HTML/CSS/JS/manifest): Network-First para reflejar cambios enseguida
  const isCode = /\.(html|css|js|json)$/.test(url.pathname) || url.pathname.endsWith("/");
  if (isCode) {
    event.respondWith(
      fetch(event.request, { cache: "no-cache" })
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return res;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }

  // Láminas anatómicas y recursos estáticos: Cache-First con actualización en segundo plano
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
