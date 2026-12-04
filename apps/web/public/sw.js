const STATIC_CACHE = 'datashadow-static-v1';
const PUBLIC_REF_CACHE = 'datashadow-public-ref-v1';

const APP_SHELL_URLS = ['/', '/index.html', '/manifest.webmanifest', '/favicon.svg'];
const PUBLIC_API_ALLOWLIST = [
  '/api/v1/operations',
  '/api/v1/policies',
  '/api/v1/reference-catalog',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => cache.addAll(APP_SHELL_URLS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  const activeCaches = new Set([STATIC_CACHE, PUBLIC_REF_CACHE]);
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => !activeCaches.has(k)).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);

  // Never cache cross-origin requests, non-GET methods, compute payloads, or auth/account endpoints
  if (url.origin !== self.location.origin) return;
  if (req.method !== 'GET') return;
  if (
    url.pathname.startsWith('/api/v1/compute') ||
    url.pathname.startsWith('/api/v1/auth') ||
    url.pathname.startsWith('/api/v1/account')
  ) {
    return;
  }

  // Stale-while-revalidate / network-first for explicit public governance & reference endpoints
  if (PUBLIC_API_ALLOWLIST.includes(url.pathname)) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(PUBLIC_REF_CACHE).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  if (url.pathname.startsWith('/api/')) {
    return;
  }

  // App shell & static build assets (cache with network update; navigation falls back to /index.html)
  event.respondWith(
    caches.match(req).then((cached) => {
      const networkFetch = fetch(req)
        .then((res) => {
          if (res.ok && (url.pathname.startsWith('/assets/') || APP_SHELL_URLS.includes(url.pathname))) {
            const copy = res.clone();
            caches.open(STATIC_CACHE).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => cached || (req.mode === 'navigate' ? caches.match('/index.html') : undefined));

      return cached || networkFetch;
    })
  );
});
