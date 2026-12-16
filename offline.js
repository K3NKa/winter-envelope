const cacheName = 'winter-envelope-fe3e6da5efab867125ea104b';
const files = ['./','./manifest.webmanifest','./open.js','./assets/gift-180.png','./assets/gift-192.png','./assets/gift-512.png','./assets/ornaments.svg','./gift.bin'];
self.addEventListener('install', event => event.waitUntil(
  caches.open(cacheName).then(cache=>cache.addAll(files))
));
self.addEventListener('activate', event=>event.waitUntil((async()=>{
  for (const key of await caches.keys()) {
    if (key.startsWith('winter-envelope-') && key!==cacheName) await caches.delete(key);
  }
  await self.clients.claim();
})()));
self.addEventListener('fetch', event=>{
  const request=event.request;
  if (request.method!=='GET' || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith(caches.open(cacheName).then(async cache=>
    (await cache.match(request,{ignoreSearch:true})) || fetch(request)));
});
