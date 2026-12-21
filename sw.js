const CACHE_NAME = 'elrock-v2';
const CORE_ASSETS = [
  '/',
  '/index.html',
  '/styles.css',
  '/main.js',
  '/likes.js',
  '/manifest.json',
  '/fontawesome-all.min.css',
  '/favicon-32.png',
  '/favicon-16.png',
  '/favicon-180.png',
  '/logo-rock.webp'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const request = event.request;

  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Recursos de terceros: dejar que el navegador los maneje
  if (url.origin !== location.origin) return;

  // Navegación: red primero, con respaldo en caché
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((networkResponse) => {
          if (networkResponse.ok) {
            const copy = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return networkResponse;
        })
        .catch(() => caches.match(request).then((cached) => cached || caches.match('/')))
    );
    return;
  }

  // Estáticos: stale-while-revalidate
  // Sirve la copia en caché al instante y la actualiza en segundo plano,
  // así los cambios de CSS/JS llegan sin tener que cambiar CACHE_NAME.
  event.respondWith(
    caches.match(request).then((cached) => {
      const networkFetch = fetch(request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.ok) {
            const copy = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return networkResponse;
        })
        .catch(() => cached);

      return cached || networkFetch;
    })
  );
});
