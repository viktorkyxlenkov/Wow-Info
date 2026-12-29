const CACHE_NAME = 'card-heroes-v14';
const ASSETS = [
  './',
  './index.html',
  './style.css?v=11',
  './game.js?v=7',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './assets/art/arena-bg.svg',
  './assets/art/card-back.svg',
  './assets/art/hero-knight.svg',
  './assets/art/hero-lich.svg',
  './assets/art/hero-goblin.svg',
  './assets/art/unit-paladin.svg',
  './assets/art/unit-necro.svg',
  './assets/art/unit-archer.svg',
  './assets/art/unit-golem.svg',
  './assets/art/unit-wolf.svg',
  './assets/art/unit-dragon.svg',
  './assets/art/unit-priestess.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') {
    return;
  }
  const requestUrl = new URL(event.request.url);
  if (requestUrl.origin !== self.location.origin) {
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200 && response.type === 'basic') {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      })
      .catch(() => caches.match(event.request).then((cached) => {
        if (cached) {
          return cached;
        }
        if (event.request.mode === 'navigate') {
          return caches.match('./index.html');
        }
        return caches.match('./');
      }))
  );
});
