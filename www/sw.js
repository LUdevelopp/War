const build='2325742c5e166cac1c19'
const files=["aircraft.js", "app.webmanifest", "art/atlas.webp", "art/base-almost-wide.webp", "art/base-almost.webp", "art/base-building-wide.mp4", "art/base-building-wide.webp", "art/base-building.mp4", "art/base-building.webp", "art/base-empty-wide.mp4", "art/base-empty-wide.webp", "art/base-empty.mp4", "art/base-empty.webp", "art/base-frames-wide.webp", "art/base-frames.webp", "art/base-live-wide.mp4", "art/base-live.mp4", "art/base.webp", "art/cash.webp", "art/city.webp", "art/coin.webp", "art/dawn-live-wide.mp4", "art/dawn-live.mp4", "art/dawn-mobile.webp", "art/dawn.webp", "art/drone.webp", "art/front.webp", "art/game.woff2", "art/gem.webp", "art/heroes.webp", "art/hud-base.webp", "art/hud-classements.webp", "art/hud-medailles.webp", "art/hud-missions.webp", "art/hud-options.webp", "art/hud-passe.webp", "art/icon.png", "art/icons.webp", "art/invasion.webp", "art/journal.webp", "art/map.webp", "art/packs.webp", "art/pass.webp", "art/portrait.webp", "art/snow.webp", "art/valmont.mp4", "art/world.webp", "camp.js", "cinema.js", "clans.js", "feel.js", "game.js", "hub.js", "index.html", "intro.js", "journal.js", "languages.js", "online.js", "options.js", "orders.js", "pass.js", "rivals.js", "season.js", "shop.js", "strike.js", "style.css", "updates.js", "war.js"]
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
 event.respondWith(caches.open(version).then(cache=>cache.match(path)).then(async hit=>{
  if(!hit)return fetch(request)
  const range=request.headers.get('Range')?.match(/^bytes=(\d+)-(\d*)$/)
  if(!range||!path.endsWith('.mp4'))return hit
  const blob=await hit.blob(),start=Number(range[1]),end=Math.min(blob.size-1,Number(range[2]||blob.size-1))
  if(start>end)return new Response(null,{status:416})
  return new Response(blob.slice(start,end+1),{status:206,headers:{
   'Content-Type':'video/mp4','Content-Range':`bytes ${start}-${end}/${blob.size}`,
   'Content-Length':String(end-start+1),'Accept-Ranges':'bytes'
  }})
 }))
})
