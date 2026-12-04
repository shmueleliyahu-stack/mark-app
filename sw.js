// Offline cache for the marking app. Bump VERSION when index.html changes.
const VERSION = 'mark-v24';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png', './auth.js', './firebase-config.js', './lib/zxing-reader.js', './lib/zxing_reader.wasm', './lib/qrcode.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) { e.respondWith(fetch(e.request).catch(() => caches.match(e.request))); return; }
  // network first for the page so updates arrive, cache fallback offline
  const req = e.request.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('.html') ? new Request(e.request.url, {cache:'no-cache'}) : e.request;
  e.respondWith(fetch(req).then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request).then(m => m || caches.match('./index.html'))));
});
