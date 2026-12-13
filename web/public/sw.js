/* EnergyIQ service worker: app shell cache + offline page.
   - Caches only same-origin GET static files (hashed build assets, icons, manifest, offline page).
   - NEVER caches /api/* or /.netlify/* (server functions, user data, AI answers) or any non-GET request.
   - Navigations go to the network; if the network fails, the precached /offline.html is served.
   Bump VERSION to invalidate old caches. */
const VERSION = "eiq-shell-v1";
const PRECACHE = ["/offline.html", "/offline.css", "/favicon.svg", "/manifest.webmanifest", "/icons/icon-192.png", "/icons/icon-512.png", "/icons/icon.svg"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(VERSION).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith("eiq-shell-") && k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

const isStatic = (url) => url.pathname.startsWith("/assets/") || url.pathname.startsWith("/icons/") || /\.(?:css|js|svg|png|webmanifest|woff2?|json|geojson)$/.test(url.pathname);

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/.netlify/")) return; // never cached: let the browser handle it

  if (req.mode === "navigate") {
    event.respondWith(fetch(req).catch(() => caches.match("/offline.html").then((r) => r || new Response("Offline", { status: 503, headers: { "Content-Type": "text/plain" } }))));
    return;
  }
  if (!isStatic(url)) return;
  // Hashed build assets are immutable: cache first. Other static files: network first, cache as the fallback.
  const hashed = url.pathname.startsWith("/assets/");
  event.respondWith(
    caches.match(req).then((hit) => {
      if (hit && hashed) return hit;
      return fetch(req).then((res) => {
        if (res.ok && res.type === "basic") { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
        return res;
      }).catch(() => hit || new Response("", { status: 504 }));
    }),
  );
});
