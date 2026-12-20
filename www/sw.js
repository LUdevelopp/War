const version='acier-v2.0.0'
const files=['./','index.html','app.webmanifest','style.css','game.js','languages.js','intro.js','options.js','online.js','art/dawn.webp','art/dawn-mobile.webp','art/world.webp','art/base.webp','art/map.webp','art/portrait.webp','art/front.webp','art/icons.webp','art/icon.png','art/game.woff2']
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(version)
 await cache.addAll(files.map(file=>new Request(file,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const keys=await caches.keys()
 await Promise.all(keys.filter(k=>k.startsWith('acier-')&&k!==version).map(k=>caches.delete(k)))
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const request=event.request
 if(request.method!=='GET'||!request.url.startsWith(self.registration.scope))return
 event.respondWith(caches.open(version).then(cache=>cache.match(request)).then(hit=>hit||fetch(request)))
})
