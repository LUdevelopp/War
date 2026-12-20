// Living base: day/night grading from the player's local clock, rotating
// weather, seasonal events (Christmas, Halloween, Easter, New Year) and a
// canvas layer of extra life — patrols, a jogging squad, helicopter, jeep,
// birds, rain, snow, fog, petals, garlands, pumpkins, eggs — drawn over the
// looping film of the base. Everything pauses behind panels and battles,
// and "reduce animations" turns the motion off (grading and chip remain).
let lifeCanvas,lifeCtx,lifeChip,lifeState,lifeMinute=-1,lifeRaf=0,lifeLast=0
const lifeRand=seed=>{let s=seed>>>0;return()=>((s=(s*1664525+1013904223)>>>0)/4294967296)}
function easterSunday(year){
 const a=year%19,b=Math.floor(year/100),c=year%100,d=Math.floor(b/4),e=b%4
 const f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3)
 const h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4
 const l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451)
 const month=Math.floor((h+l-7*m+114)/31),day=((h+l-7*m+114)%31)+1
 return new Date(year,month-1,day)
}
function lifeCompute(now){
 const hour=now.getHours()+now.getMinutes()/60
 const phase=hour<6||hour>=20?'night':hour<8?'dawn':hour<18?'day':'dusk'
 const month=now.getMonth(),date=now.getDate()
 let event=''
 if((month===11&&date>=1)||(month===0&&date<=6))event='christmas'
 else if((month===9&&date>=20)||(month===10&&date<=2))event='halloween'
 else if((month===11&&date===31)||(month===0&&date===1))event='newyear'
 else if(month===6&&date===14)event='bastille'
 else{
  const easter=easterSunday(now.getFullYear())
  const diff=Math.round((new Date(now.getFullYear(),month,date)-easter)/864e5)
  if(diff>=-7&&diff<=2)event='easter'
 }
 const dayOfYear=Math.floor((now-new Date(now.getFullYear(),0,0))/864e5)
 const rand=lifeRand(now.getFullYear()*1000+dayOfYear*10+Math.floor(hour/3))()
 let weather
 if(event==='christmas')weather='snow'
 else if(event==='halloween')weather=rand<.7?'fog':'rain'
 else if(event==='easter')weather=rand<.82?'petals':'rain'
 else if(month===11||month<=1)weather=rand<.38?'snow':rand<.58?'rain':rand<.72?'fog':'clear'
 else if(month<=4)weather=rand<.3?'rain':rand<.42?'fog':rand<.56?'petals':'clear'
 else if(month<=7)weather=rand<.16?'storm':rand<.34?'rain':rand<.42?'fog':'clear'
 else weather=rand<.36?'rain':rand<.6?'fog':'clear'
 if(window.__shadowLifeWeather)weather=window.__shadowLifeWeather
 return{phase,event,weather,hour}
}
const lifeLabels=()=>({
 dawn:tr('Aube','Dawn','Amanecer'),day:tr('Jour','Day','Día'),
 dusk:tr('Crépuscule','Dusk','Atardecer'),night:tr('Nuit','Night','Noche'),
 clear:tr('Ciel dégagé','Clear sky','Cielo despejado'),rain:tr('Pluie','Rain','Lluvia'),
 storm:tr('Orage','Storm','Tormenta'),snow:tr('Neige','Snow','Nieve'),
 fog:tr('Brouillard','Fog','Niebla'),petals:tr('Printemps','Spring','Primavera'),
 christmas:tr('Noël','Christmas','Navidad'),halloween:'Halloween',
 easter:tr('Pâques','Easter','Pascua'),newyear:tr('Nouvel An','New Year','Año Nuevo'),
 bastille:tr('14 Juillet','Bastille Day','14 de julio')
})
const lifeIcons={dawn:'🌅',day:'☀️',dusk:'🌇',night:'🌙',clear:'☀️',rain:'🌧️',storm:'⛈️',
 snow:'❄️',fog:'🌫️',petals:'🌸',christmas:'🎄',halloween:'🎃',easter:'🐣',newyear:'🎆',bastille:'🎆'}
function lifeAttach(scene){
 const now=window.__shadowLife?new Date(window.__shadowLife):new Date()
 lifeState=lifeCompute(now)
 lifeMinute=now.getHours()*60+now.getMinutes()
 scene.dataset.phase=lifeState.phase
 scene.dataset.weather=lifeState.weather
 scene.dataset.event=lifeState.event
 if(!lifeChip){lifeChip=document.createElement('div');lifeChip.className='lifeChip'}
 const labels=lifeLabels()
 const event=lifeState.event?` · ${lifeIcons[lifeState.event]} ${labels[lifeState.event]}`:''
 lifeChip.textContent=`${lifeIcons[lifeState.phase]} ${labels[lifeState.phase]} · ${lifeIcons[lifeState.weather]} ${labels[lifeState.weather]}${event}`
 scene.append(lifeChip)
 if(p.reduce){lifeCanvas?.remove();return}
 if(!lifeCanvas){
  lifeCanvas=document.createElement('canvas')
  lifeCanvas.className='lifeCanvas'
  lifeCanvas.setAttribute('aria-hidden','true')
  lifeCtx=lifeCanvas.getContext('2d')
 }
 scene.append(lifeCanvas)
 if(!lifeRaf)lifeRaf=requestAnimationFrame(lifeFrame)
}
// --- canvas cast -----------------------------------------------------------
const lifePeople=[
 {path:[[6,58],[28,55],[48,53],[70,55],[94,60]],speed:.011,off:0,kit:'#5c6e35'},
 {path:[[94,62],[70,57],[48,55],[28,57],[6,60]],speed:.010,off:.45,kit:'#66763a'},
 {path:[[14,64],[24,70],[30,78]],speed:.009,off:.2,kit:'#55662f'},
 {path:[[30,78],[24,70],[14,64]],speed:.009,off:.75,kit:'#5c6e35'},
 {path:[[80,60],[90,62]],speed:.016,off:0,kit:'#4d5c2c',pace:true},
 {path:[[10,60],[20,58]],speed:.015,off:.5,kit:'#66763a',pace:true},
 {path:[[79,72],[89,74]],speed:.008,off:.1,kit:'#e8e4da',medic:true},
 {path:[[16,80],[27,82]],speed:.010,off:.6,kit:'#33507e',officer:true}
]
const lifeSquad=[0,1,2,3].map(i=>({path:[[2,85],[30,83],[60,84],[98,86]],
 speed:.02,off:i*.035,kit:'#5c6e35',run:true}))
function lifePoint(path,u){
 const pts=path.map(([x,y])=>[x/100,y/100])
 let total=0;const segs=[]
 for(let i=1;i<pts.length;i++){
  const len=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1])
  segs.push(len);total+=len
 }
 let d=u*total
 for(let i=0;i<segs.length;i++){
  if(d<=segs[i]||i===segs.length-1){
   const f=segs[i]?Math.min(1,d/segs[i]):0
   return{x:pts[i][0]+(pts[i+1][0]-pts[i][0])*f,
          y:pts[i][1]+(pts[i+1][1]-pts[i][1])*f,
          dir:pts[i+1][0]>=pts[i][0]?1:-1}
  }
  d-=segs[i]
 }
}
function lifeSoldier(c,x,y,h,dir,phase,person){
 const bob=Math.abs(Math.sin(phase))*h*.045,swing=Math.sin(phase)*h*.16
 c.save();c.translate(x,y);c.scale(dir,1)
 c.fillStyle='rgba(20,30,20,.35)'
 c.beginPath();c.ellipse(0,0,h*.3,h*.07,0,0,7);c.fill()
 c.lineCap='round'
 const leg=(dx,dy)=>{c.strokeStyle='#3d4630';c.lineWidth=h*.11
  c.beginPath();c.moveTo(0,-h*.42-bob);c.lineTo(dx,-h*.2-bob*.4);c.lineTo(dx+dy,0);c.stroke()
  c.strokeStyle='#2c241c';c.lineWidth=h*.09
  c.beginPath();c.moveTo(dx+dy,0);c.lineTo(dx+dy+h*.12,0);c.stroke()}
 leg(swing,h*.05);leg(-swing,h*.02)
 c.fillStyle=person.kit
 c.beginPath();c.roundRect(-h*.17,-h*.78-bob,h*.34,h*.42,h*.1);c.fill()
 c.strokeStyle='rgba(15,25,15,.65)';c.lineWidth=Math.max(1,h*.025);c.stroke()
 c.fillStyle='rgba(255,255,255,.16)'
 c.beginPath();c.roundRect(-h*.13,-h*.75-bob,h*.13,h*.36,h*.05);c.fill()
 c.fillStyle='rgba(30,36,24,.8)';c.fillRect(-h*.17,-h*.46-bob,h*.34,h*.06)
 c.fillStyle='#ffd54a';c.fillRect(-h*.035,-h*.455-bob,h*.07,h*.05)
 c.fillStyle=person.medic?'#d8d2c4':'#47542c'
 c.beginPath();c.roundRect(-h*.3,-h*.74-bob,h*.15,h*.3,h*.05);c.fill()
 if(person.medic){c.fillStyle='#d23b2e';c.fillRect(-h*.26,-h*.64-bob,h*.08,h*.025);
  c.fillRect(-h*.23,-h*.67-bob,h*.025,h*.08)}
 c.strokeStyle=person.kit;c.lineWidth=h*.1
 c.beginPath();c.moveTo(h*.08,-h*.7-bob);c.lineTo(h*.24+swing*.4,-h*.48-bob);c.stroke()
 c.beginPath();c.moveTo(-h*.08,-h*.7-bob);c.lineTo(-h*.2-swing*.4,-h*.5-bob);c.stroke()
 c.strokeStyle='#22262b';c.lineWidth=h*.055
 c.beginPath();c.moveTo(h*.02,-h*.56-bob);c.lineTo(h*.42,-h*.66-bob);c.stroke()
 c.fillStyle='#eeb98f'
 c.beginPath();c.arc(h*.03,-h*.87-bob,h*.145,0,7);c.fill()
 c.strokeStyle='rgba(90,55,30,.5)';c.lineWidth=1;c.stroke()
 c.fillStyle='#2c2118'
 c.beginPath();c.arc(h*.09,-h*.87-bob,h*.018,0,7);c.fill()
 c.beginPath();c.arc(h*.15,-h*.8-bob,h*.028,0,Math.PI);c.fill()
 c.fillStyle=person.officer?'#274b8f':'#4d6030'
 c.beginPath();c.arc(h*.02,-h*.93-bob,h*.165,Math.PI*.95,Math.PI*2.02);c.fill()
 c.strokeStyle='rgba(15,25,15,.6)';c.stroke()
 c.fillRect(-h*.16,-h*.945-bob,h*.4,h*.04)
 c.fillStyle='#fff';c.beginPath();c.arc(h*.02,-h*1.0-bob,h*.038,0,7);c.fill()
 c.restore()
}
function lifeHeli(c,x,y,s,t){
 c.save();c.translate(x,y)
 c.fillStyle='#55662f'
 c.beginPath();c.ellipse(0,0,s*.5,s*.24,0,0,7);c.fill()
 c.fillStyle='#9fd4e8';c.beginPath();c.ellipse(s*.28,-s*.03,s*.2,s*.15,0,0,7);c.fill()
 c.fillStyle='#47542c';c.fillRect(-s*1.05,-s*.07,s*.62,s*.11)
 c.save();c.translate(-s*1.05,0);c.rotate(t*22)
 c.fillRect(-s*.03,-s*.22,s*.06,s*.44);c.restore()
 c.strokeStyle='rgba(30,36,30,.75)';c.lineWidth=2
 const blur=.75+.25*Math.sin(t*40)
 c.beginPath();c.ellipse(0,-s*.3,s*.95*blur,s*.045,0,0,7);c.stroke()
 c.fillRect(-s*.04,-s*.32,s*.08,s*.14)
 c.strokeStyle='#333a2c';c.lineWidth=s*.045
 c.beginPath();c.moveTo(-s*.3,s*.3);c.lineTo(s*.36,s*.3);c.stroke()
 c.fillStyle='#fff';c.beginPath();c.arc(-s*.12,0,s*.07,0,7);c.fill()
 c.restore()
}
function lifeJeep(c,x,y,s,dir,t,night){
 c.save();c.translate(x,y);c.scale(dir,1)
 if(night){
  const g=c.createLinearGradient(s*.5,0,s*1.7,0)
  g.addColorStop(0,'rgba(255,230,150,.5)');g.addColorStop(1,'rgba(255,230,150,0)')
  c.fillStyle=g;c.beginPath();c.moveTo(s*.48,-s*.22);c.lineTo(s*1.7,-s*.05);
  c.lineTo(s*1.7,s*.22);c.closePath();c.fill()
 }
 c.fillStyle='rgba(20,30,20,.35)'
 c.beginPath();c.ellipse(0,s*.16,s*.58,s*.09,0,0,7);c.fill()
 c.fillStyle='#5c6e35'
 c.beginPath();c.roundRect(-s*.55,-s*.34,s*1.1,s*.34,s*.07);c.fill()
 c.fillStyle='#47542c'
 c.beginPath();c.roundRect(-s*.34,-s*.58,s*.56,s*.28,s*.06);c.fill()
 c.fillStyle='#9fd4e8';c.fillRect(s*.02,-s*.54,s*.16,s*.2)
 c.fillStyle='#e8b48c';c.beginPath();c.arc(-s*.12,-s*.46,s*.09,0,7);c.fill()
 c.fillStyle='#5c6e35';c.beginPath();c.arc(-s*.12,-s*.48,s*.11,Math.PI,0);c.fill()
 c.fillStyle='#fff';c.beginPath();c.arc(-s*.02,-s*.18,s*.07,0,7);c.fill()
 c.fillStyle='#ffe9a8';c.beginPath();c.arc(s*.53,-s*.2,s*.05,0,7);c.fill()
 for(const wx of[-s*.34,s*.34]){
  c.fillStyle='#1d2126';c.beginPath();c.arc(wx,s*.05,s*.15,0,7);c.fill()
  c.strokeStyle='#8b93a0';c.lineWidth=s*.035
  for(let i=0;i<3;i++){const a=t*7+i*2.1
   c.beginPath();c.moveTo(wx,s*.05);c.lineTo(wx+Math.cos(a)*s*.12,s*.05+Math.sin(a)*s*.12);c.stroke()}
 }
 c.restore()
}
// --- frame -----------------------------------------------------------------
const lifeSeeds=Array.from({length:220},(_,i)=>lifeRand(i*7919+13)())
function lifeFrame(nowMs){
 lifeRaf=requestAnimationFrame(lifeFrame)
 if(nowMs-lifeLast<33)return
 lifeLast=nowMs
 const scene=game.querySelector('.scene')
 if(!lifeCanvas||!lifeCanvas.isConnected||!scene||document.hidden||panel.open||battle||p.reduce)return
 const minute=new Date().getHours()*60+new Date().getMinutes()
 if(minute!==lifeMinute&&!window.__shadowLife)lifeAttach(scene)
 const w=scene.clientWidth,h=scene.clientHeight
 if(!w||!h)return
 const dpr=Math.min(1.5,devicePixelRatio||1)
 if(lifeCanvas.width!==Math.round(w*dpr)||lifeCanvas.height!==Math.round(h*dpr)){
  lifeCanvas.width=Math.round(w*dpr);lifeCanvas.height=Math.round(h*dpr)
 }
 const c=lifeCtx;c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h)
 const t=nowMs/1000,{phase,weather,event}=lifeState
 const night=phase==='night',dark=night||phase==='dusk'
 const portrait=h>w
 // sky: stars, moon, sun glow
 if(night||phase==='dawn'){
  for(let i=0;i<90;i++){
   const x=lifeSeeds[i]*w,y=lifeSeeds[i+90]*h*.34
   c.globalAlpha=(night?.9:.35)*(.45+.55*Math.abs(Math.sin(t*1.7+i)))
   c.fillStyle='#fff';c.fillRect(x,y,1.6,1.6)
  }
  c.globalAlpha=1
 }
 if(night||event==='halloween'){
  const mx=w*.68,my=h*(portrait?.185:.15),mr=Math.min(w,h)*.038
  const glow=c.createRadialGradient(mx,my,mr*.4,mx,my,mr*3.4)
  glow.addColorStop(0,'rgba(240,244,255,.5)');glow.addColorStop(1,'rgba(240,244,255,0)')
  c.fillStyle=glow;c.beginPath();c.arc(mx,my,mr*3.4,0,7);c.fill()
  c.fillStyle='#f4f6ff';c.beginPath();c.arc(mx,my,mr,0,7);c.fill()
  c.fillStyle='rgba(190,200,225,.8)'
  c.beginPath();c.arc(mx-mr*.3,my-mr*.2,mr*.16,0,7);c.fill()
  c.beginPath();c.arc(mx+mr*.25,my+mr*.35,mr*.12,0,7);c.fill()
 }
 // warm windows at night
 if(dark){
  const spots=portrait?[[.3,.43],[.5,.42],[.68,.43],[.82,.55],[.18,.55]]
                      :[[.4,.42],[.55,.4],[.68,.42],[.85,.5],[.16,.52]]
  for(const[sx,sy]of spots){
   const g=c.createRadialGradient(w*sx,h*sy,1,w*sx,h*sy,26)
   g.addColorStop(0,'rgba(255,205,110,.75)');g.addColorStop(1,'rgba(255,205,110,0)')
   c.fillStyle=g;c.beginPath();c.arc(w*sx,h*sy,26,0,7);c.fill()
  }
 }
 // birds by day, bats on Halloween
 if(!night&&event!=='halloween'){
  const bx=((t*.014)%1.3-.15)*w,by=h*.16+Math.sin(t*.9)*8
  c.strokeStyle='rgba(35,50,70,.8)';c.lineWidth=2;c.lineCap='round'
  for(let i=0;i<5;i++){
   const x=bx-i*22,y=by+Math.abs(i-2)*9,flap=Math.sin(t*9+i)*4
   c.beginPath();c.moveTo(x-7,y-flap);c.quadraticCurveTo(x,y+3,x+7,y-flap);c.stroke()
  }
 }
 if(event==='halloween'){
  c.fillStyle='rgba(18,16,30,.92)'
  for(let i=0;i<6;i++){
   const x=((t*.02+i*.17)%1.2-.1)*w,y=h*(.12+lifeSeeds[i]*.16)+Math.sin(t*2.2+i*2)*10
   const flap=Math.sin(t*13+i*1.7)*7,s=9+lifeSeeds[i+40]*6
   c.beginPath();c.moveTo(x-s,y-flap);c.quadraticCurveTo(x-s*.4,y+s*.5,x,y)
   c.quadraticCurveTo(x+s*.4,y+s*.5,x+s,y-flap);c.quadraticCurveTo(x,y+s*.7,x-s,y-flap);c.fill()
  }
 }
 // helicopter flyby
 const heliCycle=(t%30)/30
 if(heliCycle<.42){
  const hx=(-.18+heliCycle/.42*1.36)*w
  lifeHeli(c,hx,h*(portrait?.155:.14)+Math.sin(t*1.6)*7,Math.min(w,h)*.07,t)
 }
 // Santa sleigh on Christmas nights
 if(event==='christmas'&&dark){
  const u=(t%42)/42
  if(u<.3){
   const x=(-.12+u/.3*1.24)*w,y=h*.13+Math.sin(t*1.3)*9,s=Math.min(w,h)*.05
   c.fillStyle='rgba(22,20,38,.95)'
   c.beginPath();c.ellipse(x,y,s*.8,s*.3,0,0,7);c.fill()
   c.beginPath();c.arc(x-s*.15,y-s*.42,s*.34,0,7);c.fill()
   for(let i=0;i<3;i++){
    const rx=x+s*(1.3+i*.95),ry=y-s*.15+Math.sin(t*6+i)*s*.1
    c.beginPath();c.ellipse(rx,ry,s*.5,s*.24,0,0,7);c.fill()
    c.beginPath();c.arc(rx+s*.5,ry-s*.3,s*.2,0,7);c.fill()
    c.strokeStyle='rgba(22,20,38,.95)';c.lineWidth=2
    c.beginPath();c.moveTo(rx+s*.55,ry-s*.45);c.lineTo(rx+s*.75,ry-s*.8);c.stroke()
   }
   for(let i=0;i<14;i++){
    c.globalAlpha=.75*(1-i/14);c.fillStyle='#ffe9a8'
    c.fillRect(x-s*(1+i*.55),y+Math.sin(t*5+i)*5,2.4,2.4)
   }
   c.globalAlpha=1
  }
 }
 // people: patrols, squad, jeep — sorted by depth
 const actors=[]
 for(const person of[...lifePeople,...lifeSquad]){
  let u=(person.off+t*person.speed)%1
  if(person.pace)u=u<.5?u*2:2-u*2
  const pt=lifePoint(person.path,u)
  actors.push({y:pt.y,draw:()=>{
   const size=Math.max(24,Math.min(48,h*.046))*(.68+pt.y*.55)
   lifeSoldier(c,pt.x*w,pt.y*h,size,pt.dir,t*(person.run?11:7.5)+person.off*40,person)
  }})
 }
 const jeepCycle=(t%38)/38
 if(jeepCycle<.5){
  const dir=jeepCycle<.25?1:-1
  const u=dir>0?jeepCycle/.25:(jeepCycle-.25)/.25
  const jx=(dir>0?-.14+u*1.28:1.14-u*1.28)*w,jy=h*(portrait?.845:.88)
  actors.push({y:jy/h,draw:()=>lifeJeep(c,jx,jy,Math.min(w,h)*.13,dir,t,night)})
 }
 actors.sort((a,b)=>a.y-b.y).forEach(a=>a.draw())
 // seasonal dressing
 if(event==='christmas')lifeChristmas(c,w,h,t,portrait)
 if(event==='halloween')lifePumpkins(c,w,h,t)
 if(event==='easter')lifeEaster(c,w,h,t)
 if((event==='newyear'||event==='bastille')&&dark)lifeFireworks(c,w,h,t)
 // weather
 if(weather==='rain'||weather==='storm')lifeRain(c,w,h,t,weather==='storm')
 if(weather==='snow')lifeSnow(c,w,h,t)
 if(weather==='fog'||event==='halloween')lifeFog(c,w,h,t)
 if(weather==='petals')lifePetals(c,w,h,t)
 if(weather==='storm'&&lifeSeeds[Math.floor(t*2)%200]>.93){
  c.fillStyle='rgba(235,242,255,.4)';c.fillRect(0,0,w,h)
 }
}
function lifeChristmas(c,w,h,t,portrait){
 const strings=portrait?[[.16,.4,.84,.4,.045],[.22,.47,.78,.47,.035]]
                       :[[.3,.34,.72,.34,.05],[.36,.44,.66,.44,.04]]
 const colors=['#ff5252','#ffd54a','#52e07a','#4ab8ff','#ff8ae0']
 for(const[x1,y1,x2,y2,sag]of strings){
  c.strokeStyle='rgba(30,60,35,.85)';c.lineWidth=1.6;c.beginPath()
  c.moveTo(w*x1,h*y1);c.quadraticCurveTo(w*(x1+x2)/2,h*(y1+sag),w*x2,h*y2);c.stroke()
  for(let i=0;i<=16;i++){
   const f=i/16,x=w*(x1+(x2-x1)*f),y=h*(y1+2*sag*f*(1-f))
   const tw=.55+.45*Math.sin(t*4+i*1.9)
   c.globalAlpha=tw;c.fillStyle=colors[i%5]
   c.beginPath();c.arc(x,y+3,3.1,0,7);c.fill()
   c.globalAlpha=tw*.35;c.beginPath();c.arc(x,y+3,7,0,7);c.fill()
  }
  c.globalAlpha=1
 }
 // tree, bottom left
 const tx=w*.07,base=h*(portrait?.885:.93),th=h*(portrait?.125:.2)
 c.fillStyle='#6b4a2a';c.fillRect(tx-4,base-10,8,12)
 for(let i=0;i<4;i++){
  const tw2=th*.34*(1-i*.17),ty=base-th*.18-i*th*.2
  c.fillStyle=i%2?'#1e6b3a':'#25804a'
  c.beginPath();c.moveTo(tx-tw2,ty);c.lineTo(tx+tw2,ty);c.lineTo(tx,ty-th*.34);c.closePath();c.fill()
 }
 for(let i=0;i<22;i++){
  const f=lifeSeeds[i+60],y=base-th*.15-f*th*.72
  const spread=th*.3*(1-f*.75),x=tx+(lifeSeeds[i+120]-.5)*2*spread
  c.globalAlpha=.6+.4*Math.sin(t*5+i*2.3);c.fillStyle=colors[i%5]
  c.beginPath();c.arc(x,y,2.8,0,7);c.fill()
 }
 c.globalAlpha=1;c.fillStyle='#ffd54a'
 const sx=tx,sy=base-th*.98
 c.beginPath()
 for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?4.5:10
  c[i?'lineTo':'moveTo'](sx+Math.cos(a)*r,sy+Math.sin(a)*r)}
 c.closePath();c.fill()
 for(const[gx,gc]of[[.13,'#d23b2e'],[.17,'#2e7ad2']]){
  c.fillStyle=gc;c.fillRect(w*gx,base-14,17,14)
  c.fillStyle='#ffd54a';c.fillRect(w*gx+7,base-14,3,14);c.fillRect(w*gx,base-9,17,3)
 }
}
function lifePumpkins(c,w,h,t){
 for(const[px,ps]of[[.07,1],[.13,.7],[.9,.9],[.95,.65]]){
  const x=w*px,y=h*.865,s=Math.min(w,h)*.04*ps
  c.fillStyle='#e07b1f';c.beginPath();c.ellipse(x,y,s,s*.82,0,0,7);c.fill()
  c.strokeStyle='rgba(150,75,10,.7)';c.lineWidth=1.4
  for(const f of[-.5,0,.5]){c.beginPath();c.ellipse(x+f*s,y,s*.45,s*.8,0,0,7);c.stroke()}
  c.fillStyle='#3d6b2a';c.fillRect(x-2,y-s*.95,4,s*.25)
  const flick=.75+.25*Math.sin(t*9+px*40)
  c.fillStyle=`rgba(255,214,90,${flick})`
  for(const ex of[-.38,.38]){
   c.beginPath();c.moveTo(x+ex*s-s*.16,y-s*.18);c.lineTo(x+ex*s+s*.16,y-s*.18)
   c.lineTo(x+ex*s,y+s*.08);c.closePath();c.fill()
  }
  c.beginPath();c.moveTo(x-s*.55,y+s*.3)
  for(let i=0;i<=6;i++)c.lineTo(x-s*.55+i*s*.18,y+s*(i%2?.48:.3))
  c.lineTo(x+s*.55,y+s*.62);c.lineTo(x-s*.55,y+s*.62);c.closePath();c.fill()
 }
}
function lifeEaster(c,w,h,t){
 const colors=['#ff8ab5','#7ad2ff','#ffd54a','#9be07a','#c49aff']
 const spots=[[.08,.68],[.15,.76],[.24,.84],[.8,.82],[.88,.7],[.94,.8],[.68,.86]]
 spots.forEach(([ex,ey],i)=>{
  const x=w*ex,y=h*ey,s=Math.min(w,h)*.026
  c.fillStyle=colors[i%5];c.beginPath();c.ellipse(x,y,s*.75,s,0,0,7);c.fill()
  c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=2
  c.beginPath();c.moveTo(x-s*.7,y);c.quadraticCurveTo(x,y-s*.4,x+s*.7,y);c.stroke()
  c.fillStyle='#fff';c.beginPath();c.arc(x,y+s*.45,s*.16,0,7);c.fill()
 })
 const u=(t%26)/26
 if(u<.45){
  const x=(-.06+u/.45*1.12)*w,y=h*.855-Math.abs(Math.sin(t*7))*h*.02,s=Math.min(w,h)*.04
  c.fillStyle='#f4f1ea'
  c.beginPath();c.ellipse(x,y,s*.75,s*.55,0,0,7);c.fill()
  c.beginPath();c.arc(x+s*.65,y-s*.4,s*.42,0,7);c.fill()
  for(const ear of[-.12,.16]){
   c.save();c.translate(x+s*(.55+ear),y-s*.75);c.rotate(ear*1.4+Math.sin(t*7)*.12)
   c.beginPath();c.ellipse(0,-s*.45,s*.15,s*.5,0,0,7);c.fill()
   c.fillStyle='#ffb7cd';c.beginPath();c.ellipse(0,-s*.45,s*.07,s*.34,0,0,7);c.fill()
   c.restore();c.fillStyle='#f4f1ea'
  }
  c.beginPath();c.arc(x-s*.75,y-s*.15,s*.26,0,7);c.fill()
  c.fillStyle='#333';c.beginPath();c.arc(x+s*.82,y-s*.48,s*.07,0,7);c.fill()
 }
}
function lifeFireworks(c,w,h,t){
 const colors=['#ff5252','#ffd54a','#4ab8ff','#52e07a','#ff8ae0','#fff']
 for(let burst=0;burst<3;burst++){
  const cycle=(t*.16+burst*.37)%1
  if(cycle>.55)continue
  const cx=w*(.22+burst*.28),cy=h*(.16+lifeSeeds[burst*31]*.14),r=cycle*Math.min(w,h)*.24
  c.globalAlpha=1-cycle/.55
  for(let i=0;i<26;i++){
   const a=i/26*Math.PI*2,x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r+cycle*cycle*46
   c.fillStyle=colors[(i+burst)%6];c.beginPath();c.arc(x,y,2.2,0,7);c.fill()
  }
 }
 c.globalAlpha=1
}
function lifeRain(c,w,h,t,storm){
 const n=storm?170:120
 c.strokeStyle='rgba(190,220,255,.55)';c.lineWidth=1.3;c.lineCap='round'
 c.beginPath()
 for(let i=0;i<n;i++){
  const x=((lifeSeeds[i]+t*(.22+lifeSeeds[i+80]*.12))%1)*w
  const y=((lifeSeeds[i+40]+t*(.85+lifeSeeds[i+120]*.4))%1)*h
  c.moveTo(x,y);c.lineTo(x-5,y+15)
 }
 c.stroke()
 c.strokeStyle='rgba(200,228,255,.5)'
 for(let i=0;i<22;i++){
  const x=lifeSeeds[i+150]*w,y=h*(.62+lifeSeeds[i+30]*.34)
  const r=2+((t*1.6+i*.37)%1)*9
  c.globalAlpha=.55*(1-r/11);c.beginPath();c.ellipse(x,y,r,r*.32,0,0,7);c.stroke()
 }
 c.globalAlpha=1
}
function lifeSnow(c,w,h,t){
 for(let i=0;i<170;i++){
  const x=((lifeSeeds[i]+Math.sin(t*.7+i)*.012)%1)*w
  const y=((lifeSeeds[i+60]+t*(.028+lifeSeeds[i+130]*.045))%1)*h
  c.globalAlpha=.45+lifeSeeds[i+20]*.55;c.fillStyle='#fff'
  c.beginPath();c.arc(x,y,1.1+lifeSeeds[i+100]*2.4,0,7);c.fill()
 }
 c.globalAlpha=1
 const g=c.createLinearGradient(0,h*.86,0,h)
 g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(255,255,255,.4)')
 c.fillStyle=g;c.fillRect(0,h*.86,w,h*.14)
}
function lifeFog(c,w,h,t){
 for(let i=0;i<14;i++){
  const x=((lifeSeeds[i]+t*.008*(i%2?1:-1))%1.3-.15)*w
  const y=h*(.3+lifeSeeds[i+70]*.62),r=w*(.16+lifeSeeds[i+30]*.2)
  const g=c.createRadialGradient(x,y,1,x,y,r)
  g.addColorStop(0,'rgba(225,235,245,.17)');g.addColorStop(1,'rgba(225,235,245,0)')
  c.fillStyle=g;c.beginPath();c.ellipse(x,y,r,r*.32,0,0,7);c.fill()
 }
}
function lifePetals(c,w,h,t){
 const colors=['#ffb7cd','#ffd9e6','#fff0f5','#f7c8ff']
 for(let i=0;i<55;i++){
  const x=((lifeSeeds[i]+t*.016)%1)*w+Math.sin(t*1.8+i)*12
  const y=((lifeSeeds[i+70]+t*(.02+lifeSeeds[i+130]*.025))%1)*h
  c.save();c.translate(x,y);c.rotate(t*2+i)
  c.globalAlpha=.85;c.fillStyle=colors[i%4]
  c.beginPath();c.ellipse(0,0,4.6,2.6,0,0,7);c.fill();c.restore()
 }
 c.globalAlpha=1
}
