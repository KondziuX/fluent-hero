/*
 * Service worker Fluent Hero. Zasada: w pamięci podręcznej są WYŁĄCZNIE publiczne pliki statyczne.
 * Stron (także zalogowanych), zapytań POST/Server Actions, /api/* i danych Clerk nigdy nie zapisujemy.
 */
const CACHE = 'fluent-hero-static-v1';
const OFFLINE_URL = '/offline.html';
const PRECACHE = [OFFLINE_URL, '/icons/icon-192.png', '/icons/icon-512.png'];

/** 'static' = z pamięci, 'page' = tylko sieć (offline → strona zastępcza), 'network' = nie dotykamy. */
function strategyFor(request, origin) {
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== origin) return 'network';
  if (request.mode === 'navigate') return 'page';
  const isStatic = url.pathname.startsWith('/_next/static/') || url.pathname.startsWith('/icons/');
  return isStatic ? 'static' : 'network';
}

async function fromCacheFirst(request) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) await cache.put(request, response.clone());
  return response;
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const strategy = strategyFor(event.request, self.location.origin);
  if (strategy === 'static') {
    event.respondWith(fromCacheFirst(event.request));
  } else if (strategy === 'page') {
    event.respondWith(fetch(event.request).catch(() => caches.match(OFFLINE_URL)));
  }
});
