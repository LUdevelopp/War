const version='acier-v1.1.0'
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(c=>c.addAll(['./','index.html','app.webmanifest','style.css','game.js','languages.js','art/base.webp','art/map.webp','art/portrait.webp','art/front.webp','art/icons.webp','art/icon.png','art/game.woff2']))))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('acier-')&&k!==version).map(k=>caches.delete(k))))))
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request))))
