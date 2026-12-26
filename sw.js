// 離線時仍能打開上次的畫面；收推播。只清自己的快取，不動同網域其他網站的。
const PRE = 'global-weather-', CACHE = PRE + 'v3';
const ASSETS = ['./', 'index.html', 'style.css', 'app.js', 'logic.js', 'i18n.js', 'manifest.webmanifest', 'icon-192.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS))); self.skipWaiting(); });
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith(PRE) && x !== CACHE).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(CACHE).then((x) => x.put(e.request, c))); } return r; })
    .catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error())));
});
self.addEventListener('push', (e) => {
  let d = {}; try { d = e.data.json(); } catch { /* 空訊息 */ }
  e.waitUntil(self.registration.showNotification(d.title || '全家天氣台', { body: d.body || '', icon: 'icon-192.png', tag: d.tag, renotify: !!d.tag }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then((w) => w[0] ? w[0].focus() : self.clients.openWindow('./')));
});
