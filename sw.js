const CACHE_PREFIX='ouchi-manabi-shell:'+new URL(self.registration.scope).pathname+':';
const CACHE=CACHE_PREFIX+'v0.5.0';
const ASSETS=['./','./index.html','./style.css','./math.js','./kanji-data.js','./kanji-strokes.js','./kanji.js','./kana-data.js','./kana-strokes.js','./kana.js','./revision.js','./columns.js','./report.js','./challenge.js','./app.js','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(asset=>new Request(new URL(asset,self.registration.scope),{cache:'reload'}))))));
self.addEventListener('activate',event=>event.waitUntil((async()=>{const names=await caches.keys();await Promise.all(names.filter(n=>n.startsWith(CACHE_PREFIX)&&n!==CACHE).map(n=>caches.delete(n)));await self.clients.claim();})()));
self.addEventListener('fetch',event=>{const request=event.request;if(request.method!=='GET'||new URL(request.url).origin!==self.location.origin)return;
 if(request.mode==='navigate'){event.respondWith(caches.open(CACHE).then(c=>c.match('./index.html')).then(r=>r||fetch(request)));return;}
 const urls=ASSETS.map(a=>new URL(a,self.registration.scope).href);if(urls.includes(request.url))event.respondWith(caches.open(CACHE).then(c=>c.match(request)).then(r=>r||fetch(request)));
});

self.addEventListener('message',event=>{if(event.data?.type==='SKIP_WAITING')event.waitUntil(self.skipWaiting());});
