const CACHE_NAME = "iesco-delivery-v10";

const FILES = [
  "./",
  "./index.html",
  "./app.js",
  "./ocr.js",
  "./signature.js",
  "./storage.js",
"./share.js",
"./deliveries.js",
  "./packages.js",
  "./manifest.json",
  "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(FILES))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(key =>
          key.startsWith("iesco-delivery-") &&
          key !== CACHE_NAME
        ).map(key => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;

  event.respondWith(
    fetch(event.request)
      .then(response => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME)
            .then(cache =>
              cache.put(event.request, copy)
            ).catch(() => {});
        }
        return response;
      })
      .catch(() =>
        caches.match(event.request)
          .then(cached => {
            if (cached) return cached;
            return new Response(
              "Recurso no disponible sin conexión",
              { status: 503 }
            );
          })
      )
  );
});
