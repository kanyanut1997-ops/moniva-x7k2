/* MoneyPlan Service Worker — cache bumped for 2026-12-27 deploy */
const CACHE_NAME = 'moneyplan-v20261227-02';
const APP_SHELL = ['./','./index.html','./manifest.webmanifest','./icon-180.png',
  './icon-192.png','./icon-512.png','./moneyplan_primary_logo_web.png'];
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await Promise.all(APP_SHELL.map(async url => {
      try { await cache.add(new Request(url, {cache:'reload'})); } catch (_) {}
    }));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith('moneyplan-') && k !== CACHE_NAME).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const req=event.request, url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==self.location.origin)return;
  if(req.mode==='navigate'){
    event.respondWith((async()=>{
      try{
        const fresh=await fetch(req,{cache:'no-store'});
        const cache=await caches.open(CACHE_NAME);
        cache.put('./index.html',fresh.clone()).catch(()=>{});
        return fresh;
      }catch(_){return (await caches.match('./index.html'))||(await caches.match('./'));}
    })()); return;
  }
  event.respondWith((async()=>{
    const cached=await caches.match(req); if(cached)return cached;
    try{
      const response=await fetch(req);
      if(response.ok)(await caches.open(CACHE_NAME)).put(req,response.clone()).catch(()=>{});
      return response;
    }catch(_){return cached||Response.error();}
  })());
});
