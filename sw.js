/*
 * subgrab service worker.
 * Precaches the app shell AND the ffmpeg engine on first visit, so the whole tool works
 * with no network afterwards. Bump CACHE_VERSION whenever you ship changes — the old
 * cache is deleted on activate, so updates roll out cleanly.
 */
const CACHE_VERSION = "v2";
const CACHE = `subgrab-${CACHE_VERSION}`;

// Everything needed to run fully offline. All same-origin (self-hosted).
const PRECACHE = [
  "./",
  "./index.html",
  "./manifest.json",
  "./lib/subparse.js",
  "./vendor/ffmpeg/index.js",
  "./vendor/ffmpeg/classes.js",
  "./vendor/ffmpeg/const.js",
  "./vendor/ffmpeg/errors.js",
  "./vendor/ffmpeg/types.js",
  "./vendor/ffmpeg/utils.js",
  "./vendor/ffmpeg/worker.js",
  "./vendor/util/index.js",
  "./vendor/util/const.js",
  "./vendor/util/errors.js",
  "./vendor/util/types.js",
  "./vendor/core/ffmpeg-core.js",
  "./vendor/core/ffmpeg-core.wasm",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-512-maskable.png",
  "./vendor/fonts/space-grotesk-v22-latin-regular.woff2",
  "./vendor/fonts/space-grotesk-v22-latin-500.woff2",
  "./vendor/fonts/space-grotesk-v22-latin-600.woff2",
  "./vendor/fonts/space-grotesk-v22-latin-700.woff2",
  "./vendor/fonts/jetbrains-mono-v24-latin-regular.woff2",
  "./vendor/fonts/jetbrains-mono-v24-latin-500.woff2",
  "./vendor/fonts/jetbrains-mono-v24-latin-600.woff2",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Ignore non-http(s) requests (e.g. chrome-extension://, data:, blob:). The Cache API
  // can't store them, and they come from browser extensions, not from this app.
  if (url.protocol !== "http:" && url.protocol !== "https:") return;

  if (url.origin === self.location.origin) {
    // The app shell (HTML) is the only thing that changes between deploys. Serve it
    // network-first so edits roll out on the next online visit without a CACHE_VERSION
    // bump; fall back to cache when offline. Everything else (the engine, fonts, icons)
    // is effectively immutable, so it stays cache-first for instant, offline-safe loads.
    const isShell =
      req.mode === "navigate" ||
      url.pathname === "/" ||
      url.pathname.endsWith("/index.html");

    if (isShell) {
      event.respondWith(
        fetch(req)
          .then((res) => {
            if (res && res.ok) {
              const copy = res.clone();
              caches.open(CACHE).then((c) => c.put("./index.html", copy));
            }
            return res;
          })
          .catch(() => caches.match(req).then((hit) => hit || caches.match("./index.html")))
      );
      return;
    }

    // Static assets: cache-first, fall back to network (and cache what we fetch).
    event.respondWith(
      caches.match(req).then((hit) => {
        if (hit) return hit;
        return fetch(req)
          .then((res) => {
            if (res && res.ok) {
              const copy = res.clone();
              caches.open(CACHE).then((c) => c.put(req, copy));
            }
            return res;
          })
          .catch(() => Response.error());
      })
    );
  } else {
    // Cross-origin: nothing is loaded cross-origin today (engine + fonts are self-hosted),
    // but keep a tolerant cache-first handler in case a future asset is added. If offline
    // and uncached, fail gracefully — the CSS has system-font fallbacks.
    event.respondWith(
      caches.match(req).then((hit) => {
        if (hit) return hit;
        return fetch(req)
          .then((res) => {
            if (res && (res.ok || res.type === "opaque")) {
              const copy = res.clone();
              caches.open(CACHE).then((c) => c.put(req, copy));
            }
            return res;
          })
          .catch(() => hit || Response.error());
      })
    );
  }
});