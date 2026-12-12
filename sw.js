const CACHE_NAME = 'fung-sir-st-hub-v16';
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './manifest.json',
  './js/config.js',
  './js/icons.js',
  './js/game-sfx.js',
  './js/audio-manifest.js',
  './js/vendor/qrcode.min.js',
  './js/students-seed.js',
  './js/articulation-data.js',
  './js/stories-data.js',
  './js/complex-data.js',
  './js/illustrations.js',
  './js/default-data.js',
  './js/cloud-sync.js',
  './js/qr-cards.js',
  './js/app.js',
  './assets/images/fung_sir.jpg',
  './assets/images/fung_sir_tip.jpg',
  './assets/images/fung_sir_celebrate.jpg',
  './assets/images/hk_scene_school.jpg',
  './assets/images/hk_scene_cafe.jpg',
  './assets/images/hk_scene_tram.jpg',
  './assets/images/hk_scene_ferry.jpg',
  './assets/images/hk_scene_peak.jpg',
  './assets/images/hk_scene_ferris.jpg',
  './assets/images/pet_shiba.jpg',
  './assets/images/pet_cat.jpg',
  './assets/images/pet_rabbit.jpg',
  './assets/images/pet_hamster.jpg',
  './assets/images/pet_panda.jpg',
  './assets/images/pet_dolphin.jpg',
  './assets/images/pet_penguin.jpg',
  './assets/images/pet_corgi.jpg',
  './assets/images/pet_owl.jpg',
  './assets/images/pet_turtle.jpg',
  './assets/images/tongue_g.jpg',
  './assets/images/tongue_z.jpg',
  './assets/images/tongue_d.jpg',
  './assets/images/tongue_n.jpg',
  './assets/images/tongue_k.jpg',
  './assets/images/tongue_s.jpg',
  './assets/images/tongue_c.jpg',
  './assets/images/tongue_m.jpg',
  './assets/images/story_tart_1.jpg',
  './assets/images/story_tart_2.jpg',
  './assets/images/story_tart_3.jpg',
  './assets/images/story_tart_4.jpg',
  './assets/images/story_ferry_1.jpg',
  './assets/images/story_ferry_2.jpg',
  './assets/images/story_ferry_3.jpg',
  './assets/images/story_ferry_4.jpg',
  './assets/images/story_ferry_5.jpg',
  './assets/images/story_ferry_6.jpg',
  './assets/images/story_park_1.jpg',
  './assets/images/story_park_2.jpg',
  './assets/images/story_park_3.jpg',
  './assets/images/story_park_4.jpg',
  './assets/images/story_tram_1.jpg',
  './assets/images/story_tram_2.jpg',
  './assets/images/story_tram_3.jpg',
  './assets/images/story_tram_4.jpg',
  './assets/images/story_mtr_1.jpg',
  './assets/images/story_mtr_2.jpg',
  './assets/images/story_mtr_3.jpg',
  './assets/images/story_mtr_4.jpg',
  './assets/images/story_peak_1.jpg',
  './assets/images/story_peak_2.jpg'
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
  const reqUrl = new URL(event.request.url);
  if (reqUrl.origin !== self.location.origin) return;

  // 同源 HTML / JS / CSS 優先從網絡取得最新版（確保每次推上 GitHub Pages 後 iPad 即時見到更新）
  const isCodeOrDoc =
    event.request.mode === 'navigate' ||
    /\.(html|js|css|json)$/i.test(reqUrl.pathname);

  if (isCodeOrDoc) {
    event.respondWith(
      fetch(event.request, { cache: 'no-cache' })
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => caches.match(event.request, { ignoreSearch: true }))
    );
    return;
  }

  // 圖片與 MP3 音檔採用快取優先＋背景更新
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
