// Only the hosted app updates over the network. Native and file builds are self-contained.
if(!window.Capacitor && 'serviceWorker' in navigator &&
   (location.protocol==='https:' || location.hostname==='localhost')){
 const workers=navigator.serviceWorker
 const current=document.querySelector('meta[name="game-build"]').content
 let pending=false, reloading=false, checking=false

 function applyUpdate(){
  if(!pending || reloading || document.hidden || battle || warScreen || room || panel.open || game.inert)return
  reloading=true
  location.reload()
 }
 function compare(){
  workers.controller?.postMessage('game-build')
 }
 workers.addEventListener('message',event=>{
  if(event.source!==workers.controller || !event.data?.gameBuild)return
  pending=event.data.gameBuild!==current
  applyUpdate()
 })
 workers.addEventListener('controllerchange',compare)
 panel.addEventListener('close',applyUpdate)
 document.addEventListener('introEnd',applyUpdate)
 // A match, a lobby or a result dialog may have been open during installation.
 new MutationObserver(applyUpdate).observe(game,{childList:true})
 async function check(){
  if(document.hidden || checking)return
  compare()
  applyUpdate()
  if(!navigator.onLine || reloading)return
  checking=true
  try{
   const registration=await workers.register('./sw.js',{updateViaCache:'none'})
   if(!registration.installing && registration.active)await registration.update()
   compare()
  }catch{
   // Keep the installed version on network errors. Retry on resume or reconnect.
  }finally{checking=false}
 }
 window.addEventListener('pageshow',check)
 window.addEventListener('online',check)
 document.addEventListener('visibilitychange',check)
}
