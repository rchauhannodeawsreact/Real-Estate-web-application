const CACHE_VERSION = /*__CACHE_VERSION__*/'dev';
const STATIC_CACHE = `estatehub-static-${CACHE_VERSION}`;
const API_CACHE = 'estatehub-api-v1';
const RUNTIME_CACHE = 'estatehub-runtime-v1';
const PRECACHE_ASSETS = /*__PRECACHE_ASSETS__*/[];

const FALLBACK_ASSETS = [
  '/',
  '/index.html',
  '/offline.html',
  '/manifest.webmanifest',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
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
  const allowedCaches = new Set([STATIC_CACHE, API_CACHE, RUNTIME_CACHE]);
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key.startsWith('estatehub-') && !allowedCaches.has(key))
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

async function networkFirst(request, cacheName, fallbackUrl) {
  const cache = await caches.open(cacheName);
  try {
    const response = await fetch(request);
    if (response && response.ok) {
      cache.put(request, response.clone());
    }
    return response;
  } catch {
    const cached = await cache.match(request);
    if (cached) return cached;
    if (fallbackUrl) {
      const staticCache = await caches.open(STATIC_CACHE);
      const fallback = await staticCache.match(fallbackUrl);
      if (fallback) return fallback;
    }
    return null;
  }
}

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response && (response.ok || response.type === 'opaque')) {
    cache.put(request, response.clone());
  }
  return response;
}

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  const fetchPromise = fetch(request)
    .then((response) => {
      if (response && (response.ok || response.type === 'opaque')) {
        cache.put(request, response.clone());
      }
      return response;
    })
    .catch(() => null);

  return cached || (await fetchPromise);
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  const isSameOrigin = url.origin === self.location.origin;

  // Never intercept Vite dev/HMR endpoints or the separate Admin SPA
  if (
    isSameOrigin &&
    (url.pathname === '/admin' ||
      url.pathname.startsWith('/admin/') ||
      url.pathname.startsWith('/@') ||
      url.pathname.startsWith('/src/') ||
      url.pathname.startsWith('/node_modules/'))
  ) {
    return;
  }

  // Never cache authentication or live API connectivity probes
  if (
    isSameOrigin &&
    (url.pathname.startsWith('/api/auth') || url.pathname === '/api/partners/test-free-api')
  ) {
    return;
  }

  // Cache-enabled read APIs: Network-First with offline cache fallback
  if (isSameOrigin && url.pathname.startsWith('/api/')) {
    event.respondWith(
      networkFirst(request, API_CACHE).then((response) => {
        if (response) return response;
        return new Response(
          JSON.stringify({ error: 'Offline and no cached data available', offline: true }),
          {
            status: 503,
            headers: { 'Content-Type': 'application/json' },
          }
        );
      })
    );
    return;
  }

  // Client SPA navigation requests
  if (request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        const cache = await caches.open(STATIC_CACHE);
        try {
          const response = await fetch(request);
          if (response && response.ok && isSameOrigin) {
            cache.put('/index.html', response.clone());
          }
          return response;
        } catch {
          return (
            (await cache.match('/index.html')) ||
            (await cache.match('/')) ||
            (await cache.match('/offline.html'))
          );
        }
      })()
    );
    return;
  }

  // Hashed Vite static bundles
  if (isSameOrigin && url.pathname.startsWith('/assets/')) {
    event.respondWith(cacheFirst(request, STATIC_CACHE));
    return;
  }

  // Local static assets (icons, manifest)
  if (isSameOrigin) {
    event.respondWith(staleWhileRevalidate(request, STATIC_CACHE));
    return;
  }

  // External fonts & property/agent images
  if (
    url.hostname.includes('fonts.googleapis.com') ||
    url.hostname.includes('fonts.gstatic.com') ||
    url.hostname.includes('images.unsplash.com') ||
    url.hostname.includes('i.pravatar.cc') ||
    request.destination === 'image' ||
    request.destination === 'font'
  ) {
    event.respondWith(staleWhileRevalidate(request, RUNTIME_CACHE));
  }
});
