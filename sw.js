/* Cache only public application assets. Never store broker data or API responses in CacheStorage. */
const CACHE='my-capital-shell-14.1-preview';
const ASSETS=['./index.html','./core14.js','./app14.js','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
const allowed=new Set(ASSETS.map(x=>new URL(x,self.registration.scope).href));
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('my-capital-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);if(req.method!=='GET'||u.origin!==self.location.origin)return;
 const navigation=req.mode==='navigate'&&u.href.startsWith(self.registration.scope);
 if(!navigation&&!allowed.has(u.href))return;
 event.respondWith((async()=>{const cache=await caches.open(CACHE);try{const response=await fetch(req,{cache:'no-cache'});if(response.ok&&allowed.has(u.href))await cache.put(req,response.clone());return response;}catch{const saved=await cache.match(navigation?new URL('./index.html',self.registration.scope).href:req);return saved||Response.error();}})());
});
