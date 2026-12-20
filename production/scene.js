// Offline film set. Metres, +Z towards the gate.
const T=THREE,S=new T.Scene(),camera=new T.PerspectiveCamera(51,16/9,.06,110)
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
renderer.setSize(960,540)
S.fog=new T.FogExp2(0x935e55,.034)
const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(.5,14,9),wheel=new T.CylinderGeometry(.5,.5,1,16),mats={}
function add(parent,obj,x,y,z){parent.add(obj);obj.position.set(x,y,z);return obj}
function group(p,x,y,z){return add(p,new T.Group(),x,y,z)}
function mesh(p,col,x,y,z,a,b,c,shape=cube){
 let mat=typeof col==='object'?col:mats[col]??=new T.MeshStandardMaterial({color:col,metalness:.28,roughness:.48})
 const o=add(p,new T.Mesh(shape,mat),x,y,z);o.scale.set(a,b,c);return o
}
const light=color=>new T.MeshBasicMaterial({color}),hot=light(0xffcc79),red=light(0xff2912),dark=0x10121b,metal=0x494958,paint=0xb62220
S.add(new T.HemisphereLight(0xffddda,0x899fca,1.9))
add(S,new T.DirectionalLight(0xffad5b,4),-6,5,-4)
add(S,new T.DirectionalLight(0xaccaff,1.7),3,3,4)
function texture(url){const t=new T.TextureLoader().load(url);t.colorSpace=T.SRGBColorSpace;return t}
const sky=texture('city.webp')
S.background=sky
const asphalt=texture('city.webp')
asphalt.wrapS=asphalt.wrapT=T.RepeatWrapping;asphalt.offset.y=0;asphalt.repeat.set(2,.33)
const pavement=new T.MeshStandardMaterial({map:asphalt,roughness:.58})
for(let i=-6;i<6;i++)mesh(S,pavement,0,-.06,i*9,32,.1,9)
const canvas=document.createElement('canvas');canvas.width=canvas.height=128
const ctx=canvas.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64)
g.addColorStop(0,'#fff');g.addColorStop(.24,'#ffffffaa');g.addColorStop(1,'#ffffff00')
ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
const fade=new T.CanvasTexture(canvas),shadow=new T.MeshBasicMaterial({map:fade,transparent:true,color:0x040411,depthWrite:false})
function shade(p,w,d){let o=mesh(p,shadow,0,.001,0,w,d,1,new T.PlaneGeometry());o.rotation.x=-Math.PI/2}
function flare(p,x,y,z,size){
 const o=add(p,new T.Sprite(new T.SpriteMaterial({map:fade,blending:T.AdditiveBlending,color:0xff7c2d,depthWrite:false})),x,y,z)
 o.scale.setScalar(size);return o
}
for(let side of [-1,1])for(let i=-5;i<=5;i++){
 let h=6+Math.abs(i*13)%5,z=i*8,x=side*10
 mesh(S,[0xad7451,0x90676b,0x9e9186][Math.abs(i)%3],x,h/2,z,5,h,7.9)
 mesh(S,0x32304a,x,h,z,6,.45,8)
 mesh(S,0x52434b,x,.5,z,5.4,1,8)
 for(let j=0;j<3;j++)for(let k=0;k<2;k++){
  let y=2+k*2.9,q=z-2.6+j*2.6
  mesh(S,dark,side*7.45,y,q,.2,2,1.45)
  mesh(S,(j+k+i)%3?0x2d3144:hot,side*7.34,y,q,.08,1.7,1.18)
  mesh(S,dark,side*7.27,y,q,.08,1.85,.09)
  mesh(S,0xc99c7e,side*7.24,y-1,q,.56,.14,1.7)
 }
 mesh(S,dark,side*6,2,z,.1,4,.1)
 mesh(S,hot,side*6,4,z,.34,.5,.34);flare(S,side*6,4,z,2)
 mesh(S,paint,side*6.9,h-2,z,.1,3,1.2)
}
const tracks=[],guns=[]
function tank(x,z){
 let p=group(S,x,0,z);shade(p,7,10)
 for(let a of [-1,1]){
  mesh(p,dark,a*1.35,.56,0,.82,1.04,5.5)
  for(let i=0;i<7;i++){
   let w=group(p,a*1.79,.54,2.24-.75*i)
   mesh(w,metal,0,0,0,.76,.14,.76,wheel).rotation.z=1.57
   mesh(w,dark,a*.1,0,0,.09,.43,.43,ball)
   mesh(w,0x999495,a*.15,0,0,.05,.11,.4)
   tracks.push(w)
   mesh(p,i===4?paint:metal,a*1.66,1.12,2.39-.79*i,.46,.58,.74)
  }
  mesh(p,hot,a*1.36,1.22,2.86,.42,.18,.1);flare(p,a*1.36,1.22,2.97,1.6)
  mesh(p,paint,a*.46,1.23,2.87,.98,.18,.08).rotation.z=a*.41
 }
 mesh(p,0x373944,0,1.05,0,3.54,.9,5.65)
 const gun=group(p,0,1.52,0);guns.push(gun)
 mesh(gun,metal,0,.47,0,2.95,.94,3.25)
 mesh(gun,0x272b35,0,.98,-.25,2.4,.18,2.13)
 mesh(gun,dark,0,.53,1.55,1,.75,.9)
 mesh(gun,metal,0,.55,3.58,.36,3.75,.36,wheel).rotation.x=1.57
 mesh(gun,dark,0,.55,5.32,.46,.69,.46,wheel).rotation.x=1.57
 mesh(gun,red,.91,.65,1.65,.53,.12,.08)
 mesh(gun,dark,-1,1.84,-1,.036,2.1,.036)
 mesh(gun,paint,-.6,2.46,-1,.84,.49,.05)
 return p
}
const convoy=[tank(0,0),tank(-3,-10),tank(3,-15)]
const troops=[]
for(let i=0;i<13;i++){
 const p=group(S,0,0,0),body=group(p,0,1,0),legs=[]
 shade(p,1.7,2)
 mesh(body,metal,0,.27,0,.56,.65,.36)
 mesh(body,dark,0,.26,-.25,.48,.56,.26)
 mesh(body,paint,0,.4,.19,.39,.09,.03)
 mesh(body,dark,0,.73,.081,.36,.44,.37,ball)
 mesh(body,metal,0,.836,.06,.45,.34,.46,ball)
 mesh(body,red,0,.75,.26,.29,.052,.045)
 for(let a of [-1,1]){
  let leg=group(p,.127*a,.91,0),knee=group(leg,0,-.43,0)
  mesh(leg,metal,0,-.215,0,.207,.52,.24)
  mesh(knee,dark,0,-.19,0,.18,.43,.2)
  mesh(knee,metal,0,-.04,.1,.2,.2,.09)
  mesh(knee,dark,0,-.41,.054,.21,.159,.35)
  legs.push([leg,knee,a])
  mesh(body,paint,.316*a,.48,.03,.22,.26,.28,ball)
  mesh(body,dark,.31*a,.33,.13,.16,.37,.18).rotation.x=-.63
  mesh(body,metal,.22*a,.21,.31,.16,.17,.42).rotation.y=-a*.46
 }
 mesh(body,dark,0,.26,.52,.125,.153,.8).rotation.y=-.3
 troops.push({p,legs,body})
}
const boom=add(S,new T.PointLight(0xff731c,0,15),-4,2,8),flash=flare(S,-4,2,8,1)
const sparks=[]
for(let j=0;j<185;j++)sparks.push(mesh(S,hot,0,0,0,.023,.066,.023))
window.frame=t=>{
 const z=t*2.45
 convoy.forEach((v,i)=>v.position.z=z-i*10)
 tracks.forEach(w=>w.rotation.x=t*6)
 guns.forEach(u=>u.rotation.y=-.2+.22*Math.sin(t*.9))
 troops.forEach(({p,legs,body},i)=>{
  let f=t*10+i*2.1
  p.position.set((t<2.6?-1:(i%2?1:-1))*(2.65+i%3*.91),0,z+4-Math.floor(i/2)*2.1+.26*t)
  body.position.y=.95+.045*Math.cos(2*f);body.rotation.x=.21;body.rotation.y=.14*Math.cos(f)
  for(let [leg,knee,a] of legs){leg.rotation.x=-.28+.67*a*Math.sin(f);knee.rotation.x=.4+.88*Math.max(0,a*Math.cos(f))}
 })
 const age=t-4.1
 boom.position.z=flash.position.z=z+3
 boom.intensity=age<0?0:450*Math.exp(-age*3)
 flash.scale.setScalar(age<0?.001:13*Math.exp(-age*2))
 sparks.forEach((s,i)=>s.position.set(6*Math.sin(i*42+t*.37),((i*3.23+t*1.36)%9),z+14-i%22))
 if(t<2.6){camera.position.set(4.6-.41*t,.38+t*.32,z+5.9-t*1.8);camera.lookAt(0,1.15,z+.9)}
 else if(t<5.3){camera.position.set(-3.3+(t-2.6)*.58,1.18,z+7.6);camera.lookAt(-2.2,1.28,z+2)}
 else{let u=t-5.3;camera.position.set(1.45-u*.47,1.72+u*1.8,z+10+u*1.7);camera.lookAt(0,1.52,z+1)}
 camera.rotation.z=.022*Math.sin(t*2)
 renderer.render(S,camera)
 return renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1]
}
