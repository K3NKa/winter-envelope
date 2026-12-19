const cacheName = 'winter-envelope-57fcd2ab05ea278c7a05d0c9';
const files = ['./','./manifest.webmanifest','./open.js','./launch.js','./assets/gift-180.png','./assets/gift-192.png','./assets/gift-512.png','./assets/ornaments.svg','./gift.bin'];
self.addEventListener('install', event => event.waitUntil(
  caches.open(cacheName).then(cache=>cache.addAll(files.map(path=>new Request(path,{cache:"reload"})))).then(()=>self.skipWaiting())
));
self.addEventListener('activate', event=>event.waitUntil((async()=>{
  let upgrading=false;
  for (const key of await caches.keys()) {
    if (key.startsWith('winter-envelope-') && key!==cacheName) { upgrading=true; await caches.delete(key); }
  }
  await self.clients.claim();
  if (upgrading) {
    for (const tab of await self.clients.matchAll({type:'window'})) {
      if (tab.url.startsWith(self.registration.scope)) await tab.navigate(tab.url);
    }
  }
})()));
self.addEventListener('fetch', event=>{
  const request=event.request;
  if (request.method!=='GET' || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith(caches.open(cacheName).then(async cache=>
    (await cache.match(request,{ignoreSearch:true})) || fetch(request)));
});
