// Device profiles. Only opt-in multiplayer actions contact the shared world.
const endpoint='https://warxwrnjcmiderktmtkm.supabase.co/rest/v1/rpc/front_v2'
const publishable='sb_publishable_mUko8I9_5hcLj8aw1wtpOg_EiGMrQ1B'
const alliances=['AZUR','SOLAR','ONYX']
const regions=['Amérique du Nord','Amérique du Sud','Europe','Afrique du Nord','Afrique australe','Asie centrale','Asie de l’Est','Océanie','Groenland']
const pins=[[16,32],[25,69],[48,30],[46,49],[51,72],[69,23],[83,41],[86,80],[33,12]]
let world=null,room=null,viewId=0
function deviceKey(){
 const key='front-v2-device'
 let token=localStorage.getItem(key)
 if(!token){
  token=Array.from(crypto.getRandomValues(new Uint8Array(32)),n=>n.toString(16).padStart(2,'0')).join('')
  localStorage.setItem(key,token)
 }
 return token
}
async function rpc(op,args={},route='front_v2'){
 const controller=new AbortController()
 const timer=setTimeout(()=>controller.abort(),7500)
 try{
  const response=await fetch(endpoint.replace('front_v2',route),{method:'POST',headers:{apikey:publishable,'Content-Type':'application/json'},
   body:JSON.stringify({secret:deviceKey(),op,args}),signal:controller.signal,credentials:'omit',cache:'no-store'})
  if(!response.ok)throw Error('server')
  return await response.json()
 }finally{clearTimeout(timer)}
}
function banner(f){
 return f===null?t('Neutre'):`<span class="flag team${f}">★ ${alliances[f]}</span>`
}
function clean(s){return String(s).replace(/[&<>"']/g,'').slice(0,12)}
function enlist(clan=false){
 show(t('Multijoueur'),`<label>${t('Pseudo public')} <input id="alias" maxlength="12" autocomplete="off" placeholder="${t('Indicatif')}"></label>
 <fieldset class="factions"><legend>${t('Choisis ton alliance')}</legend>
 ${alliances.map((a,i)=>`<button data-do="faction ${i}" aria-pressed="${i===0}">${banner(i)}</button>`).join('')}</fieldset>
 <p>${t('Ton pseudo, ton alliance et tes victoires seront visibles. Ce profil invité est lié à cet appareil.')}</p>
 ${act(clan?clanLabel():t('Entrer en guerre'),clan?'clanEnlist':'enlist')}`)
 panel.querySelector('#alias').value=p.name
}
function mapView(){
 const counts=alliances.map((_,i)=>world.zones.filter(f=>f===i).length)
 const spots=pins.map(([x,y],i)=>`<button aria-label="${t(regions[i])}" data-do="zone ${i}" class="zone team${world.zones[i]}" style="left:${x}%;top:${y}%">${i+1}<small>${t(regions[i])}</small></button>`).join('')
 hub(t('Guerre mondiale'),`<div class="theater">
 <div class="board"><div class="viewport"><div class="terrain atlas">${spots}</div></div>
 <div class="zoom"><button aria-label="Zoom +" data-do="zoom 1">+</button><button aria-label="Zoom −" data-do="zoom -1">−</button></div></div>
 <div class="sector warOrders">
 <div class="commander">${banner(world.faction)}　${clean(world.name)}<small>${world.wins} ${t('Victoires')}</small></div>
 <div class="scores">${counts.map((n,i)=>'<div>'+banner(i)+' '+n+'</div>').join('')}</div>
 <small>${t('Touchez un territoire pour le disputer.')}</small>
 <div class="extras">${act(t('Duel rapide'),'quick')}${act(t('Jouer avec un ami'),'friends')}</div>
 <div class="links">${act(t('Classement'),'ranking','link')}${act(t('Rejoindre'),'code','link')}${act('↻','world','link')}</div>
 </div></div>`,'mapPanel worldPanel')
 attachMap()
 const viewport=panel.querySelector('.viewport')
 viewport.scrollLeft=(viewport.scrollWidth-viewport.clientWidth)/2
}
function selectZone(i){
 show(t(regions[i]),row(10,t('Territoire')+' '+(i+1),banner(world.zones[i]))+
 '<p>'+t('Le vainqueur prend ce territoire pour son alliance.')+'</p><p>'+t('Adversaires à niveau égal. La bataille continue si tu ouvres le menu.')+'</p>'+
 act(t('Créer un duel'),'create '+i)+act(t('Retour'),'atlas','action dark'))
}
function disconnect(){
 viewId++
 if(room){clearTimeout(room.timer);room=null}
 if(battle?.online){battle=null;home()}
 panel.close()
}
function networkError(){
 disconnect()
 show(t('Multijoueur'),'<p>'+t('Aucune connexion. Réessaie dans un instant.')+'</p>'+act(t('Réessayer'),'world'))
}
async function lobby(op,args={},table=null){
 const id=++viewId
 show(t('Multijoueur'),'<p>'+t('Connexion…')+'</p>','cancelNet')
 let data
 try{data=await rpc(op,{...args,rules:'air'})}catch{if(id===viewId)networkError();return}
 if(id!==viewId)return
 if(data.error){
  if(data.error==='name')enlist(table==='clans')
  else mapView()
  say(t(data.error==='name'?'Choisis un pseudo.':'Salon introuvable ou complet.'));return
 }
 if(data.new)return enlist(table==='clans')
 const code=data.code||data.room
 if(!data.code)world=data
 if(code){
  room={code,failures:0,pending:[],tick:-1}
  await sync(room)
 }else if(table==='clans')clans()
 else if(table!==null)ranking(table)
 else mapView()
}
function waitRoom(state){
 if(panel.querySelector('.invite'))return
 show(t('Multijoueur'),'<p>'+t(regions[state.zone])+'</p><div class="invite">'+room.code+'</div>'+
 act(t('Copier'),'copy','link')+'<p>'+t('En attente d’un adversaire…')+'</p><small>'+t('Code du duel')+' · 120 s</small><br>'+act(t('Annuler'),'leave'),'leave')
}
function netAction(a,arg){
 switch(a){
 case 'world':lobby('world');break
 case 'atlas':mapView();break
 case 'cancelNet':disconnect();break
 case 'faction':panel.querySelectorAll('.factions button').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===+arg)));break
 case 'clanEnlist':case 'enlist':{
  const name=panel.querySelector('#alias').value.trim()
  if(!name)return say(t('Choisis un pseudo.'))
  const faction=Number(panel.querySelector('.factions [aria-pressed=true]').dataset.do.split(' ')[1])
  lobby('enlist',{name,faction},a==='clanEnlist'?'clans':null);break
 }
 case 'ranking':ranking(arg==='1');break
 case 'refresh':lobby('world',{},arg==='1');break
 case 'friends':show(t('Jouer avec un ami'),'<p>'+t('Touchez un territoire pour le disputer.')+'</p><div class="locations">'+regions.map((r,j)=>act((j+1)+' · '+t(r),'zone '+j,'link')).join('')+'</div>'+act(t('Rejoindre'),'code'));break
 case 'code':show(t('Rejoindre'),'<label>'+t('Code du duel')+' <input id="joinCode" autocomplete="off" maxlength="8" autocapitalize="characters"></label>'+act(t('Rejoindre'),'join'));break
 case 'zone':selectZone(+arg);break
 case 'quick':show(t('Duel rapide'),'<p>'+t('Premier salon disponible, tous territoires.')+'</p><p>'+t('Adversaires à niveau égal. La bataille continue si tu ouvres le menu.')+'</p><p>'+strikeHelp()+'</p>'+act(t('Jouer en ligne'),'find'));break
 case 'find':lobby('quick',{zone:Math.floor(Math.random()*9)});break
 case 'create':lobby('create',{zone:+arg});break
 case 'join':{
  const code=panel.querySelector('#joinCode').value.trim().toUpperCase()
  if(!/^[A-F0-9]{8}$/.test(code))return say(t('Salon introuvable ou complet.'))
  lobby('join',{code});break
 }
 case 'copy':{
  const code=room.code
  if(navigator.clipboard)navigator.clipboard.writeText(code).then(()=>say(t('Code copié')),()=>say(code))
  else say(code)
  break
 }
 case 'leave':
  if(!room)return
  room.leaving=true;room.pending=[];sync(room);break
 case 'matchMenu':battle.auto=false;battle.hold=0;paintStrike(battle);show(t('Abandonner ce duel ?'),'<p>'+t('Adversaires à niveau égal. La bataille continue si tu ouvres le menu.')+'</p>'+act(t('Retour'),'close')+act(t('Abandonner'),'leave','action dark'));break
 }
}
function sendAir(b,move){
 if(!room||room.leaving||room.countdown||room.pending.length||b.phase==='waiting')return
 b.phase='waiting';b.hold=0
 room.pending.push(move)
 paintStrike(b)
 sync(room)
}
async function sync(r){
 if(r!==room||r.busy)return
 clearTimeout(r.timer)
 r.busy=true
 const move=r.pending.shift()
 const op=r.leaving?'leave':move?'move':'poll'
 let delay=750
 try{
  const data=await rpc(op,{code:r.code,...move})
  if(r!==room)return
  r.failures=0
  if(data.error||op==='leave'){
   disconnect()
   if(op!=='leave')say(t('Salon fermé'))
   return
  }
  if(data.waiting){waitRoom(data);delay=1700}
  else if(data.result!==null){
   const outcome=data.result===0?'Égalité':data.result===data.side?'Victoire !':'Défaite'
   const cash=data.result===data.side&&data.pilot?data.pilot.loot:0
   dayOrders()
   if(battle?.online){p.orders.units+=battle.used;p.deploy+=battle.used;eventProgress(battle,data.result===data.side)}
   p.orders.online=(p.orders.online||0)+1
   if(data.result===data.side){p.onlineWins++;p.orders.wins++;p.merit++;p.valor+=25;p.gold+=Math.round(150*coinMul());passPoints(25)}
   else if(data.result===0)passPoints(8)
   else{p.onlineLosses++;passPoints(5)}
   if(cash)p.cash+=cash
   save()
   disconnect()
   show(t(outcome),(data.result===data.side?'<p class="balance">+'+Math.round(150*coinMul())+art(1)+'　+'+cash+art(2)+'</p>':'')+row(10,t(regions[data.zone]),t('Adversaire')+' · '+clean(data.opponent))+'<div class="extras">'+act(t('Guerre mondiale'),'world')+act(t('Base'),'close','action dark')+'</div>')
   return
  }else renderDuel(data,move)
 }catch(e){
  if(r!==room)return
  if(move&&!r.leaving)r.pending.unshift(move)
  if(++r.failures>=3)return networkError()
  say(t('Reconnexion…'));delay=900
 }finally{
  r.busy=false
  if(r===room)r.timer=setTimeout(()=>sync(r),r.leaving||r.pending.length&&!r.failures?0:delay)
 }
}
function renderDuel(data,move){
 // Rooms opened by an older installation can expire or be left explicitly.
 if(!data.pilot){
  if(!panel.querySelector('[data-do="leave"]')||panel.querySelector('.invite'))show(t('Multijoueur'),'<p>'+tr('Ancien duel en cours','Legacy match active','Duelo de la versión anterior')+'</p>'+act(t('Abandonner'),'leave'),'cancelNet')
  return
 }
 room.countdown=data.countdown
 const first=!battle
 if(first){panel.close();startStrike('online',data)}
 const b=battle,a=data.pilot,d=data.enemy
 if(b.countdown!==data.countdown){b.countdown=data.countdown;readyLog(b)}
 b.blue=data.hp[data.side-1];b.red=data.hp[2-data.side];b.elapsed=data.tick
 if(a.bonus!=null)b.collectIn=Math.min(88-data.tick,16-(data.age-a.bonus)/1000)
 b.energy=data.energy;b.enemyGuard=d.guard;b.shields=a.guard;b.luck=a.luck
 if(d.turn>b.foeTurn&&!first)retaliation(b,d.hit,d.target)
 if(d.bonusHit&&b.foeBonus!==d.bonusHit&&!first)retaliation(b,d.bonusHit,d.target)
 b.foeTurn=d.turn;b.foeBonus=d.bonusHit
 if(move?.action==='collect'){
  b.bonusCash=a.loot-b.loot;b.bonusDamage=a.bonusHit||0
  b.loot=a.loot;finishRaid(b)
 }else if(a.turn>b.turn&&(!first||a.bonus!=null&&data.age-a.bonus<9000)){
  Object.assign(b,{beforeLoot:b.loot,turn:a.turn,target:a.target,cards:a.cards,mult:a.mult,loot:a.loot,
   networkHit:a.hit,networkBonus:a.bonus!=null})
  spinCards(b)
 }else if(first){
  b.turn=a.turn;b.loot=a.loot;b.target=(a.turn+1)%3
 }else if(move){
  b.phase='ready';b.auto=false
  strikeLog(tr('Patiente puis réessaie','Wait and try again','Espera y reintenta'))
 }
 paintStrike(b)
}
