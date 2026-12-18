const CACHE_VERSION = /*__CACHE_VERSION__*/'dev';
const STATIC_CACHE = `estatehub-admin-static-${CACHE_VERSION}`;
const PRECACHE_ASSETS = /*__PRECACHE_ASSETS__*/[];

const FALLBACK_ASSETS = [
  '/admin/',
  '/admin/index.html',
  '/admin/manifest.webmanifest',
  '/admin/icons/icon-192.png',
  '/admin/icons/icon-512.png',
];

self.addEventListener('install', (event) => {
  const urlsToCache = Array.from(new Set([...FALLBACK_ASSETS, ...PRECACHE_ASSETS]));
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) =>
      Promise.allSettled(urlsToCache.map((url) => cache.add(url)))
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key.startsWith('estatehub-admin-') && key !== STATIC_CACHE)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (!url.pathname.startsWith('/admin')) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        const cache = await caches.open(STATIC_CACHE);
        try {
          const response = await fetch(request);
          if (response && response.ok) {
            cache.put('/admin/index.html', response.clone());
          }
          return response;
        } catch {
          return (
            (await cache.match('/admin/index.html')) ||
            (await cache.match('/admin/'))
          );
        }
      })()
    );
    return;
  }

  if (url.pathname.startsWith('/admin/assets/')) {
    event.respondWith(
      caches.open(STATIC_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) return cached;
        const response = await fetch(request);
        if (response && response.ok) {
          cache.put(request, response.clone());
        }
        return response;
      })
    );
  }
});
