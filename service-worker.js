const CACHE_NAME = "calibracion-guiado-v29";
const APP_SHELL = [
  "./",
  "./index.html",
  "./tractor.png",
  "./images/new-holland-logo-2023.png",
  "./fonts/lato-regular.woff2",
  "./fonts/lato-bold.woff2",
  "./manifest.webmanifest",
  "./icons/apple-touch-icon.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key.startsWith("calibracion-guiado-") && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  const requestUrl = new URL(event.request.url);
  if (requestUrl.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) return cachedResponse;

      return fetch(event.request).catch((error) => {
        if (event.request.mode === "navigate") {
          return caches.match("./index.html").then((offlinePage) => {
            if (offlinePage) return offlinePage;
            throw error;
          });
        }

        throw error;
      });
    })
  );
});
