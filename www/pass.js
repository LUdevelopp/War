// The same 28-day UTC boundary is checked independently by the payment service.
const PASS_START=Date.UTC(2026,11,7),PASS_SPAN=28*86400000
const passTiers=[0,10,20,30,40,50,60,70,80,90,100,120,140,165,190,220,250,285,320,360,400]
const oldTiers=[0,20,40,70,100,140,190,250,320,400]
const oldFree=[[1,150],[2,150],[3,2],[1,300],[2,300],[3,3],[1,500],[2,500],[3,5],[1,1000]]
const passNames=()=>[tr('Gratuit','Free','Gratis'),'Silver',tr('Or','Gold','Oro')]
const passTitle=()=>tr('Passe du Commandant','Commander Pass','Pase del Comandante')
const passDay=()=>tr('Jour','Day','Día')
const passPrice=cents=>(cents/100).toLocaleString(p.lang,{style:'currency',currency:'EUR'})
const passGold=()=>tr('Silver + Or','Silver + Gold','Silver + Oro')
const passOffer=level=>level===1?'Silver':passGold()
const passLevel=()=>p.seasonPass.legacy?2:verifiedPass.season===p.seasonPass.id?verifiedPass.level:0
let verifiedPass={season:null,level:0}
function passSeason(){
 const now=Date.now(),id=Math.floor((now-PASS_START)/PASS_SPAN)
 const end=PASS_START+(id+1)*PASS_SPAN
 const sp=p.seasonPass
 if(sp?.id!==id)p.seasonPass={id,points:0,taken:[[],[],[]]}
 else if(!sp.taken){
  // Migrate claims by original point milestone. Old Premium includes both new tracks for this season.
  const migrate=list=>(list||[]).map(i=>oldTiers[i]).filter(Number.isInteger)
  p.seasonPass={id,points:sp.points,legacy:!!sp.owned,taken:[migrate(sp.free),migrate(sp.premium),[]]}
  for(const [track,goal] of [[0,70],[1,40],[1,250]]){
   if(p.seasonPass.taken[track].includes(goal))ownSkin(passLoot(track,goal)[2])
  }
  save()
 }
 return {id,end,day:29-Math.ceil((end-now)/86400000)}
}
function passPoints(n){
 passSeason()
 p.seasonPass.points+=Math.ceil(n*(1+.25*passLevel()))
}
function passLoot(track,goal){
 const i=passTiers.indexOf(goal),prior=oldTiers.indexOf(goal)
 if(i<0)return null
 const sp=p.seasonPass,season=((sp.id%4)+4)%4
 const silver=18+3*season,gold=36+3*season
 if(track===0){
  if(goal===30)return [3,1,null]
  if(prior<0||(!sp.legacy&&![0,70,140,250,400].includes(goal)))return null
  return [...oldFree[prior],goal===70?silver+1:null]
 }
 if(track===1){
  const gifts=[[3,5],[2,200],[1,400],[4,1],[2,400],[3,3],[1,350],[3,8],[2,400],[4,1],[1,700],[3,5],[2,700],[4,2],[3,12],[1,650],[1,1200],[2,800],[2,1200],[4,3],[3,25]]
  return [...gifts[i],goal===40?silver:goal===250?silver+2:null]
 }
 if(track===2){
  const gifts=[[3,10],[4,2],[1,650],[3,5],[2,800],[1,600],[4,2],[3,15],[1,850],[2,800],[3,15],[4,3],[1,1300],[2,850],[3,20],[4,4],[2,1600],[1,1400],[3,25],[4,5],[3,50]]
  return [...gifts[i],goal===0?gold+1:goal===100?gold+2:goal===400?gold:null]
 }
 return null
}
function readyLoot(){
 passSeason()
 const sp=p.seasonPass,out=[]
 for(let track=0;track<=passLevel();track++){
  for(const goal of passTiers){
   if(goal<=sp.points&&!sp.taken[track].includes(goal)&&passLoot(track,goal))out.push([track,goal])
  }
 }
 return out
}
const passClaimable=()=>readyLoot().length
function passClaim(id){
 const list=readyLoot().filter(([track,goal])=>id==='all'||id===track+'-'+goal)
 const sp=p.seasonPass
 if(!panel.matches('.passPanel[open]')||+panel.dataset.season!==sp.id)return passView()
 if(!list.length)return
 const scroll=panel.querySelector('.passScroll').scrollTop
 const sums=[0,0,0,0,0],items=[]
 for(const [track,goal] of list){
  const [currency,n,skin]=passLoot(track,goal)
  sp.taken[track].push(goal)
  p[['','gold','cash','gem','merit'][currency]]+=n
  sums[currency]+=n
  if(skin!=null){ownSkin(skin);items.push(skinName(skin))}
 }
 save();home();drawPass(scroll)
 const names=['',t('Or'),t('Billets'),t('Gemmes'),'★']
 say(sums.map((n,i)=>n?'+'+fmt(n)+' '+names[i]:'').filter(Boolean).concat(items).join(' · '))
 tone(660,.32,.08,1320);buzz([40,40,90])
}
const passLock='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="3" d="M6 10V7a6 6 0 1 1 12 0v3"/><path fill="currentColor" d="M2 9H22V23H2z"/><path stroke="#102033" stroke-width="3" d="M12 13v6"/></svg>'
function prizeIcon(c,n){
 if(c===4)return '<i class="meritReward">★</i>'
 return packArt(c,n>=(c===3?15:800)?2:n>=(c===3?5:400)?1:0)
}
function passCard(track,goal){
 const loot=passLoot(track,goal)
 if(!loot)return '<div class="blankLoot"></div>'
 const [c,n,skin]=loot,sp=p.seasonPass
 const done=sp.taken[track].includes(goal),locked=track>passLevel()
 const ready=!locked&&!done&&goal<=sp.points
 const unit=['',t('Or'),t('Billets'),t('Gemmes'),'★'][c]
 const status=done?'✓':ready?'':passLock
 const action=ready?'takePass '+track+'-'+goal:locked?'offer '+track:'previewPass '+track+'-'+goal
 const label=passNames()[track]+' · '+goal+' ★ · '+n+' '+unit+(skin==null?'':' · '+skinName(skin))
 return '<button data-do="'+action+'" aria-label="'+label+'" class="prize lane'+track+(ready?' available':done?' taken':'')+'">'+
 '<i class="lootState">'+status+'</i>'+(skin==null?prizeIcon(c,n):preview(skin))+
 '<span>'+(skin!=null?art(c):'')+'+'+fmt(n)+'</span></button>'
}
function passView(){
 passSeason()
 drawPass()
 refreshPass()
}
function drawPass(scroll){
 const {id,day}=passSeason(),sp=p.seasonPass,level=passLevel(),count=passClaimable()
 const next=passTiers.find(n=>n>sp.points)
 const rows=passTiers.map((goal,i)=>{
  const prior=passTiers[i-1]
  const progress=i===0?100:Math.max(0,Math.min(100,(sp.points-prior)/(goal-prior)*100))
  return '<div class="passLine '+(goal<=sp.points?'earned':'')+'" data-goal="'+goal+'">'+passCard(0,goal)+
   '<div class="passRail" style="--pct:'+progress+'%"><b>'+goal+'</b></div>'+passCard(1,goal)+passCard(2,goal)+'</div>'
 }).reverse().join('')
 const today=passDay()+' '+day+' / 28'
 const choices=level===2?act(locker(),'shop 7','passChoice goldChoice'):
  (level===0?act('Silver <b>'+passPrice(499)+'</b>','offer 1','passChoice silverChoice'):'')+
  act((level===0?passGold():tr('Passer à Or','Upgrade to Gold','Mejorar a Oro'))+' <b>'+passPrice(level?500:999)+'</b>','offer 2','passChoice goldChoice')
 const claim=count?act(tr('Tout récupérer','Claim all','Recoger todo')+' ('+count+')','takePass all','sweepPass'):''
 const names=passNames()
 hub(passTitle()+' <small>'+today+'</small>',`
  <div class="seasonBanner"><img src="art/pass.webp" alt=""><div><strong>★ ${fmt(sp.points)} ${tr('points','points','puntos')}</strong>
  <div class="seasonGauge"><i style="width:${Math.min(sp.points/4,100)}%"></i></div>
  <small>${next?tr('Prochain palier','Next tier','Próximo nivel')+' · '+next+' ★':tr('Dernier palier atteint','Final tier reached','Último nivel alcanzado')}</small></div>
  <button class="passInfo" data-do="passInfo" aria-label="${t('Règles')}">i</button></div>
  <div class="passNav"><button aria-pressed="true" data-do="pass">${tr('Récompenses','Rewards','Recompensas')}</button><button data-do="refresh 0">${t('Classement')} ›</button></div>
  <div class="passLabels"><span>${names[0]}</span><b>★</b><span>${level>=1?'✓ ':''}Silver</span><span>${level===2?'✓ ':''}${names[2]}</span></div>
  <div class="passScroll">${rows}</div>
  <div class="passActions">${claim}<div class="passChoices">${choices}</div></div>`,'passPanel')
 panel.dataset.season=id
 const box=panel.querySelector('.passScroll')
 const anchor=box.querySelector('[data-goal="'+([...passTiers].reverse().find(n=>sp.points>=n)??0)+'"]')
 box.scrollTop=scroll??(anchor.offsetTop+anchor.offsetHeight-box.clientHeight+6)
}
function passInfo(){
 const {end}=passSeason()
 show(passTitle(),'<p>'+tr('Les récompenses se débloquent de bas en haut. Touche une prime verte pour la récupérer.','Progress from bottom to top. Tap a green reward to claim it.','Avanza de abajo arriba. Toca un premio verde para recogerlo.')+'</p>'+
 '<p>'+tr('Victoire en duel +25 ★ · Front +10 ★ · Entraînement +5 ★','Duel win +25 ★ · Front +10 ★ · Training +5 ★','Victoria en duelo +25 ★ · Frente +10 ★ · Entrenamiento +5 ★')+'</p>'+
 '<p>'+tr('Le classement affiche les victoires mondiales en duel.','Leaderboard tracks worldwide duel wins.','La clasificación muestra victorias mundiales en duelo.')+'</p>'+
 '<p>'+tr('Fin de saison','Season ends','Fin de temporada')+' · '+new Date(end).toLocaleDateString(p.lang,{timeZone:'UTC'})+' · 00:00 UTC</p>'+
 act(locker(),'shop 7')+act(t('Retour'),'pass','action dark'),'pass')
}
function passPreview(id){
 const [track,goal]=id.split('-').map(Number)
 passSeason()
 const [c,n,skin]=passLoot(track,goal)
 show(passNames()[track]+' · '+goal+' ★','<div class="passDetail">'+(skin!=null?preview(skin)+skinName(skin):prizeIcon(c,n))+
 '<p>'+(c===4?'★':art(c))+' +'+fmt(n)+'</p></div>'+act(t('Retour'),'pass'),'pass')
}

// A redirect never grants access. Only the server can confirm a live payment for this season.
const passWeb=()=>location.origin==='https://ludevelopp.github.io'&&location.pathname.startsWith('/War/www/')&&!window.Capacitor
let passStore='off',passBusy=false,passChecking=false
const passCost=level=>level===1?499:passLevel()===1?500:999
function passOfferView(level){
 const {id,end}=passSeason()
 if(![1,2].includes(level)||level<=passLevel())return passView()
 const cost=passCost(level),price=passPrice(cost)
 const silver=level===1
 const prizes=silver?[[1,40],[1,250]]:[[2,0],[2,100],[2,400]]
 const bonus=silver?25:50
 const unavailable=tr('Paiements en euros indisponibles pour le moment.','Euro payments are currently unavailable.','Pagos en euros no disponibles por ahora.')
 const status=passStore==='closing'?tr('Ventes closes pour cette saison.','Sales have closed for this season.','Ventas cerradas para esta temporada.'):passStore==='checking'?t('Connexion…'):passStore==='pending'?tr('Paiement en attente de confirmation.','Awaiting payment confirmation.','Esperando confirmación del pago.'):unavailable
 const button=passStore==='ready'?act(tr('Payer','Pay','Pagar')+' · '+price,'passPay '+level):
  '<small class="passNotice">'+status+'</small>'+(passWeb()&&passStore!=='closing'?act(t('Réessayer'),'passRetry','link'):'')+
  (passStore==='pending'?act(tr('Annuler le paiement en attente','Cancel pending checkout','Cancelar el pago pendiente'),'cancelPass','link'):'')
 const title=passLevel()===1?tr('Passer à Or','Upgrade to Gold','Mejorar a Oro'):passOffer(level)
 const sub=silver?tr('21 récompenses Silver','21 Silver rewards','21 premios Silver'):tr('Les 21 primes Silver et 21 primes Or','All 21 Silver and 21 Gold rewards','21 premios Silver y 21 premios Oro')
 show(title,`<div class="passSales ${silver?'steel':'gilt'}"><strong>${price}</strong><p>${sub} · +${bonus} % ${tr('de points de passe','pass points','de puntos del pase')}</p>
 <div class="prizeShow">${prizes.map(([track,g])=>{const skin=passLoot(track,g)[2];return '<div>'+preview(skin)+skinName(skin)+'<small>'+g+' ★</small></div>'}).join('')}</div>
 <p>${tr('Les paliers déjà atteints sont inclus. Achat unique sur cet appareil, sans renouvellement.','Already reached tiers included. One-time purchase on this device. No renewal.','Incluye los niveles alcanzados. Pago único en este dispositivo, sin renovación.')}</p>
 <small>${tr('Fin de saison','Season ends','Fin de temporada')} · ${new Date(end).toLocaleDateString(p.lang,{timeZone:'UTC'})} · 00:00 UTC</small>
 ${button}</div>${act(t('Retour'),'pass','link')}`,'pass')
 panel.className='passOffer'
 panel.dataset.offer=level;panel.dataset.season=id;panel.dataset.cost=cost
}
async function requestPass(action,level){
 const url=new URL('/functions/v1/shadow-pass',endpoint)
 const result=await fetch(url,{method:'POST',credentials:'omit',cache:'no-store',headers:{apikey:publishable,'Content-Type':'application/json'},
 body:JSON.stringify({secret:deviceKey(),action,season:passSeason().id,level,cents:level&&passCost(level)}),signal:AbortSignal.timeout(12000)})
 const data=await result.json()
 if(!result.ok||!data.available||data.live!==true||data.season!==passSeason().id||![0,1,2].includes(data.level))throw Error('Pass unavailable')
 return data
}
async function refreshPass(force=false,cancel=false){
 const {id}=passSeason()
 if(!passWeb()||passChecking||p.seasonPass.legacy||passBusy)return
 if(!force&&passStore==='ready'&&verifiedPass.season===id&&Date.now()-verifiedPass.checked<60000)return
 passChecking=true
 passStore='checking'
 try{
  const data=await requestPass(cancel?'cancel':'status')
  verifiedPass={season:data.season,level:data.level,checked:Date.now()}
  passStore=data.pending?'pending':data.closing?'closing':'ready'
  if(data.level)localStorage.setItem('shadow-pass-season',String(id))
  if(!battle)home()
 }catch{passStore='off'}
 finally{passChecking=false}
 if(panel.matches('.passPanel[open]'))drawPass(panel.querySelector('.passScroll').scrollTop)
 if(panel.matches('.passOffer[open]'))passOfferView(+panel.dataset.offer)
}
async function payPass(level){
 if(!passWeb()||passStore!=='ready'||passBusy||!panel.matches('.passOffer[open]')||+panel.dataset.offer!==level)return
 if(+panel.dataset.season!==passSeason().id||passLevel()>=level||passCost(level)!==+panel.dataset.cost)return passView()
 const button=panel.querySelector('[data-do="passPay '+level+'"]')
 if(!button)return
 button.disabled=true;passBusy=true
 try{
  const data=await requestPass('checkout',level)
  const url=new URL(data.url)
  if(url.origin!=='https://checkout.stripe.com'||data.cents!==passCost(level))throw Error('Checkout unavailable')
  if(panel.open&&button.isConnected){passStore='pending';location.assign(url.href)}
 }catch{passStore='off';if(button.isConnected)passOfferView(level)}
 finally{button.disabled=false;passBusy=false}
}
window.addEventListener('pageshow',()=>{
 if(!passWeb())return
 if(['#pass-paid','#pass-cancel'].includes(location.hash)){
  const paid=location.hash==='#pass-paid'
  history.replaceState(null,'',location.pathname)
  const resume=()=>{if(!battle)drawPass()}
  if(game.inert)document.addEventListener('introEnd',resume,{once:true})
  else resume()
  refreshPass(true,!paid)
  if(paid)for(const ms of [2200,6000,15000])setTimeout(()=>refreshPass(true),ms)
 }else if(passStore==='pending'||localStorage.getItem('shadow-pass-season')===String(passSeason().id))refreshPass(true)
})
