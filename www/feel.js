// Feel: haptic vibrations, procedural ambience (menu birds/wind, battle
// rumble/distant fire) and opt-in notifications (daily reward, crate ready).
// Everything is generated with WebAudio — no extra assets to download — and
// each system has its own switch in Settings.
let lastBuzz=0
function buzz(pattern=12){
 if(!p.vibrate||!navigator.vibrate)return
 const now=Date.now()
 if(now-lastBuzz<60&&typeof pattern==='number')return
 lastBuzz=now
 try{navigator.vibrate(pattern)}catch{}
}
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-do]')
 if(!button||button.disabled)return
 const action=button.dataset.do
 if(/^(train|world|quick|find|create)/.test(action))buzz([35,40,70])
 else buzz(10)
},true)

// --- ambience -------------------------------------------------------------
let amb=null
function ambienceStart(){
 if(amb||!p.ambience||!p.sound||!window.AudioContext)return
 ctx??=new AudioContext()
 if(ctx.state==='suspended')ctx.resume()
 const len=ctx.sampleRate*3,buffer=ctx.createBuffer(1,len,ctx.sampleRate),data=buffer.getChannelData(0)
 let last=0
 for(let i=0;i<len;i++){const white=Math.random()*2-1;last=(last+.02*white)/1.02;data[i]=last*3.2}
 const src=ctx.createBufferSource();src.buffer=buffer;src.loop=true
 const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=420
 const gain=ctx.createGain();gain.gain.value=0
 const lfo=ctx.createOscillator(),lfoGain=ctx.createGain()
 lfo.frequency.value=.07;lfoGain.gain.value=.004
 lfo.connect(lfoGain);lfoGain.connect(gain.gain)
 src.connect(filter);filter.connect(gain);gain.connect(ctx.destination)
 src.start();lfo.start()
 amb={buffer,filter,gain}
}
function ambienceLevel(){
 if(!amb)return
 const on=p.ambience&&p.sound&&!document.hidden
 const target=on?(battle?.02:.011)*p.volume/65:0
 amb.gain.gain.setTargetAtTime(target,ctx.currentTime,1.2)
 amb.filter.frequency.setTargetAtTime(battle?240:420,ctx.currentTime,1.2)
}
function chirp(){
 const now=ctx.currentTime,base=2100+Math.random()*900
 for(let i=0;i<2+Math.floor(Math.random()*3);i++){
  const o=ctx.createOscillator(),g=ctx.createGain(),at=now+i*.16
  o.frequency.setValueAtTime(base,at)
  o.frequency.exponentialRampToValueAtTime(base*.72,at+.09)
  g.gain.setValueAtTime(0,at)
  g.gain.linearRampToValueAtTime(.012*p.volume/65,at+.02)
  g.gain.exponentialRampToValueAtTime(.0001,at+.11)
  o.connect(g);g.connect(ctx.destination);o.start(at);o.stop(at+.12)
 }
}
function radioBlip(){
 const now=ctx.currentTime
 for(let i=0;i<2;i++){
  const o=ctx.createOscillator(),g=ctx.createGain(),at=now+i*.14
  o.type='square';o.frequency.value=1180
  g.gain.setValueAtTime(.006*p.volume/65,at)
  g.gain.exponentialRampToValueAtTime(.0001,at+.05)
  o.connect(g);g.connect(ctx.destination);o.start(at);o.stop(at+.06)
 }
}
function distantFire(){
 const now=ctx.currentTime,shots=1+Math.floor(Math.random()*3)
 for(let i=0;i<shots;i++){
  const at=now+i*(.18+Math.random()*.3)
  const src=ctx.createBufferSource();src.buffer=amb.buffer
  const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=160
  const g=ctx.createGain()
  g.gain.setValueAtTime(.11*p.volume/65,at)
  g.gain.exponentialRampToValueAtTime(.0001,at+.5)
  src.connect(filter);filter.connect(g);g.connect(ctx.destination)
  src.start(at,Math.random()*2);src.stop(at+.55)
 }
}
setInterval(()=>{
 ambienceLevel()
 if(!amb||!p.ambience||!p.sound||document.hidden)return
 const roll=Math.random()
 if(battle){if(roll<.55)distantFire()}
 else if(roll<.4)chirp()
 else if(roll<.48)radioBlip()
},2600)
for(const ev of ['pointerdown','keydown'])document.addEventListener(ev,()=>{ambienceStart();ambienceLevel()})
document.addEventListener('visibilitychange',ambienceLevel)

// --- notifications ----------------------------------------------------------
async function notifyToggle(){
 if(!('Notification' in window)){say(tr('Notifications non prises en charge sur cet appareil','Notifications are not supported on this device','Notificaciones no compatibles en este dispositivo'));return}
 if(p.notify&&Notification.permission==='granted'){p.notify=false;save();options();return}
 const permission=await Notification.requestPermission()
 p.notify=permission==='granted';save();options()
 if(p.notify)notify(tr('Notifications activées','Notifications on','Notificaciones activadas'),
  tr('On te préviendra quand ta récompense quotidienne ou ta caisse sera prête.','We will tell you when your daily reward or crate is ready.','Te avisaremos cuando tu recompensa diaria o caja esté lista.'))
 else say(tr('Notifications refusées dans le navigateur','Notifications blocked in the browser','Notificaciones bloqueadas en el navegador'))
}
async function notify(title,body){
 if(!p.notify||!('Notification' in window)||Notification.permission!=='granted')return
 try{
  const reg=await navigator.serviceWorker?.getRegistration()
  if(reg)await reg.showNotification(title,{body,icon:'art/icon.png',badge:'art/icon.png',vibrate:[60,40,60]})
  else new Notification(title,{body,icon:'art/icon.png'})
 }catch{}
}
setInterval(()=>{
 if(!p.notify||!document.hidden)return
 const flags=JSON.parse(localStorage.getItem('shadow-war-notified')||'{}')
 let changed=false
 if(p.dailyAt&&p.dailyAt<=Date.now()&&flags.daily!==p.dailyAt){
  flags.daily=p.dailyAt;changed=true
  notify(tr('Récompense quotidienne prête !','Daily reward ready!','¡Recompensa diaria lista!'),
   tr('Reviens à la base récupérer tes gemmes, Commandant.','Come back to base and collect your gems, Commander.','Vuelve a la base a recoger tus gemas, Comandante.'))
 }
 if(p.crate&&p.crate<=Date.now()&&flags.crate!==p.crate){
  flags.crate=p.crate;changed=true
  notify(tr('Ta caisse est arrivée !','Your crate has arrived!','¡Tu caja ha llegado!'),
   tr('Une caisse de ravitaillement t’attend à la base.','A supply crate is waiting for you at base.','Una caja de suministros te espera en la base.'))
 }
 if(changed)localStorage.setItem('shadow-war-notified',JSON.stringify(flags))
},60000)
