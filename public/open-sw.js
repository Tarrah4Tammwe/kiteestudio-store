// Opens apps that have been kept on this device, with or without the internet.
// Only looks after kiteestudio.com/open/. The shop itself is never touched.
const STORE = 'kitee-open';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.mode !== 'navigate' || u.origin !== location.origin || !/^\/open\/[a-z0-9-]+(\/[a-z0-9-]+)?$/.test(u.pathname)) return;
  // ?again fetches a fresh copy, for when we're helping someone who's stuck.
  if (u.searchParams.has('again')) return;
  e.respondWith(caches.open(STORE).then(c => c.match(u.pathname)).catch(() => null).then(kept => kept || fetch(e.request)));
});
