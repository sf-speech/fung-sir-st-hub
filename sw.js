const CACHE_NAME = 'fung-sir-st-hub-v3';
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './manifest.json',
  './js/illustrations.js',
  './js/default-data.js',
  './js/app.js',
  './assets/images/fung_sir.jpg',
  './assets/images/fung_sir_tip.jpg',
  './assets/images/fung_sir_celebrate.jpg',
  './assets/images/hk_scene_cafe.jpg',
  './assets/images/pet_shiba.jpg',
  './assets/images/pet_cat.jpg',
  './assets/images/pet_rabbit.jpg',
  './assets/images/pet_hamster.jpg',
  './assets/images/pet_panda.jpg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networked = fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => cached);
      return cached || networked;
    })
  );
});
