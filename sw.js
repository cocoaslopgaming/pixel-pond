// Pixel Pond service worker: cache-first so the pond survives offline (https origins only)
const CACHE='pixel-pond-v20';
const ASSETS=['./','./fishgame.html','./manifest.webmanifest','./icon.png','./icon-360.png','./icon-540.png'];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  // navigations: network-first so open tabs self-heal on reload (bypasses HTTP+SW caches)
  if(e.request.mode==='navigate'){
    e.respondWith(
      fetch(e.request.url,{cache:'reload'}).catch(()=>
        caches.match(e.request).then(r=>r||caches.match('./fishgame.html')))
    );
    return;
  }
  e.respondWith(
    caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{
      const copy=res.clone();
      caches.open(CACHE).then(c=>c.put(e.request,copy)).catch(()=>{});
      return res;
    }).catch(()=>caches.match('./fishgame.html')))
  );
});