const CACHE_NAME = 'carnation-v2.0.0';
const ASSETS = [
  './',
  './index.html',
  './css/style.css',
  './js/storage.js',
  './js/i18n.js',
  './js/app.js',
  './js/backup.js',
  './js/photos.js',
  './js/masterdata.js',
  './js/notes.js',
  './js/fabric.js',
  './js/design-studio.js',
  './js/khata.js',
  './js/compare.js',
  './js/guide.js',
  './js/people.js',
  './js/designs.js',
  './js/diary.js',
  './js/pipeline.js',
  './js/slips.js',
  './js/orders.js',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS).catch((err) => {
        console.warn('[SW] Some assets could not be precached:', err);
      });
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// Network-first strategy with cache fallback for same-origin GET requests
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const requestUrl = new URL(event.request.url);
  if (requestUrl.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then((networkResponse) => {
        if (
          networkResponse &&
          networkResponse.status === 200 &&
          networkResponse.type === 'basic'
        ) {
          const copy = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return networkResponse;
      })
      .catch(() => {
        return caches
          .match(event.request, { ignoreSearch: true })
          .then((cached) => {
            if (cached) return cached;
            if (event.request.mode === 'navigate') {
              return caches.match('./index.html', { ignoreSearch: true });
            }
            return new Response('Offline', {
              status: 503,
              statusText: 'Offline'
            });
          });
      })
  );
});
