// Offline cache for the marking app. Bump VERSION when index.html changes.
const VERSION = 'mark-v115';
const OCR = 'mark-ocr-5.1.1';   // label reading engine (~11 MB), kept across app updates
const FB = 'mark-fb-10.12.2';   // Firebase library, kept so the app signs in and syncs after opening without signal
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png', './auth.js', './firebase-config.js', './lib/zxing-reader.js', './lib/zxing_reader.wasm', './lib/qrcode.js', './lib/leaflet/leaflet.js', './lib/leaflet/leaflet.css', './lib/leaflet/images/layers.png', './lib/leaflet/images/layers-2x.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && k !== OCR && k !== FB).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  // Firebase library: from the cache once downloaded, so it loads in a tunnel
  if (url.hostname === 'www.gstatic.com' && url.pathname.startsWith('/firebasejs/')) { e.respondWith(caches.open(FB).then(c => c.match(e.request).then(m => m || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; })))); return; }
  if (url.origin !== location.origin) { e.respondWith(fetch(e.request).catch(() => caches.match(e.request))); return; }
  // label reading engine: from the cache once downloaded
  if (url.pathname.includes('/lib/ocr/')) { e.respondWith(caches.open(OCR).then(c => c.match(e.request).then(m => m || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; })))); return; }
  // network first for the page so updates arrive, cache fallback offline
  const req = e.request.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('.html') ? new Request(e.request.url, {cache:'no-cache'}) : e.request;
  // samuel 9.12: with a weak signal the app opens from the phone's copy after 3 s; the download goes on and is used next time
  const net = fetch(req);
  e.waitUntil(net.then(r => { if (r.ok) { const copy = r.clone(); return caches.open(VERSION).then(c => c.put(e.request, copy)); } }).catch(() => {}));
  const old = () => caches.match(e.request).then(m => m || caches.match('./index.html'));
  e.respondWith(new Promise(res => {
    let done = false; const give = r => { if (!done && r) { done = true; res(r); } };
    const tm = setTimeout(() => (e.request.mode === 'navigate' ? old() : caches.match(e.request)).then(give), 3000);
    net.then(r => { clearTimeout(tm); give(r); }, () => { clearTimeout(tm); old().then(m => give(m || Response.error())); });
  }));
});
