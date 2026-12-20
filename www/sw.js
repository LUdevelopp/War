const build='7a49074781c769526f56'
const files=["app.webmanifest", "art/base.webp", "art/city.webp", "art/dawn-mobile.webp", "art/dawn.webp", "art/front.webp", "art/game.woff2", "art/heroes.webp", "art/icon.png", "art/icons.webp", "art/invasion.webp", "art/journal.webp", "art/map.webp", "art/packs.webp", "art/portrait.webp", "art/world.webp", "cinema.js", "game.js", "hub.js", "index.html", "intro.js", "journal.js", "languages.js", "online.js", "options.js", "orders.js", "shop.js", "siege.js", "style.css", "updates.js"]
const version='acier-v2-'+build
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(version)
 // Download a whole release before replacing the running version.
 const entries=await Promise.all(files.map(async file=>{
  const response=await fetch(file+'?build='+build,{cache:'no-store'})
  if(!response.ok)throw Error('Missing '+file)
  if(file==='index.html' && !(await response.clone().text()).includes('name="game-build" content="'+build+'"')){
   throw Error('Deployment in progress')
  }
  return [file,response]
 }))
 await Promise.all(entries.map(([file,response])=>cache.put(file,response)))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const keys=await caches.keys()
 await Promise.all(keys.filter(k=>k.startsWith('acier-v')&&k!==version).map(k=>caches.delete(k)))
 await self.clients.claim()
})()))
self.addEventListener('message',event=>{
 if(event.data==='game-build')event.source?.postMessage({gameBuild:build})
})
self.addEventListener('fetch',event=>{
 const request=event.request
 if(request.method!=='GET'||!request.url.startsWith(self.registration.scope))return
 const url=new URL(request.url)
 const path=url.pathname.slice(new URL(self.registration.scope).pathname.length)||'index.html'
 if(!files.includes(path))return
 event.respondWith(caches.open(version).then(cache=>cache.match(path)).then(hit=>hit||fetch(request)))
})
