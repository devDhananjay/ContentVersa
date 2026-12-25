const STATIC_CACHE = "cv-static-v1";
const PAGES_CACHE = "cv-pages-v2";

const NEVER_CACHE_PREFIXES = [
  "/api/",
  "/admin",
  "/dashboard",
  "/moneyverse",
  "/auth",
  "/login",
  "/register",
  "/forgot-password",
  "/profile",
];

const OFFLINE_SAFE_TOOL_PREFIXES = [
  "/documentverse",
  "/languageverse",
  "/examverse",
  "/salaryverse",
  "/businessverse",
  "/gameverse",
  "/yojanaverse",
  "/travelverse",
  "/cyberverse",
  "/tools/lifestyle",
  "/tools/developer",
  "/tools/text",
  "/tools/docverse",
  "/tools/social",
  "/tools/media",
  "/tools/business",
  "/tools/education",
  "/tools/finance",
  "/tools/india",
];

function shouldNeverCache(pathname) {
  return NEVER_CACHE_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

function isOfflineSafePage(pathname) {
  return (
    pathname === "/" ||
    pathname === "/tools" ||
    OFFLINE_SAFE_TOOL_PREFIXES.some((prefix) => pathname.startsWith(prefix))
  );
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => cache.addAll(["/manifest.webmanifest"]))
      .catch(() => undefined)
  );
});

self.addEventListener("activate", (event) => {
  const keep = new Set([STATIC_CACHE, PAGES_CACHE]);
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.map((key) => {
            if (/^cv-(?:static|pages)-v\d+$/.test(key) && !keep.has(key)) return caches.delete(key);
            return Promise.resolve(false);
          })
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (shouldNeverCache(url.pathname)) return;

  // Static build assets & manifest: stale-while-revalidate
  if (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname === "/manifest.webmanifest" ||
    url.pathname.startsWith("/icons/")
  ) {
    event.respondWith(
      caches.open(STATIC_CACHE).then(async (cache) => {
        const cached = await cache.match(req);
        const networkPromise = fetch(req)
          .then((res) => {
            if (res && res.status === 200 && res.type === "basic") {
              cache.put(req, res.clone());
            }
            return res;
          })
          .catch(() => cached || Response.error());
        return cached || networkPromise;
      })
    );
    return;
  }

  // HTML navigations on safe client-side utility routes only
  if (req.mode === "navigate" && !url.search && isOfflineSafePage(url.pathname)) {
    event.respondWith(
      fetch(req)
        .then(async (res) => {
          const policy = res.headers.get("cache-control") || "";
          if (res.status === 200 && res.type === "basic" &&
              !res.redirected && /(?:^|,)\s*public\s*(?:,|$)/i.test(policy) &&
              !/\b(?:private|no-store|no-cache)\b/i.test(policy)) {
            const cache = await caches.open(PAGES_CACHE);
            await cache.put(req, res.clone()).catch(() => undefined);
          }
          return res;
        })
        .catch(async () => {
          const cached = await (await caches.open(PAGES_CACHE)).match(req);
          if (cached) return cached;
          return new Response(
            "<!doctype html><html lang='en'><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'><title>Offline — ContentVerse</title><style>body{font-family:system-ui,sans-serif;max-width:520px;margin:64px auto;padding:0 20px;color:#0f172a}a{color:#2563eb}</style></head><body><h1>You are offline</h1><p>This page needs a connection. Reconnect and reload to continue.</p><p><a href='/tools'>Browse tools</a></p></body></html>",
            {
              status: 503,
              headers: { "Content-Type": "text/html; charset=utf-8" },
            }
          );
        })
    );
  }
});
