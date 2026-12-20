// Frontal silhouettes, mirrored wings and independently animated rotor blades.
const aircraftNames=()=>[tr('Drone','Drone','Dron'),tr('Hélico','Helicopter','Helicóptero'),tr('Vaisseau','Starship','Nave')]
let hullId=0
function aircraft(type){
 if(!type)return '<i class="uav craft"></i>'
 const id='hull'+(++hullId)
 const wing=type===1?`
 <path fill="url(#metal)" d="M-20 2L-135 21L-134 29L-20 23Z"/>
 <path fill="#cb3632" d="M-133 20L-114 17L-114 29H-134Z"/>
 <path d="M-106 28V42M-61 25V35M-20 51L-31 70" stroke-width="6"/>
 <path fill="url(#metal)" d="M-21 -10L-46 -25L-52 -14L-49 14L-25 30Z"/>
 <path fill="#111e2a" d="M-30 -9L-43 -17L-45 -8L-38 7H-26Z"/>
 <rect x="-38" y="61" width="13" height="22" rx="5" fill="#222b37"/>
 ${[-106,-65].map(x=>`<g transform="translate(${x} 39)"><circle r="16" fill="url(#metal)"/><circle r="13" fill="#152031"/>${[0,60,120,180,240,300].map(a=>'<circle transform="rotate('+a+')" cy="8" r="3" fill="#718394"/>').join('')}<circle r="3" fill="#ffb332"/></g>`).join('')}
 <circle class="navLight" cx="-132" cy="24" r="3" fill="white" stroke="none"/>`:`
 <path fill="url(#metal)" d="M-21 5L-86 -64L-100 -59L-95 -16L-170 -27L-187 12L-137 35L-68 44L-34 61L0 43Z"/>
 <path fill="#212f43" d="M-95 -14L-159 -17L-174 8L-112 28L-58 20Z"/>
 <path fill="#bf3036" d="M-96 -12L-156 -17L-171 8L-138 12L-122 -2Z"/>
 <path fill="url(#metal)" d="M-67 -26L-107 -18L-117 21L-95 42L-57 43L-35 22L-42 -12Z"/>
 <circle cx="-77" cy="9" r="27" fill="#101825"/><circle cx="-77" cy="9" r="20" fill="url(#jet)" stroke="#ff5140" stroke-width="3"/>
 <path d="M-173 3L-152 3M-139 24L-129 26" stroke="#fef0a3" stroke-width="4" class="navLight"/>
 <path d="M-43 -19L-29 -45L0 -56V67L-33 47Z" fill="url(#metal)"/>`
 const rotor=type===1?`<path d="M0 -47V-20" stroke-width="9"/><ellipse cy="-44" rx="189" ry="12" fill="#ddefff" opacity=".22" stroke="none"/>
 <g class="rotor" fill="#202c39"><path d="M-191 -50L191 -44V-38L-191 -43Z"/><path d="M-189 -47H-163M163 -43H189" stroke="#ffb338" stroke-width="5"/></g>
 <ellipse cy="-44" rx="12" ry="6" fill="url(#metal)"/>`:''
 return ('<svg class="craft" viewBox="-200 -90 400 180" aria-hidden="true" stroke="#091423" stroke-width="2" stroke-linejoin="round">'+`
 <defs><linearGradient id="metal" x2=".2" y2="1"><stop stop-color="#b2c2d1"/><stop offset=".23" stop-color="#596679"/><stop offset=".5" stop-color="#303e55"/><stop offset=".8" stop-color="#101b28"/><stop offset="1" stop-color="#465465"/></linearGradient>
 <linearGradient id="glass" x2=".3" y2="1"><stop stop-color="#ffbf72"/><stop offset=".26" stop-color="#c53924"/><stop offset=".64" stop-color="#541e2d"/><stop offset="1" stop-color="#131a27"/></linearGradient>
 <radialGradient id="jet"><stop stop-color="#fff"/><stop offset=".45" stop-color="#ffda54"/><stop offset="1" stop-color="#d21b12"/></radialGradient></defs>
 ${rotor}${wing}<g transform="scale(-1 1)">${wing}</g>
 <path fill="url(#metal)" d="M-17 -28H17L32 -8L27 35L10 53H-10L-27 35L-32 -8Z"/>
 <path fill="url(#glass)" d="M-13 -21H13L25 -6L21 12L0 19L-21 12L-25 -6Z"/>
 <path d="M0 -22V18M-23 27L0 36L23 27" stroke-width="4" fill="none"/>
 <path d="M-17 -15L-20 -7L-17 1M9 -17L17 -8" stroke="#fff" stroke-opacity=".64" fill="none"/>
 <circle cy="43" r="9" fill="#101821"/><circle cy="43" r="5" fill="url(#jet)"/></svg>`).replace(/(id="|#)(metal|glass|jet)/g,'$1'+id+'$2')
}
function tracers(from,to,text,blocked=false){
 if(!from||!to)return
 const xy=el=>{const r=el.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height*.62]}
 const [x,y]=xy(from),[tx,ty]=xy(to)
 function fx(cls,px,py,frames,ms,delay=0,content=''){
  const e=document.createElement('i')
  e.className='airFx '+cls;e.style.left=px+'px';e.style.top=py+'px'
  e.textContent=content;game.append(e)
  e.animate(frames,{duration:ms,delay,fill:'both'}).onfinish=()=>e.remove()
 }
 const color=blocked?' repel':''
 if(!p.reduce){
  const angle=Math.atan2(ty-y,tx-x)
  if(from!==to)for(let i=0;i<3;i++)fx('tracer',x,y,[{transform:'rotate('+angle+'rad)'},{transform:'translate('+(tx-x)+'px,'+(ty-y)+'px) rotate('+angle+'rad)'}],180,i*48)
  fx('impact'+color,tx,ty,[{transform:'scale(.1)'},{transform:'scale(1.3)',opacity:.95,offset:.34},{transform:'scale(1.7)',opacity:0}],370,165)
  for(let i=0;i<8;i++)fx('spark'+color,tx,ty,[{transform:'translate(0,0)'},{transform:'translate('+Math.sin(i*.785)*46+'px,'+Math.cos(i*.785)*40+'px)',opacity:0}],390,180)
 }
 if(text)fx('airText'+color,tx,ty,p.reduce?[{opacity:1},{opacity:1}]:[{transform:'translateY(0)'},{transform:'translateY(-32px)',offset:.7},{transform:'translateY(-36px)',opacity:0}],810,p.reduce?0:145,text)
}
