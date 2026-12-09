// Amazing Time — Offline Airplane-Mode Service Worker (v2 · Network-First with Offline Fallback)
const CACHE_NAME = 'amazing-time-v2';
const ASSETS = [
  './',
  './index.html',
  './styles.css?v=2',
  './flights-db.js?v=2',
  './circadian-engine.js?v=2',
  './pdf-export.js?v=2',
  './app.js?v=2',
  './manifest.webmanifest',
  './icons/apple-touch-icon.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/favicon-32.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const reqUrl = new URL(event.request.url);

  // Never intercept cross-origin live flight / timezone API calls
  if (reqUrl.origin !== self.location.origin) return;

  // Network-first for HTML/JS/CSS so updates deploy immediately, falling back to cache in Airplane Mode
  event.respondWith(
    fetch(event.request)
      .then(response => {
        if (response && response.status === 200) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
        }
        return response;
      })
      .catch(() => caches.match(event.request).then(hit => hit || caches.match('./index.html')))
  );
});
