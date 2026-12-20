// The canvas and the backdrop share a 1672 × 941 coordinate system.
function intro(replay=false){
 if(!replay&&(!p.intro||p.reduce))return journalOnLaunch()
 if(!replay&&!p.prologue)return cinema('launch')
 panel.close()
 const stage=document.createElement('div')
 stage.id='intro'
 stage.innerHTML=`<div class="vista"><canvas width="1672" height="941"></canvas></div>
 <div class="crest">★ ★ ★<h1>FRONT <span>D’ACIER</span></h1><div>★　${gameVersion}　★</div></div>
 <footer><div class="load"><i></i></div><div class="percent"></div></footer>
 <button>${t('Passer')} »</button>`
 document.body.append(stage)
 game.inert=true
 const c=stage.querySelector('canvas').getContext('2d'),start=performance.now()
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
 const {glow,blast,runner}=battleEffects(c)
 function animate(now){
  if(ended)return
  const sec=(now-start)/1000,age=sec%3.1
  const progress=Math.min(1,sec/(replay?6.2:3.3),done/files.length)
  line.style.width=(progress*100)+'%'
  status.textContent=(done<files.length?t('Chargement'):t('Déploiement'))+'　'+Math.floor(progress*100)+' %'
  if(progress>=1||sec>9)return end()
  const mobile=matchMedia('(max-aspect-ratio:4/5)').matches
  const w=mobile?910:1672,h=mobile?1729:941
  if(c.canvas.width!==w){c.canvas.width=w;c.canvas.height=h}
  c.clearRect(0,0,w,h)
  if(!p.reduce){
   const [mx,my,tx,ty,rx,ry]=mobile?[614,1075,758,1223,370,1370]:[953,440,1400,609,521,778]
   for(let j=0;j<4;j++){
    const x=(mobile?552:795)+sec*(mobile?81:114)-j*82
    if(x<(mobile?571:824))continue
    runner(x,(mobile?1331:754)+j%2*25,sec*13+j*3,.72+j%2*.19)
   }
   blast(mx,my,age-.55,181);blast(tx,ty,age-1,205)
   blast(tx-(mobile?59:88),ty+3,age-1.92,91);blast(mobile?548:835,mobile?1296:698,age-2.28,135)
   if(age>.55&&age<1){
    const f=(age-.55)/.45
    glow(mx+(tx-mx)*f,my-92*f+(ty-my+92)*f*f,28,1)
   }
   for(let j=0;j<4;j++){
    const f=(age-1.25-j*.13)*2.6
    if(f>0&&f<1){
     const x=rx+f*(tx-rx),y=ry+(ty-ry)*f
     glow(rx,ry,76,Math.max(0,1-f*4))
     c.strokeStyle='#ffde71';c.lineWidth=3;c.beginPath();c.moveTo(x,y);c.lineTo(x+65,y-11);c.stroke()
    }
   }
   for(let i=0;i<64;i++){
    const x=(i*981+sec*53)%w,y=h-(i*521+sec*(i%6+3)*17)%780
    c.fillStyle='#ffab49aa';c.fillRect(x,y,2+i%4,2+i%3)
   }
  }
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
 function runner(x,y,phase,size,enemy=false){
  c.save();c.translate(x,y);c.scale(enemy?-size:size,size)
  const bob=Math.cos(phase*2)*2
  c.lineCap='round'
  function limb(color,w,...points){
   c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(...points[0]);points.slice(1).forEach(pt=>c.lineTo(...pt));c.stroke()
  }
  c.fillStyle='#160f1855';c.beginPath();c.ellipse(0,0,36,5,0,0,Math.PI*2);c.fill()
  for(let dir of [-1,1]){
   const swing=Math.sin(phase)*dir,knee=13*swing+7,foot=24*swing-3,h=-3-16*Math.max(0,dir*Math.cos(phase))
   limb(dir===1?'#392d29':'#251f22',10,[0,-33+bob],[knee,-18-5*swing],[foot,h],[foot+6,h])
  }
  c.translate(0,bob)
  limb('#252326',22,[0,-38],[7,-58])
  limb('#50452d',14,[-9,-44],[-5,-60])
  limb('#392624',12,[12,-62],[14,-69])
  c.fillStyle='#25262a';c.beginPath();c.arc(12,-70,12,Math.PI,Math.PI*2);c.fill()
  limb('#3a3328',4,[1,-70],[26,-70])
  limb('#15181a',5,[7,-51],[42,-55])
  limb('#15181a',3,[38,-55],[57,-56])
  limb('#675237',8,[5,-56],[11,-42],[30,-52])
  limb(enemy?'#e7372e':'#1c78cf',9,[5,-55],[8,-51])
  limb(enemy?'#fc5444':'#80dfff',3,[15,-68],[23,-68])
  limb('#fdac56',1.8,[-7,-61],[1,-62])
  limb('#fdac56',1.6,[5,-79],[13,-81],[21,-77])
  limb('#141323',5,[-6,-38],[6,-36])
  c.restore()
 }
 return {glow,blast,runner}
}
