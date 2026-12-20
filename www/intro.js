// Loading screen: a generated film loop of the dawn artwork (soldiers, tank
// fire, distant explosions) under the title and progress bar. No drawn
// characters are overlaid. The static artwork stays as poster/fallback.
function intro(replay=false){
 if(!replay&&(!p.intro||p.reduce))return journalOnLaunch()
 if(!replay&&!p.film34)return cinema('launch')
 panel.close()
 const stage=document.createElement('div')
 stage.id='intro'
 const film=p.reduce?'':`<video autoplay muted loop playsinline preload="auto" src="${matchMedia('(max-aspect-ratio:4/5)').matches?'art/dawn-live.mp4':'art/dawn-live-wide.mp4'}"></video>`
 stage.innerHTML=`<div class="vista">${film}</div>
 <div class="crest">★ ★ ★<h1>SHADOW <span>WAR</span></h1><div>★　${gameVersion}　★</div></div>
 <footer><div class="load"><i></i></div><div class="percent"></div></footer>
 <button>${t('Passer')} »</button>`
 document.body.append(stage)
 game.inert=true
 const start=performance.now()
 const line=stage.querySelector('.load i'),status=stage.querySelector('.percent')
 let done=0,ended=false
 const files=['base','portrait','icons','front','world','map','dawn','dawn-mobile']
 for(const name of files){
  const img=new Image()
  img.src='art/'+name+'.webp'
  img.decode().catch(()=>{}).finally(()=>done++)
 }
 const end=()=>{
  if(ended)return
  ended=true;stage.remove();game.inert=false
  document.removeEventListener('keydown',skip,true)
  if(replay)command('settings')
  else journalOnLaunch()
  document.dispatchEvent(new Event('introEnd'))
 }
 function skip(e){if(['Escape','Enter','Space'].includes(e.code)){e.preventDefault();e.stopPropagation();end()}}
 document.addEventListener('keydown',skip,true)
 stage.querySelector('button').onclick=end
 function animate(now){
  if(ended)return
  const sec=(now-start)/1000,age=sec%3.1
  const progress=Math.min(1,sec/(replay?6.2:4.8),done/files.length)
  line.style.width=(progress*100)+'%'
  status.textContent=(done<files.length?t('Chargement'):t('Déploiement'))+'　'+Math.floor(progress*100)+' %'
  if(progress>=1||sec>9)return end()
  requestAnimationFrame(animate)
 }
 requestAnimationFrame(animate)
}

function battleEffects(c){
 function glow(x,y,r,alpha){
  if(alpha<=0)return
  c.save();c.globalAlpha=alpha
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,'#fffde1');g.addColorStop(.17,'#ffff94');g.addColorStop(.4,'#ff931ee0');g.addColorStop(1,'#ff4a0000')
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()
 }
 function blast(x,y,age,r){
  if(age<0||age>1.3)return
  glow(x,y,r*(.58+age),Math.max(0,1-age*2))
  for(let i=0;i<30;i++){
   const k=i*2.4,speed=(i*173%220)+55
   const dx=Math.cos(k)*speed,dy=Math.sin(k)*speed-145
   c.fillStyle='rgba(255,211,97,'+Math.max(0,1-age)+')'
   c.fillRect(x+dx*age,y+dy*age+230*age*age,5,3)
  }
  for(let i=0;i<7;i++){
   c.fillStyle='rgba(52,36,39,'+Math.max(0,.14-age*.105)+')'
   c.beginPath();c.arc(x+Math.cos(i*4)*age*96,y-(i*16+40)*age,age*64+6,0,Math.PI*2);c.fill()
  }
 }
 return {glow,blast}
}
