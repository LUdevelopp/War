// The event calendar uses calendar months in UTC, independently of pass seasons.
const eventTitle=()=>tr('Événements','Events','Eventos')
const fashion=()=>tr('Apparences','Skins','Aspectos')
const locker=()=>tr('Collection','Collection','Colección')
const months=[
 ['Givre','Frost','Escarcha','Boucliers tirés','Shields drawn','Escudos obtenidos',60],
 ['Cœur ardent','Ember heart','Corazón de fuego','Victoires en entraînement','Training wins','Victorias de entrenamiento',12],
 ['Trèfle royal','Royal clover','Trébol real','Trèfles tirés','Clovers drawn','Tréboles obtenidos',75],
 ['Tempête','Storm','Tormenta','Impacts en attaque bonus','Bonus hits','Impactos extra',90],
 ['Sentinelle','Sentinel','Centinela','Victoires sur les fronts ou en défense','Front or defense wins','Victorias de frente o defensa',3],
 ['Éclipse','Eclipse','Eclipse','Duels terminés','Duels completed','Duelos terminados',6],
 ['Soleil noir','Black sun','Sol negro','Points de front ≫','Front points ≫','Puntos de frente ≫',1500],
 ['Sirocco','Sirocco','Siroco','Cartes d’énergie','Energy cards','Cartas de energía',36],
 ['Phénix','Phoenix','Fénix','Raids victorieux','Successful raids','Incursiones ganadas',4],
 ['Spectre','Specter','Espectro','Triples de cartes identiques','Triple matching cards','Triples de cartas iguales',20],
 ['Aube rouge','Red dawn','Amanecer rojo','Assauts au multiplicateur ×2 ou plus','Strikes at ×2 or higher','Ataques a ×2 o más',120],
 ['Étoile polaire','North star','Estrella polar','Victoires tous modes','Wins in any mode','Victorias en cualquier modo',15]]
const palette=['89ddff','fa447c','51efa5','b097ff','d2ec37','62ffec','ffc62c','ffac75','ff6432','d990ff','ff334d','46ceff','ffda63','c5a5ff','69ffff','ff7f46']
const decals=['✧','◆','✤','ϟ','✚','◈','☀','➤','✦','♜','✪','❄','♛','♠','✵','♞']
const skinKind=i=>i<0?tr('Standard','Standard','Estándar'):[tr('Blindé','Tank','Tanque'),tr('Cartes','Cards','Cartas'),tr('Cadre','Frame','Marco')][i%3]
const royalSkins=[['Souverain','Regal','Soberano'],['Améthyste','Amethyst','Amatista'],['Prisme','Prism','Prisma'],['Brasier','Wildfire','Hoguera']]
const skinName=i=>skinKind(i)+' · '+localText((i>=36?royalSkins[Math.floor(i/3)-12]:months[Math.floor(i/3)]).slice(0,3))
const skinVars=i=>{
 const k=Math.floor(i/3)
 return '--dye:#'+palette[k]+';--angle:'+(k*29+42)+'deg;--hue:'+[122,248,62,185,10,106,-18,-42,-58,211,274,145,-8,198,112,-35][k]+'deg'
}
function preview(i){
 const icon=[art(13),'<b>'+decals[Math.floor(i/3)]+'</b>',art(0)][i%3]
 return '<div class="skinSample skin'+i%3+'" style="'+skinVars(i)+'">'+icon+'</div>'
}
function ownSkin(i){
 if(!p.skins.includes(i))p.skins.push(i)
}
function applyBack(el){
 const back=p.worn[1]
 if(!el||back<0||!p.skins.includes(back))return
 el.style.cssText+=';'+skinVars(back)
 el.classList.add('wearBack')
 el.style.setProperty('--motif','"'+decals[Math.floor(back/3)]+'"')
}
function wearSkins(){
 const [tank,,frame]=p.worn
 const style=(el,i,cls)=>{
  if(el&&i>=0&&p.skins.includes(i)){
   el.style.cssText+=';'+skinVars(i);el.classList.add(cls)
  }
 }
 style(game.querySelector('.avatar'),frame,'wearFrame')
 style(game.querySelector('.blueTeam:nth-child(2)'),tank,'wearTank')
 applyBack(game.querySelector('.operation'))
}
function calendar(){
 const date=new Date(Date.now()),m=date.getUTCMonth(),y=date.getUTCFullYear()
 const key=y*12+m,end=Date.UTC(y,m+1,1)
 if(!p.event||p.event.id!==key)p.event={id:key,score:0,claimed:[]}
 const skin=m*3+(m+y)%3
 return {m,key,end,skin,entry:months[m],state:p.event}
}
function eventProgress(b,won){
 if(!b||b.used<1)return
 const {m,state}=calendar()
 const gains=[b.guards,Number(won&&b.mode==='training'),b.clovers,b.raidHits,
  Number(won&&['front','defend'].includes(b.mode)),Number(b.online),b.dealt,b.bolts,
  Number(won&&b.mode==='raid'),b.weakHits,b.boosted,Number(won)]
 state.score+=gains[m]||0
}
function countCards(b,damage){
 for(const [key,n] of [['guards',1],['clovers',2],['bolts',5]])b[key]=(b[key]||0)+b.cards.filter(v=>v===n).length
 b.dealt=(b.dealt||0)+(b.online?Math.round(damage/25):damage)
 b.weakHits=(b.weakHits||0)+Number(new Set(b.cards).size===1)
 b.boosted=(b.boosted||0)+Number(b.mult>=2)
}
function prizes(){
 const {entry,skin}=calendar()
 return [[1,art(1)+' 180'],[Math.ceil(entry[6]/2),art(3)+' 5'],[entry[6],p.skins.includes(skin)&&!p.event.claimed.includes(2)?art(3)+' 10':skinName(skin)]]
}
function eventReady(){
 const {state}=calendar()
 return prizes().filter(([goal],i)=>goal<=state.score&&!state.claimed.includes(i)).length
}
function events(){
 const {m,key,end,entry,skin,state}=calendar()
 const monthName=n=>new Date(Date.UTC(2026,n,1)).toLocaleDateString(p.lang,{month:'long',timeZone:'UTC'})
 const title=e=>localText(e.slice(0,3))
 const detail=e=>localText(e.slice(3,6))
 const rows=prizes().map(([goal,reward],i)=>{
  const done=state.claimed.includes(i)
  return '<div class="squadRow"><b>'+goal+'</b><span>'+reward+'</span>'+(done?'✓':state.score>=goal?act(t('Récolter'),'eventClaim '+i,'collect'):'◇')+'</div>'
 }).join('')
 hub(eventTitle(),`<div class="seasonHero" style="${skinVars(skin)}"><div><small>${monthName(m)} · ${new Date(end-1).toLocaleDateString(p.lang,{timeZone:'UTC'})} UTC</small><h2>${title(entry)}</h2>${detail(entry)}</div>${preview(skin)}</div>
 <div class="progress eventBar"><div><i style="width:${Math.min(100,100*state.score/entry[6])}%"></i></div>${Math.min(state.score,entry[6])}/${entry[6]}</div>
 ${rows}<p>${tr('Les résultats comptent à la fin de la bataille. Récupère tes primes avant la fin du mois.','Finish the battle to score. Claim rewards before month end.','Termina la batalla para puntuar. Recoge antes de fin de mes.')}</p>
 <div class="extras">${act(t('COMBATTRE'),['training','training','training','training','rivals','world','training','training','rivals','training','training','training'][m])}${act(locker(),'shop 7','action dark')}</div>
 <h2>${tr('Calendrier annuel','Annual calendar','Calendario anual')}</h2><div class="yearGrid">${months.map((e,i)=>'<div class="'+(m===i?'current':'')+'"><small>'+monthName(i)+'</small>'+title(e)+'<small>'+detail(e)+' ×'+e[6]+'</small></div>').join('')}</div>`,'seasonPanel')
 panel.dataset.event=key
}
function eventClaim(i){
 const {key,skin,state}=calendar()
 if(!panel.matches('.seasonPanel[open]')||+panel.dataset.event!==key||!prizes()[i]||state.claimed.includes(i)||state.score<prizes()[i][0])return events()
 state.claimed.push(i)
 if(i===0)p.gold+=180
 if(i===1)p.gem+=5
 if(i===2){if(p.skins.includes(skin))p.gem+=10;else ownSkin(skin)}
 save();home();events();tone(710,.26,.08,1200)
}
const packs=()=>[
 [tr('Convoi','Convoy','Convoy'),2,500,1,350],
 [tr('Réserve','Reserve','Reserva'),2,1500,1,1150],
 [tr('Escorte','Escort','Escolta'),2,2600,1,2100],
 [tr('Insigne','Insignia','Insignia'),2,1000,4,1],
 [tr('État-major','Command','Mando'),2,3200,4,4],
 [tr('Renfort','Reinforcement','Refuerzo'),3,12,4,3]]
const stars=n=>'★ '+n
function itemSpec(id){
 if(!Number.isInteger(id)||id<0)return
 if(id<18){
  const cur=[1,2,3][(Math.floor(id/3)+id)%3],cost=[350,500,8][cur-1]*(id>=9?2:1)
  return {name:skinName(id),cur,cost,body:preview(id),skin:true}
 }
 const item=packs()[id-40]
 if(!item)return
 const [name,cur,cost,kind,value]=item
 return {name,cur,cost,kind,value,body:'<div class="packGift">'+(kind===4?stars(value):art(kind)+' '+fmt(value))+'</div>'}
}
const priceTag=item=>art(item.cur)+' '+fmt(item.cost)
function shelf(tab){
 if(tab===7){
  return '<p>'+tr('Équipe un blindé, un dos de carte et un cadre de profil.','Equip a tank, card back and profile frame.','Equipa un tanque, dorso y marco de perfil.')+'</p><div class="extras">'+act(tr('Réinitialiser','Reset look','Restablecer'),'plain','link')+'</div>'+
  (p.skins.length?'<div class="boutiqueGrid">'+p.skins.map(i=>'<div class="lot">'+preview(i)+skinName(i)+act(p.worn.includes(i)?'✓ '+tr('Équipé','Equipped','Equipado'):tr('Équiper','Equip','Equipar'),'equip '+i,'collect')+'</div>').join('')+'</div>':act(fashion(),'shop 4'))
 }
 const items=tab===4?Array.from({length:18},(_,i)=>i):[40,41,42,43,44,45]
 return '<div class="boutiqueGrid">'+items.map(i=>{
  const item=itemSpec(i)
  return '<div class="lot">'+item.body+item.name+(item.skin&&p.skins.includes(i)?act(locker(),'shop 7','collect'):act(priceTag(item),'inspect '+i,'action'))+'</div>'
 }).join('')+'</div>'
}
function purchase(i,confirm=false){
 const item=itemSpec(i)
 if(!item)return
 const tab=item.skin?4:5,key=['','gold','cash','gem'][item.cur]
 if(item.skin&&p.skins.includes(i))return shop(7)
 const after=p[key]-item.cost
 if(!confirm){
  hub(item.name,'<div class="tradeLot">'+item.body+'</div>'+wallet()+'<p>'+t('Solde après échange')+'　'+art(item.cur)+' '+fmt(after)+'</p>'+
   (after>=0?act(t('Échanger')+' '+priceTag(item),'purchase '+i):act(t('Boutique'),'shop '+item.cur))+act(t('Retour'),'shop '+tab,'link'),'purchasePanel')
  panel.dataset.item=i;return
 }
 if(!panel.matches('.purchasePanel[open]')||+panel.dataset.item!==i||after<0)return
 p[key]=after
 if(item.skin){ownSkin(i);p.worn[i%3]=i}
 else p[item.kind===4?'merit':'gold']+=item.value
 save();home();shop(tab);say(item.name+' ✓')
}
