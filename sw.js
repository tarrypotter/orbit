/* ORBIT ONE 서비스워커: 화면은 새것 먼저, 나머지는 받아 둔 것 먼저 */
const VERSION = 'orbitone-v2.1.1', V = '?v=2.0.0';
const SHELL = ['./', './manifest.json', './css/app.css' + V, ...['core', 'quick', 'today', 'habit', 'plan', 'money', 'time', 'more'].map(n => './js/' + n + '.js' + V), './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png', './favicon-32.png'];
const FONT = 'https://cdn.jsdelivr.net/gh/sun-typeface/SUIT@2/';
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('orbitone-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url), mine = u.origin === location.origin && u.pathname.startsWith(new URL(self.registration.scope).pathname);
  if (r.method !== 'GET' || !mine && !r.url.startsWith(FONT)) return;
  if (r.mode === 'navigate') { e.respondWith(fetch(r, { cache: 'no-store' }).then(x => { if (x.ok) { const c = x.clone(); caches.open(VERSION).then(k => k.put('./', c)); } return x; }).catch(() => caches.match('./', { ignoreSearch: true }))); return; }
  e.respondWith(caches.match(r).then(h => h || fetch(r).then(x => { if (x.ok) { const c = x.clone(); caches.open(VERSION).then(k => k.put(r, c)); } return x; })));
});
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(L => { const c = L.find(c => c.url.startsWith(self.registration.scope)); return c ? c.focus() : self.clients.openWindow('./'); })); });
