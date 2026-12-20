// Prologue. Vertical 9:16 film (24 s): full screen in portrait, centred in landscape.
function cinema(destination){
 panel.close()
 const stage=document.createElement('div')
 stage.id='intro';stage.className='film'
 stage.innerHTML=`<video playsinline muted preload="auto" ></video><button>${t('Passer')} »</button>
 <button class="audioCue" aria-label="${t('Effets sonores')}" aria-pressed="false"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path fill="currentColor" d="M3 9H7L12 4V20L7 15H3Z"/><path d="M16 8Q20 12 16 16M19 5Q26 12 19 19"/><path class="muteLine" d="M2 2L22 22"/></svg></button>
 <div class="subtitles"><em></em><strong></strong><span></span></div><i></i>`
 document.body.append(stage);game.inert=true
 const video=stage.querySelector('video')
 video.volume=p.volume/100
 const subtitle=stage.querySelector('.subtitles')
 // Subtitles follow the spoken French dialogue, one cue every four seconds.
 const cues=[
  [0,'VALMONT　/　03:17',tr('Alerte rouge','Red alert','Alerta roja'),tr('Valmont est sous le feu ! Prenez position et tenez la ligne !','Valmont is under fire! Take position and hold the line!','¡Valmont está bajo fuego! ¡Tomad posiciones y mantened la línea!')],
  [4,'02　/　DÉPLOIEMENT',tr('Chars en position !','Tanks in position!','¡Tanques en posición!'),tr('Derrière les sacs de sable, vite !','Behind the sandbags, quickly!','¡Detrás de los sacos de arena, rápido!')],
  [8,'03　/　PONT EST',tr('Ils arrivent !','They are coming!','¡Ya vienen!'),tr('Les blindés franchissent le pont Est.','Enemy armor is crossing the East Bridge.','Los blindados cruzan el puente este.')],
  [12,'04　/　FEU À VOLONTÉ',tr('Feu à volonté !','Fire at will!','¡Fuego a discreción!'),tr('Ne les laissez pas passer !','Do not let them through!','¡No dejéis que pasen!')],
  [16,'05　/　RENFORTS',tr('On tient bon !','We are holding!','¡Aguantamos!'),tr('Les renforts arrivent !','Reinforcements are coming!','¡Llegan los refuerzos!')],
  [20,'06　/　VALMONT',tr('Valmont ne tombera pas','Valmont will not fall','Valmont no caerá'),tr('Pas ce soir.','Not tonight.','No esta noche.')]
 ]
 let stopped=false,scene=-1
 const end=()=>{
  if(stopped)return
  stopped=true;clearTimeout(timeout);video.pause()
  document.removeEventListener('visibilitychange',visibility)
  stage.remove();game.inert=false
  document.removeEventListener('keydown',keys,true)
  if(destination==='launch'){p.prologue=true;p.film31=true;p.film34=true;save();journalOnLaunch()}
  else command(destination)
  document.dispatchEvent(new Event('introEnd'))
 }
 function keys(e){
  if(e.code==='Escape'||(['Space','Enter'].includes(e.code)&&!e.target.matches('button'))){
   e.preventDefault();e.stopPropagation();end()
  }
 }
 document.addEventListener('keydown',keys,true)
 stage.querySelector('button').onclick=end
 const audio=stage.querySelector('.audioCue')
 audio.hidden=!p.sound||!p.volume
 audio.onclick=()=>{video.muted=!video.muted;audio.setAttribute('aria-pressed',!video.muted);video.play().catch(()=>{})}
 function visibility(){
  if(document.hidden)video.pause()
  else video.play().catch(()=>{})
 }
 document.addEventListener('visibilitychange',visibility)
 const timeout=setTimeout(()=>{if(!video.currentTime)end()},12000)
 video.onended=end
 video.onerror=end
 video.onplaying=()=>clearTimeout(timeout)
 video.ontimeupdate=()=>{
  const seconds=video.currentTime
  let i=0
  cues.forEach((cue,j)=>{if(seconds>=cue[0])i=j})
  if(scene!==i){
   scene=i
   cues[i].slice(1).forEach((label,j)=>subtitle.children[j].textContent=label)
   if(!p.reduce)subtitle.animate([{opacity:0},{opacity:1}],{duration:280})
  }
  stage.lastElementChild.style.width=seconds*100/(video.duration||24)+'%'
 }
 video.onseeked=video.ontimeupdate
 video.ontimeupdate()
 video.src='art/valmont.mp4'
 video.play().catch(()=>{
  if(!stopped&&!document.hidden)stage.onclick=e=>{if(e.target===video)video.play().catch(end)}
 })
}
function drawTitan(c,x,y,s,age,elapsed){
  const {glow}=battleEffects(c)
  c.save();c.translate(x,y);c.scale(s,s)
  const rect=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  function plate(top,bottom,...points){
   const g=c.createLinearGradient(0,points[0][1],0,points.at(-1)[1])
   g.addColorStop(0,top);g.addColorStop(1,bottom)
   c.beginPath();points.forEach(([a,b])=>c.lineTo(a,b));c.closePath()
   c.fillStyle=g;c.fill();c.strokeStyle='#0c101c';c.lineWidth=2;c.stroke()
  }
  c.fillStyle='#061027bb';c.beginPath();c.ellipse(0,1,160,13,0,0,7);c.fill()
  plate('#4b4450','#111625',[-151,-51],[152,-51],[122,-1],[-120,-1])
  for(let i=0;i<8;i++){
   c.save();c.translate(-115+i*33,-22);c.rotate(-elapsed*5)
   for(const [r,color] of [[19,'#090d19'],[15,'#504957'],[11,'#232438'],[5,'#766576']]){
    c.fillStyle=color;c.beginPath();c.arc(0,0,r,0,7);c.fill()
   }
   rect('#dfa66b',-1,-14,2,4);c.restore()
  }
  for(let i=0;i<19;i++)rect('#776675',-116+13*i-(elapsed*86)%13,-4,9,3)
  c.translate(0,Math.sin(elapsed*29)*.9)
  plate('#c38465','#252332',[-120,-83],[128,-83],[155,-52],[-161,-52])
  for(let i=0;i<7;i++){
   const k=i*43-154
   plate(i===0||i===5?'#eb4a38':'#707180','#201e2e',[k+6,-66],[k+45,-66],[k+37,-36],[k-2,-36])
   rect('#ffb571',k+7,-66,32,1.5)
   rect('#171928',k+8,-59,4,4)
  }
  rect('#3c3947',-60,-139,79,26);rect('#fc5043',-52,-134,16,6)
  rect('#151a2a',55,-182,2,78)
  plate('#897775','#1b1e2d',[-74,-127],[78,-127],[110,-96],[95,-80],[-108,-80])
  plate('#cc312c','#641c29',[12,-123],[37,-123],[14,-85],[-11,-85])
  rect('#fcb875',-73,-127,150,2)
  rect('#17192c',-24,-117,29,8);rect('#ff5241',-22,-115,24,3)
  const recoil=age>0?Math.max(0,1-age*4)*17:0
  rect('#0c101c',-211+recoil,-110,121,15);rect('#74707a',-210+recoil,-109,118,6)
  rect('#ee9d59',-210+recoil,-110,117,2)
  rect('#201e29',-232+recoil,-114,39,23);rect('#837281',-232+recoil,-113,36,6)
  for(let i=0;i<3;i++)rect('#090e1e',-226+i*9+recoil,-110,5,11)
  glow(-137,-71,31,.85);glow(-48,-131,14,.7)
  if(age>0&&age<.22)glow(-236,-101,96,1-age/.22)
  c.restore()
 }
