/* Service worker — متجر تطبيقاتنا */
const CACHE = 'anir-store-v1';
const PRECACHE = [
  './',
  'index.html',
  'style.css',
  'apps.json',
  'manifest.webmanifest',
  'app/index.html',
  'icons/store-192.png',
  'icons/store-512.png',
  'icons/logo-64.png',
  'icons/apple-touch-icon.png',
  'apps/tanzeel/icon.png',
  'apps/tanzeel/shot-1.jpg',
  'apps/tanzeel/shot-2.jpg',
  'apps/tanzeel/shot-3.jpg',
  'apps/tanzeel/shot-4.jpg',
  'apps/tanzeel/shot-5.jpg'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;

  // apps.json + page navigations: network first, cache fallback
  if (url.pathname.endsWith('/apps.json') || e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
          return res;
        })
        .catch(() => caches.match(e.request).then((r) => r || caches.match('./')))
    );
    return;
  }

  // static assets: cache first
  e.respondWith(
    caches.match(e.request).then((cached) => {
      if (cached) return cached;
      return fetch(e.request).then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
        }
        return res;
      });
    })
  );
});
