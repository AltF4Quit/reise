// Seite und Schrift merken, damit sie ohne Internet aufgeht. Reisedaten liegen nur auf dem Handy.
const LAGER='reise-1',KACHELN='karte-3',FOTOS='fotos-1',BILDER='bilder-1';
self.addEventListener('install',e=>{e.waitUntil(caches.open(LAGER).then(c=>c.addAll(['./','symbol.png'])).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>e.waitUntil(caches.delete('karte-2').then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);
 // Fotos der Orte bleiben auf dem Handy (höchstens 150)
 if(e.request.method==='GET'&&u.host==='upload.wikimedia.org')return e.respondWith(caches.open(FOTOS).then(async c=>{const da=await c.match(e.request);if(da)return da;const a=await fetch(e.request);if(a.ok){c.put(e.request,a.clone());c.keys().then(k=>{if(k.length>150)k.slice(0,30).forEach(x=>c.delete(x))})}return a}));
 if(e.request.method!=='GET'||!(u.origin===location.origin||/^fonts\.(googleapis|gstatic)\.com$/.test(u.host)))return;
 if(u.pathname.endsWith('/stand.txt'))return;
 // Gemalte Ortsbilder ändern sich nie
 if(u.origin===location.origin&&/\/gemalt-\d+\/.*\.webp$/.test(u.pathname))return e.respondWith(caches.open(BILDER).then(async c=>{const da=await c.match(u.href);if(da)return da;const a=await fetch(u.href);if(a.ok)c.put(u.href,a.clone());return a}));
 // Kartenstücke ändern sich nie: einmal geladen, bleiben sie auf dem Handy (höchstens 265, alles zusammen 67 MB)
 if(u.origin===location.origin&&/\/karte-2\/.*\.(bin|pbf|json)$/.test(u.pathname))return e.respondWith(caches.open(KACHELN).then(async c=>{const da=await c.match(e.request);if(da)return da;const a=await fetch(e.request);if(a.ok)c.put(e.request,a.clone());return a}));
 // Die Seite selbst immer beim Server nachfragen, sonst bleibt bis zu zehn Minuten die alte Fassung
 const was=e.request.mode==='navigate'?u.pathname:e.request;
 const holen=(was===u.pathname?fetch(was,{cache:'no-cache'}):fetch(was)).then(a=>{if(a.ok||a.type==='opaque'){const k=a.clone();caches.open(LAGER).then(c=>c.put(was,k))}return a});
 if(u.origin===location.origin)e.respondWith(Promise.race([holen,new Promise((g,s)=>setTimeout(s,1200))]).catch(()=>caches.match(was,{ignoreSearch:true}).then(a=>a||holen)));
 else{holen.catch(()=>{});e.respondWith(caches.match(e.request).then(a=>a||holen))}});
