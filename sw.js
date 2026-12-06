// Service worker minimal: hanya menyimpan halaman peluncur & ikon (tidak menyimpan data apa pun).
const CACHE = 'ap-launcher-v4';
const FILES = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return; // aplikasi Apps Script tidak pernah disentuh
  // Selalu cek versi terbaru ke server (bukan salinan lama di cache browser), cadangan offline dari cache.
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(res => {
    if (res.ok && e.request.method === 'GET') { const c = res.clone(); caches.open(CACHE).then(cc => cc.put(e.request, c)); }
    return res;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
