// Prologue. Keep the action inside the central safe area, including in portrait.
function cinema(destination){
 panel.close()
 const stage=document.createElement('div')
 stage.id='intro';stage.className='film'
 stage.innerHTML=`<canvas></canvas><button>${t('Passer')} »</button>
 <button class="audioCue" aria-label="${t('Effets sonores')}" aria-pressed="false"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path fill="currentColor" d="M3 9H7L12 4V20L7 15H3Z"/><path d="M16 8Q20 12 16 16M19 5Q26 12 19 19"/><path class="muteLine" d="M2 2L22 22"/></svg></button>
 <div class="subtitles"><em></em><strong></strong><span></span></div><i></i>`
 document.body.append(stage);game.inert=true
 const canvas=stage.querySelector('canvas'),c=canvas.getContext('2d')
 const {glow,blast,runner}=battleEffects(c)
 const subtitle=stage.querySelector('.subtitles')
 const cues=[
  ['VALMONT　/　03:17',tr('Alerte rouge','Red alert','Alerta roja'),tr('Les blindés ont franchi le pont Est.','Armor has crossed the East Bridge.','Los blindados han cruzado el puente este.')],
  ['02　/　TITAN',tr('Ils sont en ville','They’re inside','Ya están aquí'),tr('Le char de tête se dirige vers la tour.','The lead tank is heading for the tower.','El primer tanque se dirige a la torre.')],
  ['03　/　VALMONT',tr('Tenez la ligne !','Hold the line!','¡Resistid!'),tr('Commandant, les trois accès sont à vous.','Commander, the three approaches are yours.','Comandante, defiende los tres accesos.')]
 ]
 let stopped=false,scene=-1,elapsed=0,last,muted=true,shot=-1
 const end=()=>{
  if(stopped)return
  stopped=true;stage.remove();game.inert=false
  document.removeEventListener('keydown',keys,true)
  if(destination==='launch'){p.prologue=true;save();journalOnLaunch()}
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
 audio.onclick=()=>{muted=!muted;audio.setAttribute('aria-pressed',!muted);if(!muted)tone(90,.6,.1,37)}
 const images=['city','invasion'].map(name=>{
  const img=new Image()
  // The desktop bundle embeds data URLs in the same CSS variables.
  img.src=getComputedStyle(stage).getPropertyValue('--'+name).trim().slice(4,-1).replace(/^["']|["']$/g,'')
  return img
 })
 // Use real DOM backgrounds for the bundled and hosted artwork alike.
 function background(index,zoom,baseline){
  const img=images[index]
  if(!img.naturalWidth)return
  const w=canvas.width,h=canvas.height
  const scale=Math.max(w/img.width,h/img.height)*zoom
  c.drawImage(img,(w-img.width*scale)*.5,(h-img.height*scale)*baseline,img.width*scale,img.height*scale)
 }
 function animate(now){
  if(stopped)return
  if(last&&!document.hidden)elapsed+=Math.min(.25,(now-last)/1000)
  last=now
  if(elapsed>=10.8)return end()
  const w=Math.min(1800,Math.round(innerWidth*Math.min(2,devicePixelRatio))),h=Math.round(w*innerHeight/innerWidth)
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  const index=elapsed<3.7?0:elapsed<6.45?1:2
  const sec=elapsed-[0,3.7,6.45][index],age=sec-(index===0?2.45:1.55)
  if(index!==scene){
   scene=index
   cues[index].forEach((line,i)=>subtitle.children[i].textContent=line)
   if(!p.reduce)subtitle.animate([{opacity:0,translate:'0 8px'},{opacity:1,translate:'0'}],{duration:420})
  }
  if(age>=0&&shot!==index){
   shot=index
   if(!muted&&!p.reduce){tone(160,.22,.15,26);tone(64,1,.16,25)}
  }
  c.save()
  if(!p.reduce&&age>=0&&age<.28)c.translate(0,h*.012*Math.sin(age*116)*(1-age/.28))
  background(index===1?1:0,1.03,index===1?.44:.65)
  const unit=Math.min(w/580,h/600)
  if(index!==1&&!p.reduce){
   const y=h*.71
   c.save();c.translate(w/2,y);c.scale(unit,unit)
   const x=index===0?360-sec*106:228-sec*45
   drawTitan(c,x+228,-51,.69,age-.55,elapsed)
   for(let j=0;j<5;j++)runner(x-290+64*j,-19+j%2*8,sec*12+j,.85,true)
   drawTitan(c,x,0,1,age,elapsed)
   for(let j=0;j<5;j++)runner(x-161+j*100-sec*50,49-(j%2)*14,sec*12+j*4,1.34,true)
   if(index===2)for(let j=0;j<3;j++)runner(-402-j*109+sec*73,74-j*13,sec*13+j*4,1.56)
   if(age>0&&age<.26)glow(x-234-age*564,-101+age*102,23,1)
   blast(x-370,-66,age-.26,174);blast(x-252,-33,age-.85,92)
   if(index===2)blast(52,-80,sec-3,130)
   c.restore()
  }
  if(!p.reduce)for(let i=0;i<80;i++){
   c.fillStyle=i%2?'#f37128ce':'#ffd593c4'
   c.fillRect((i*421+elapsed*75)%w,h-((i*71+elapsed*(40+i%8*15))%h),2+i%4,2+i%2)
  }
  c.restore()
  stage.lastElementChild.style.width=(100*elapsed/10.8)+'%'
  requestAnimationFrame(animate)
 }
 Promise.race([Promise.allSettled(images.map(img=>img.decode())),new Promise(r=>setTimeout(r,2400))]).then(()=>requestAnimationFrame(animate))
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
