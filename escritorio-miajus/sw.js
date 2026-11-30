const CACHE = 'escritorio-jurisprudencia-v2';
const BASE = './';
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(c => c.addAll([BASE, BASE+'index.html', BASE+'manifest.webmanifest'])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if(event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if(url.origin !== location.origin) return;
  if(event.request.mode === 'navigate' || url.pathname.endsWith('/ver.txt')){
    event.respondWith(fetch(event.request).then(response => {
      const copy = response.clone();
      caches.open(CACHE).then(c => c.put(event.request, copy));
      return response;
    }).catch(() => caches.match(event.request).then(r => r || caches.match(BASE+'index.html'))));
    return;
  }
  event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request).then(response => {
    const copy = response.clone(); caches.open(CACHE).then(c => c.put(event.request, copy)); return response;
  })));
});
