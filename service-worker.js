const CACHE_NAME = 'salary-tracker-v1';
const ASSETS = [
  './',
  './index.html',
  './assets/css/style.css',
  './assets/css/theme.css',
  './assets/js/storage.js',
  './assets/js/theme.js',
  './assets/js/calculator.js',
  './assets/js/payment.js',
  './assets/js/ui.js',
  './assets/js/app.js',
  './manifest.json',
  './version.json'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS);
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  e.respondWith(
    caches.match(e.request).then((cachedResponse) => {
      return cachedResponse || fetch(e.request);
    })
  );
});

// ฟังคำสั่งกดอัปเดตเวอร์ชันจาก UI
self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});