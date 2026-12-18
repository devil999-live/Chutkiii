/* =========================================================
   CHUTKIII — PWA Service Worker (Network-First + Offline Cache)
   ========================================================= */
const CACHE_NAME = "chutkiii-pwa-v1";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./memories.html",
  "./letters.html",
  "./timeline.html",
  "./surprise.html",
  "./css/glass.css",
  "./js/main.js",
  "./js/memories.js",
  "./manifest.json"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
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
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // Network-first so your edits show up right away, with offline cache fallback
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});