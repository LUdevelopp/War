// Combat pass: 28-day seasons, a free track and a premium (gold) track.
// Season points: online win 25, draw 8, online defeat 5, training win 5, training defeat 2.
// Premium is unlocked with gems earned in game — no real money — and every
// premium reward already passed becomes claimable at once.
const PASS_DAYS=28,PASS_PRICE=30
const passTiers=[0,20,40,70,100,140,190,250,320,400]
const passFree=[[1,150],[2,150],[3,2],[1,300],[2,300],[3,3],[1,500],[2,500],[3,5],[1,1000]]
const passPremium=[[3,5],[1,400],[2,400],[3,8],[1,700],[2,700],[3,12],[1,1200],[2,1200],[3,25]]
function passSeason(){
 const start=Date.UTC(2026,11,7),span=PASS_DAYS*86400000
 const id=Math.floor((Date.now()-start)/span)
 if(p.seasonPass?.id!==id)p.seasonPass={id,points:0,free:[],premium:[],owned:false}
 const day=Math.floor((Date.now()-start-id*span)/86400000)+1
 return {id,day,left:start+(id+1)*span-Date.now()}
}
function passPoints(n){passSeason();p.seasonPass.points+=n}
const passClaimable=()=>{
 const s=passSeason(),sp=p.seasonPass
 return passTiers.filter((goal,i)=>sp.points>=goal&&!sp.free.includes(i)).length+
  (sp.owned?passTiers.filter((goal,i)=>sp.points>=goal&&!sp.premium.includes(i)).length:0)
}
function passCard(track,i){
 const sp=p.seasonPass,goal=passTiers[i]
 const [currency,value]=(track?passPremium:passFree)[i]
 const claimed=(track?sp.premium:sp.free).includes(i)
 const ready=sp.points>=goal&&(!track||sp.owned)
 const lock=claimed?'✓':ready?'':'🔒'
 const inner=`<i class="passLock">${lock}</i>${art(currency)}<b>+${value}</b>`
 const cls='passCard '+(track?'gold ':'')+(claimed?'claimed':ready?'ready':'waiting')
 if(ready&&!claimed)return act(inner,(track?'passPremium ':'passFree ')+i,cls)
 return `<div class="${cls}">${inner}</div>`
}
function passView(){
 const {day,left}=passSeason(),sp=p.seasonPass
 const rows=passTiers.map((goal,i)=>`
  <div class="passRow ${sp.points>=goal?'reached':''}">
   ${passCard(0,i)}
   <div class="passGoal"><span>${goal} ★</span></div>
   ${passCard(1,i)}
  </div>`).reverse().join('')
 const next=passTiers.find(goal=>sp.points<goal)
 hub(tr('Passe de combat','Combat pass','Pase de combate'),`
 <div class="passHead">
  <img src="art/pass.webp" alt="">
  <div><strong>${tr('Passe du Commandant','Commander Pass','Pase del Comandante')}</strong>
  <span>${tr('Jour','Day','Día')} ${day} / ${PASS_DAYS} · ${tr('plus que','ends in','termina en')} ${Math.ceil(left/86400000)} ${tr('jours','days','días')}</span>
  <span class="passPoints">★ ${sp.points} ${tr('points','points','puntos')}${next?' · '+tr('prochain palier à','next tier at','siguiente nivel a')+' '+next:''}</span></div>
 </div>
 <div class="passTabs"><span class="on">${tr('RÉCOMPENSES','REWARDS','RECOMPENSAS')}</span><span>${tr('GRATUIT','FREE','GRATIS')} · ${tr('PREMIUM','PREMIUM','PREMIUM')}</span></div>
 <p class="passHow">${tr('Gagne des points en bataille : victoire en ligne +25, défaite en ligne +5, victoire en entraînement +5.','Earn points in battle: online win +25, online defeat +5, training win +5.','Gana puntos en batalla: victoria en línea +25, derrota en línea +5, victoria en entrenamiento +5.')}</p>
 <div class="passTrack">${rows}</div>
 ${sp.owned?`<div class="passBanner owned">★ ${tr('Passe Premium actif — bonne chasse, Commandant !','Premium pass active — good hunting, Commander!','Pase Premium activo. ¡Buena caza, Comandante!')}</div>`
 :`<div class="passBanner"><div>${tr('Débloque l’accès à des','Unlock access to','Desbloquea el acceso a')}<strong>${tr('RÉCOMPENSES EXCLUSIVES','EXCLUSIVE REWARDS','RECOMPENSAS EXCLUSIVAS')}</strong></div>
   ${act(tr('OBTENIR','GET IT','OBTENER')+' · '+PASS_PRICE+' '+art(3),'passBuy','passBuy')}</div>`}`,'passPanel')
}
function passClaim(track,i){
 passSeason()
 const sp=p.seasonPass,list=track?sp.premium:sp.free
 if(sp.points<passTiers[i]||list.includes(i)||(track&&!sp.owned))return
 list.push(i)
 const [currency,value]=(track?passPremium:passFree)[i]
 p[['','gold','cash','gem'][currency]]+=value
 const scroll=panel.querySelector('section').scrollTop
 save();home();passView();panel.querySelector('section').scrollTop=scroll
 tone(660,.32,.08,1320);buzz([40,40,90])
}
function passBuy(){
 passSeason()
 if(p.seasonPass.owned)return
 if(p.gem<PASS_PRICE){say(tr('Pas assez de gemmes — gagne-en en bataille, avec la récompense quotidienne et les missions.','Not enough gems — earn them in battle, from the daily reward and missions.','No hay gemas suficientes: gánalas en batalla, con la recompensa diaria y las misiones.'));return}
 p.gem-=PASS_PRICE;p.seasonPass.owned=true
 save();home();passView()
 tone(520,.5,.1,1180);buzz([60,50,60,50,160])
 say(tr('Passe Premium débloqué !','Premium pass unlocked!','¡Pase Premium desbloqueado!'))
}
