/* TRESORSPIRITUEL — Service Worker PWA + Écoute Hors-ligne (Range 206) */
const SHELL_CACHE = "tresor-shell-v1";
const PAGES_CACHE = "tresor-pages-v1";
const AUDIO_CACHE = "tresor-audio-v1";

const PRECACHE_URLS = [
  "/",
  "/hors-ligne",
  "/manifest.webmanifest",
  "/icon-192.png",
  "/icon-512.png",
  "/apple-touch-icon.png",
  "/favicon.ico",
  "/logo.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) =>
        Promise.allSettled(PRECACHE_URLS.map((url) => cache.add(url)))
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter(
              (k) =>
                k !== SHELL_CACHE && k !== PAGES_CACHE && k !== AUDIO_CACHE
            )
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

/**
 * Sert un audio sauvegardé dans AUDIO_CACHE avec gestion complète des requêtes HTTP Range (206 Partial Content)
 * pour permettre la lecture et l'avance rapide 100 % hors-ligne sur Android et iOS.
 */
async function serveCachedAudio(request, cachedResponse) {
  const rangeHeader = request.headers.get("range");
  if (!rangeHeader) {
    return cachedResponse;
  }

  const buffer = await cachedResponse.arrayBuffer();
  const total = buffer.byteLength;
  const match = /bytes=(\d+)-(\d*)/.exec(rangeHeader);
  if (!match) {
    return new Response(buffer, {
      status: 200,
      headers: {
        "Content-Type":
          cachedResponse.headers.get("Content-Type") || "audio/mpeg",
        "Content-Length": String(total),
        "Accept-Ranges": "bytes",
      },
    });
  }

  const start = parseInt(match[1], 10);
  const end = match[2] ? Math.min(parseInt(match[2], 10), total - 1) : total - 1;

  if (start >= total || start > end) {
    return new Response(null, {
      status: 416,
      headers: { "Content-Range": `bytes */${total}` },
    });
  }

  const chunk = buffer.slice(start, end + 1);
  return new Response(chunk, {
    status: 206,
    statusText: "Partial Content",
    headers: {
      "Content-Type":
        cachedResponse.headers.get("Content-Type") || "audio/mpeg",
      "Content-Range": `bytes ${start}-${end}/${total}`,
      "Content-Length": String(chunk.byteLength),
      "Accept-Ranges": "bytes",
    },
  });
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Ne jamais mettre en cache l'administration
  if (url.pathname.startsWith("/admin")) return;

  // 1. Flux audio (/api/drive/stream/*) : sert d'abord la copie hors-ligne si enregistrée !
  if (url.pathname.startsWith("/api/drive/stream/")) {
    event.respondWith(
      (async () => {
        const audioCache = await caches.open(AUDIO_CACHE);
        const cached = await audioCache.match(url.pathname);
        if (cached) {
          return serveCachedAudio(request, cached);
        }
        return fetch(request);
      })()
    );
    return;
  }

  // Ne pas cacher les autres routes API (sauf /api/app-catalog)
  if (url.pathname.startsWith("/api/") && url.pathname !== "/api/app-catalog") {
    return;
  }

  // 2. Assets statiques (_next/static, images, icônes) : Cache-First
  if (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/images/") ||
    /\.(?:png|jpg|jpeg|webp|svg|ico|woff2?)$/i.test(url.pathname)
  ) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(SHELL_CACHE).then((c) => c.put(request, copy));
          }
          return res;
        });
      })
    );
    return;
  }

  // 3. Pages HTML et /api/app-catalog : Network-First avec fallback hors-ligne
  event.respondWith(
    (async () => {
      try {
        const fresh = await fetch(request);
        if (fresh && fresh.ok) {
          const copy = fresh.clone();
          caches.open(PAGES_CACHE).then((c) => c.put(request, copy));
        }
        return fresh;
      } catch {
        const cached =
          (await caches.match(request)) ||
          (await caches.match(url.pathname));
        if (cached) return cached;

        if (request.mode === "navigate") {
          const offlineFallback = await caches.match("/hors-ligne");
          if (offlineFallback) return offlineFallback;
        }
        return new Response("Contenu indisponible hors-ligne.", {
          status: 503,
          headers: { "Content-Type": "text/plain; charset=utf-8" },
        });
      }
    })()
  );
});
