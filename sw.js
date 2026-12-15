const CACHE='alisio-v16-pc-valle';
const files=['./','./index.html','./style.css','./game.mjs','./illustration.mjs','./farm-crops.mjs','./farm-actors.mjs','./farm-objects.mjs','./plaza-art.mjs','./shore-art.mjs','./grotto-art.mjs','./motion.mjs','./anchors.mjs','./atelier.mjs','./desktop.mjs','./molino.mjs','./atlas.png','./frames.mjs','./atlas3.png','./frames3.mjs','./engine.mjs','./map.mjs','./art.mjs','./scenery.mjs','./icon.svg','./icon.png','./manifest.webmanifest'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(files)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('alisio-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
 e.respondWith(fetch(e.request,{cache:'no-cache'}).catch(()=>caches.open(CACHE).then(c=>c.match(e.request,{ignoreSearch:true})).then(x=>x||(e.request.mode==='navigate'?caches.match('./index.html'):Response.error()))));
});
