/* Service worker — متجر تطبيقاتنا
   v2: code (HTML/CSS/JS/apps.json) is network-first so updates always reach
   clients; images are stale-while-revalidate. Old caches deleted on activate. */
const CACHE = 'anir-store-v4';
const PRECACHE = [
  './',
  'index.html',
  'style.css?v=5',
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

function networkFirst(request) {
  return fetch(request)
    .then((res) => {
      if (res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(request, copy));
      }
      return res;
    })
    .catch(() => caches.match(request, { ignoreSearch: true }).then((r) => r || caches.match('./')));
}

function staleWhileRevalidate(request) {
  return caches.match(request).then((cached) => {
    const fresh = fetch(request)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(request, copy));
        }
        return res;
      })
      .catch(() => cached);
    return cached || fresh;
  });
}

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;

  const isCode = e.request.mode === 'navigate'
    || url.pathname.endsWith('/apps.json')
    || /\.(css|js|webmanifest|json)$/.test(url.pathname);

  e.respondWith(isCode ? networkFirst(e.request) : staleWhileRevalidate(e.request));
});
