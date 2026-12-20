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
function passPoints(n){passSeason();p.seasonPass.points+=p.seasonPass.owned?Math.ceil(n*1.25):n}
function passSkin(track,i){
 const k=((p.seasonPass.id%4)+4)%4
 if(!track&&i===3)return 18+3*k+1
 if(track&&i===2)return 18+3*k
 if(track&&i===7)return 18+3*k+2
 return -1
}
function grantPassSkins(){
 const sp=p.seasonPass
 const count=p.skins.length
 for(const track of [0,1]){
  if(track&&!sp.owned)continue
  for(const i of track?sp.premium:sp.free){
   const id=passSkin(track,i)
   if(id>=0)ownSkin(id)
  }
 }
 return p.skins.length!==count
}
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
 const skin=passSkin(track,i)
 const inner=`<i class="passLock">${lock}</i><div>${art(currency)}<b>+${value}</b></div>${skin<0?'':preview(skin)+'<small>'+skinName(skin)+'</small>'}`
 const cls='passCard '+(track?'gold ':'')+(claimed?'claimed':ready?'ready':'waiting')
 if(ready&&!claimed)return act(inner,(track?'passPremium ':'passFree ')+i,cls)
 return `<div class="${cls}">${inner}</div>`
}
function passView(){
 const {day,left}=passSeason(),sp=p.seasonPass
 if(grantPassSkins())save()
 const rows=passTiers.map((goal,i)=>`
  <div class="passRow ${sp.points>=goal?'reached':''}">
   ${passCard(0,i)}
   <div class="passGoal"><span>${goal} ★</span></div>
   ${passCard(1,i)}
  </div>`).join('')
 const next=passTiers.find(goal=>sp.points<goal)
 hub(tr('Passe de combat','Combat pass','Pase de combate'),`
 <div class="passHead">
  <img src="art/pass.webp" alt="">
  <div><strong>${tr('Passe du Commandant','Commander Pass','Pase del Comandante')}</strong>
  <span>${tr('Jour','Day','Día')} ${day} / ${PASS_DAYS} · ${tr('plus que','ends in','termina en')} ${Math.ceil(left/86400000)} ${tr('jours','days','días')}</span>
  <span class="passPoints">★ ${sp.points} ${tr('points','points','puntos')}${next?' · '+tr('prochain palier à','next tier at','siguiente nivel a')+' '+next:''}</span></div>
 </div>
 <div class="passTabs"><span class="on">${tr('GRATUIT','FREE','GRATIS')}</span><span>PREMIUM</span></div>
 <p class="passHow">${tr('Victoire en duel +25 ★ · Front +10 ★ · Entraînement +5 ★. Premium ajoute 25 % de points et deux skins.','Duel win +25 ★ · Front +10 ★ · Training +5 ★. Premium adds 25% points and two skins.','Victoria en duelo +25 ★ · Frente +10 ★ · Entrenamiento +5 ★. Premium añade un 25 % de puntos y dos aspectos.')}</p>

 ${sp.owned?`<div class="passBanner owned">★ ${tr('Passe Premium actif — bonne chasse, Commandant !','Premium pass active — good hunting, Commander!','Pase Premium activo. ¡Buena caza, Comandante!')}</div>`
 :`<div class="passBanner"><div>${tr('Débloque l’accès à des','Unlock access to','Desbloquea el acceso a')}<strong>${tr('RÉCOMPENSES EXCLUSIVES','EXCLUSIVE REWARDS','RECOMPENSAS EXCLUSIVAS')}</strong></div>
   ${act(tr('OBTENIR','GET IT','OBTENER')+' · '+PASS_PRICE+' '+art(3),'passBuy','passBuy')}</div>`}
 <div class="passTrack">${rows}</div>${act(locker(),'shop 7','link')}`,'passPanel')
 panel.dataset.season=sp.id
}
function passClaim(track,i){
 passSeason()
 const sp=p.seasonPass,list=track?sp.premium:sp.free
 if(+panel.dataset.season!==sp.id)return passView()
 if(!Number.isInteger(i)||i<0||i>=passTiers.length||sp.points<passTiers[i]||list.includes(i)||(track&&!sp.owned))return
 list.push(i);grantPassSkins()
 const [currency,value]=(track?passPremium:passFree)[i]
 p[['','gold','cash','gem'][currency]]+=value
 const scroll=panel.querySelector('section').scrollTop
 save();home();passView();panel.querySelector('section').scrollTop=scroll
 tone(660,.32,.08,1320);buzz([40,40,90])
}
function passBuy(confirm=false){
 passSeason()
 if(p.seasonPass.owned||+panel.dataset.season!==p.seasonPass.id)return passView()
 if(!confirm){
  show('Premium',wallet()+'<p>'+tr('Pour la saison en cours uniquement. Récupère aussi les primes des paliers déjà atteints. Aucun renouvellement automatique.','Current season only. Claim rewards from earlier tiers too. No automatic renewal.','Solo esta temporada. Recoge también premios de niveles anteriores. Sin renovación automática.')+'</p>'+
   '<p>'+Math.ceil(passSeason().left/86400000)+' '+tr('jours restants','days left','días restantes')+'</p>'+
   (p.gem>=PASS_PRICE?act(tr('Confirmer','Confirm','Confirmar')+' · '+PASS_PRICE+' '+art(3),'premium'):act(t('Gemmes insuffisantes')+' · '+t('Boutique'),'shop 3'))+act(t('Retour'),'pass','link'),'pass')
  return
 }
 if(p.gem<PASS_PRICE){say(tr('Pas assez de gemmes — gagne-en en bataille, avec la récompense quotidienne et les missions.','Not enough gems — earn them in battle, from the daily reward and missions.','No hay gemas suficientes: gánalas en batalla, con la recompensa diaria y las misiones.'));return}
 p.gem-=PASS_PRICE;p.seasonPass.owned=true
 save();home();passView()
 tone(520,.5,.1,1180);buzz([60,50,60,50,160])
 say(tr('Passe Premium débloqué !','Premium pass unlocked!','¡Pase Premium desbloqueado!'))
}
