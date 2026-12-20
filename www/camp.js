const camps=['Alpina','Sierra','Boréal']
const baseBonus=()=>p.baseIndex*5
const complete=()=>p.lv.every(n=>n===6)
const baseSteps=()=>p.lv.reduce((n,v)=>n+v-1,0)
const meritPrice=i=>p.lv[i]+1+p.baseIndex
function baseOverview(){
 const n=baseSteps(),next=camps[p.baseIndex+1]
 return `<div class="baseProgress"><div>${t('Base')} 0${p.baseIndex+1} · ${camps[p.baseIndex]}　${n}/20
 <small>${n<20?tr('Monte les quatre bâtiments au niveau 6.','Raise all four buildings to level 6.','Mejora los cuatro edificios al nivel 6.'):next?tr('Bonus conservés','Bonuses retained','Bonificaciones conservadas'):t('Niveau maximum atteint')}</small>
 <progress value="${n}" max="20"></progress></div>
 ${next&&complete()?act(next+' ›','advance'):'<span>★ '+p.merit+'<small>'+tr('1 par victoire solo','1 per solo win','1 por victoria individual')+'</small></span>'}</div>`
}
function campAction(action,i){
 if(action==='advance'){
  if(!complete()||!camps[p.baseIndex+1])return
  p.baseIndex++;p.lv=[1,1,1,1];i=0
 }else{
  if(!Number.isInteger(i)||p.lv[i]>=6||p.merit<meritPrice(i))return
  p.merit-=meritPrice(i);p.lv[i]++
 }
 save();home();upgradeView(i);tone(460,.5,.1,930)
}
function animateBase(){
 const scene=game.querySelector('.scene'),canvas=document.createElement('canvas')
 scene.dataset.camp=p.baseIndex
 canvas.className='life';canvas.setAttribute('aria-hidden','true')
 scene.after(canvas)
 const c=canvas.getContext('2d')
 function line(col,w,x,y,a,b){
  c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()
 }
 function oval(col,x,y,w,h){
  c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()
 }
 function patrol(x,y,s,f,dir,work=false){
  c.save();c.translate(x,y);c.scale(s*dir,s)
  oval('#30182866',3,1,14,3)
  for(const a of [-1,1]){
   const k=work?0:Math.sin(f)*a
   const foot=work?a*5:8*k
   const lift=work?0:Math.min(0,a*Math.cos(f))*5
   line('#302829',5,0,-14,foot,lift-1);line('#1a1b22',3,foot,lift,foot+3,lift)
  }
  c.translate(work?3:0,work?4+Math.sin(f):Math.cos(f*2))
  line('#182b24',10,0,-14,1,-23)
  line('#958044',6,-4,-16,-4,-23)
  oval('#aa603c',2,-28,4,5);oval('#272d29',1,-31,5,4)
  line(work?'#ffcd48':'#3288c2',2,-3,-30,6,-30)
  line('#ffd488',1,-2,-34,2,-34)
  line('#171b21',2,1,-21,16,work?-13:-17)
  line('#b59955',4,0,-23,3,-17);line('#694734',3,3,-17,10,work?-13:-19)
  c.restore()
 }
 function rotor(x,y,s,t){
  c.save();c.translate(x,y);c.scale(s,s)
  const steel=c.createLinearGradient(0,-27,0,12)
  steel.addColorStop(0,'#ffd891');steel.addColorStop(.24,'#888853');steel.addColorStop(.57,'#45492d');steel.addColorStop(1,'#101722')
  line('#192029',8,20,-7,77,-15);line('#99904e',3,20,-10,77,-17)
  line('#485538',8,73,-15,83,-31)
  line('#2989ed',5,77,-22,80,-27)
  for(let n=0;n<2;n++){
   const a=t*43+n*Math.PI/2
   line('#282329cc',2,78+12*Math.sin(a),-16+12*Math.cos(a),78-12*Math.sin(a),-16-12*Math.cos(a))
  }
  line('#262733',4,0,-13,0,-34)
  oval(steel,0,-18,24,9);oval(steel,-3,-5,37,17)
  oval('#172738',-25,-8,13,10);line('#80ccff',3,-33,-11,-24,-16)
  for(let j=0;j<3;j++)line('#10253a',8,-10+11*j,-13,-10+11*j,-8)
  line('#2176de',4,-13,3,13,3)
  for(let j of [-20,15])line('#232328',3,j,9,j+2,17)
  line('#232328',3,-32,17,28,17);line('#232328',3,-32,17,-37,14)
  oval('#ffeea6',-34,1,3,2)
  oval('#f5eded40',0,-34,79,6)
  for(let n=0;n<2;n++){
   const a=t*29+n*Math.PI/2
   line('#172435ac',2,78*Math.cos(a),-34+6*Math.sin(a),-78*Math.cos(a),-34-6*Math.sin(a))
  }
  oval(Math.sin(t*7)>0?'#ff291b':'#ffb553',82,-32,2,2)
  c.restore()
 }
 let last=-100,elapsed=0
 function loop(now){
  if(!canvas.isConnected)return
  if(document.hidden||panel.open||game.inert){last=now;requestAnimationFrame(loop);return}
  if(!p.reduce)requestAnimationFrame(loop)
  if(now-last<33)return
  elapsed+=Math.min(.1,(now-last)/1000)
  last=now
  const w=game.clientWidth,h=game.clientHeight,mobile=w/h<=.8,d=Math.min(devicePixelRatio,2)
  if(canvas.width!==Math.floor(w*d)||canvas.height!==Math.floor(h*d)){canvas.width=w*d;canvas.height=h*d}
  c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h)
  const t=p.reduce?6:elapsed+.65,s=Math.min(w/440,h/535)
  const q=(t%16),down=Math.min(1,q/4,(16-q)/4),alt=1-down*down*(3-2*down)
  const roof=h*(mobile?.355:.29)
  oval('#10203366',w*.47,roof,42*s*(1-alt),6*s)
  rotor(w*(.46+.76*alt),roof-s*14-alt*h*.19,s*.82,t)
  const walk=(x,y,a,b,k)=>{
   const f=(t/k)%2,u=1-Math.abs(1-f)
   patrol((x+(a-x)*u)*w,(y+(b-y)*u)*h,s*.91,10*t,f<1?1:-1)
  }
  if(mobile){walk(.34,.58,.58,.555,4);walk(.65,.596,.87,.637,4.4)}
  else{walk(.27,.62,.44,.586,5);walk(.67,.572,.82,.657,5)}
  const x=w*(mobile?.52:.55),y=h*(mobile?.705:.798)
  patrol(x-19*s,y+10*s,s*1.16,t*4,1,true)
  if(p.baseIndex){
   for(let j=0;j<68;j++){
    const u=(j*179+t*(7+j%9)+9*Math.sin(t+j))%(w+10)
    const v=(j*439+t*(14+j%27))%h
    oval(p.baseIndex===2?'#ffffffba':'#ffb74bbb',u,v,1.5,p.baseIndex===2?1.5:.85)
   }
  }
  if(!p.reduce&&t%3.4<1.6){
   c.globalCompositeOperation='lighter'
   const g=c.createRadialGradient(x,y,0,x,y,18*s)
   g.addColorStop(0,'#bbffff');g.addColorStop(1,'#1359ef00')
   oval(g,x,y,18*s,18*s)
   for(let j=1;j<=17;j++){
    const a=(t*3+j*.33)%1,dx=Math.sin(j*64)*25*s
    line('#ffbd56',s,x+a*dx,y+s*(39*a*a-22*a),x+(a+.09)*dx,y+s*(39*a*a-22*a+3*a))
   }
   c.globalCompositeOperation='source-over'
  }
 }
 requestAnimationFrame(loop)
}
