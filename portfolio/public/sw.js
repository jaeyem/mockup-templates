/*
 * StudioVertix offline fallback. Its only job: when a page can't load because the device has no
 * connection, show /offline instead of the browser's error. It keeps /offline and the stylesheets and
 * fonts that page uses, nothing else, and never answers a request the network can answer.
 * Registered in production only (components/service-worker.tsx).
 */
const CACHE = "sv-offline-v1";
const OFFLINE_URL = "/offline";

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      const response = await fetch(new Request(OFFLINE_URL, { cache: "reload" }));
      if (!response.ok) return;
      const html = await response.clone().text();
      await cache.put(OFFLINE_URL, response);
      // The offline page's own stylesheets and fonts, so it isn't shown unstyled.
      const assets = [...html.matchAll(/href="(\/_next\/static\/[^"]+\.(?:css|woff2))"/g)].map((m) => m[1]);
      await Promise.all([...new Set(assets)].map((url) => cache.add(url).catch(() => {})));
    })(),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)));
      if (self.registration.navigationPreload) await self.registration.navigationPreload.enable();
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  if (request.mode === "navigate") {
    // Keep the worker alive until the preload settles, even when the page is left or redirected before it
    // does: otherwise Chrome cancels it and logs a warning.
    event.waitUntil(event.preloadResponse.catch(() => {}));
    event.respondWith(
      (async () => {
        try {
          const preloaded = await event.preloadResponse;
          if (preloaded) return preloaded;
          return await fetch(request);
        } catch {
          const cache = await caches.open(CACHE);
          return (await cache.match(OFFLINE_URL)) || Response.error();
        }
      })(),
    );
    return;
  }

  // The offline page's stylesheets and fonts: from the network, or from the cache when there is none.
  const url = new URL(request.url);
  if (url.origin === self.location.origin && url.pathname.startsWith("/_next/static/")) {
    event.respondWith(
      fetch(request).catch(async () => (await caches.match(request)) || Response.error()),
    );
  }
});
