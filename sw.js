// Seite und Schrift merken, damit sie ohne Internet aufgeht. Reisedaten liegen nur auf dem Handy.
const LAGER='reise-1';
self.addEventListener('install',e=>{e.waitUntil(caches.open(LAGER).then(c=>c.addAll(['./','symbol.png'])).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);
 if(e.request.method!=='GET'||!(u.origin===location.origin||/^fonts\.(googleapis|gstatic)\.com$/.test(u.host)))return;
 const holen=fetch(e.request).then(a=>{if(a.ok||a.type==='opaque'){const k=a.clone();caches.open(LAGER).then(c=>c.put(e.request,k))}return a});
 if(u.origin===location.origin)e.respondWith(Promise.race([holen,new Promise((g,s)=>setTimeout(s,3000))]).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(a=>a||holen)));
 else{holen.catch(()=>{});e.respondWith(caches.match(e.request).then(a=>a||holen))}});
