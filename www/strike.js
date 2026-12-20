// Shared card combat. Solo resolves locally, network actions resolve in front.air_move.
const strikeTitle=()=>tr('Attaquer','Attack','Atacar')
const strikeLimit=i=>1350+i*290
const shieldText=()=>tr('Bouclier actif','Shield active','Escudo activo')
const strikeHelp=()=>tr(
 'Touche Attaquer : trois cartes se retournent et les cartes identiques fusionnent pour multiplier le gain. Les viseurs font avancer ton équipe ≫. Atteins l’objectif du secteur avant l’ennemi. Maintiens pour jouer en auto et touche pour arrêter.',
 'Tap Attack: three cards flip and matching cards merge to multiply the gain. Sights push your team forward ≫. Reach the sector goal before the enemy. Hold for auto and tap to stop.',
 'Toca Atacar: se giran tres cartas y las cartas iguales se fusionan para multiplicar la ganancia. Las miras hacen avanzar a tu equipo ≫. Alcanza el objetivo del sector antes que el enemigo. Mantén para jugar en automático y toca para parar.')
// Gains per card, multiplied by the ×N energy multiplier and by the combo (1, 2 or 3 identical cards).
const comboPay=[0,1,2.5,9]
const cardPay=[3,1,1,2,5,1,2]
const sectorGoal=(mode,level)=>Math.round((mode==='front'?(level<5?2000+level*500:4500+(level-5)*600):mode==='raid'?3200:mode==='defend'?2800:[2400,3600,4800][level])/25)
const foeTime=(mode,level)=>mode==='training'?[70,55,45][level]:mode==='front'?Math.max(34,64-level*3):mode==='raid'?50:52
const radar='<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="6"><circle cx="50" cy="50" r="36"/><path d="M50 1V32M50 68V99M1 50H32M68 50H99"/><circle cx="50" cy="50" r="5" fill="#ffb628" stroke="none"/></svg>'
const shieldIcon='<svg viewBox="0 0 100 100"><path d="M50 6L90 19Q94 69 50 95Q6 69 10 19Z" fill="#d3e6fc" stroke="#384c70" stroke-width="5"/><path d="M50 15L80 25Q82 62 50 84Z" fill="#819fc9"/></svg>'
const cloverIcon='<svg viewBox="0 0 100 100" fill="#9affe4" stroke="#13674e" stroke-width="2"><path d="M48 50Q65 67 34 95" stroke-width="7" fill="none"/>'+[0,90,180,270].map(n=>'<path transform="rotate('+n+' 50 50)" d="M50 50C-8 9 44 -2 50 13C59 -4 108 11 50 50Z"/>').join('')+'</svg>'
const bolt='<svg viewBox="0 0 100 100"><path d="M56 3L12 59H42L34 97L88 36H58L73 3Z" fill="#ffe457" stroke="#fff9cd" stroke-width="4"/></svg>'
const advanceIcon='<svg viewBox="0 0 100 100"><path fill="#40edff" stroke="#e0fcff" stroke-width="4" d="M3 16H27L52 50L27 84H3L27 50Z M45 16H69L94 50L69 84H45L69 50Z"/></svg>'
const cardBack='<div class="cardBack"><span class="cardStar">★</span><b>SHADOW</b><b class="war">WAR</b></div>'
const symbolArt=i=>[radar,shieldIcon,cloverIcon,art(2),art(6),bolt,advanceIcon][i]
const cardNames=()=>[tr('Tir','Hit','Tiro'),tr('Bouclier','Shield','Escudo'),tr('Trèfle','Clover','Trébol'),tr('Billets','Cash','Dinero'),tr('Caisse','Crate','Caja'),tr('Énergie','Energy','Energía'),tr('Percée','Push','Avance')]
const bonusHelp=()=>tr('3 viseurs ou 6 trèfles déclenchent un raid. Vise les trois cercles, puis mitraille entre les boucliers.','3 sights or 6 clovers start a raid. Hit the three circles, then fire between shields.','3 miras o 6 tréboles activan una incursión. Toca los tres círculos y dispara entre escudos.')
function strikeGuide(){
 const notes=localText([
 ['+3 ≫ par carte','Bloque une attaque ennemie','+1 vers le raid','+2 billets par carte','+5 billets par carte','+1 énergie par carte','+2 ≫ par carte'],
 ['+3 ≫ per card','Blocks an enemy volley','+1 toward raid','+2 cash per card','+5 cash per card','+1 energy per card','+2 ≫ per card'],
 ['+3 ≫ por carta','Bloquea un ataque enemigo','+1 para incursión','+2 billetes por carta','+5 billetes por carta','+1 energía por carta','+2 ≫ por carta']])
 return '<p>'+strikeHelp()+'</p><div class="airLegend">'+cardNames().map((n,i)=>'<div>'+symbolArt(i)+'<span>'+n+'<small>'+notes[i]+'</small></span></div>').join('')+'</div><p>'+bonusHelp()+'</p><small>'+tr('2 cartes identiques donnent ×2,5 et 3 cartes identiques donnent ×9. Le multiplicateur ×1 à ×50 augmente le coût en énergie et tous les gains. Les billets sont versés tout de suite. Les cartes d’énergie peuvent dépasser le maximum. En duel en ligne, les règles classiques s’appliquent toujours.','2 matching cards pay ×2.5 and 3 matching cards pay ×9. The ×1 to ×50 multiplier raises the energy cost and every gain. Cash is paid at once. Energy cards can go over the maximum. Online duels still use the classic rules.','2 cartas iguales dan ×2,5 y 3 cartas iguales dan ×9. El multiplicador ×1 a ×50 aumenta el coste de energía y todas las ganancias. Los billetes se pagan al instante. Las cartas de energía pueden superar el máximo. En los duelos en línea se siguen usando las reglas clásicas.')+'</small>'
}
const trainingLevels=()=>[tr('Recrue','Rookie','Recluta'),tr('Vétéran','Veteran','Veterano'),tr('Élite','Elite','Élite')]
function trainingMenu(){
 show(tr('Entraînement','Training','Entrenamiento'),
 '<p>'+tr('Affronte l’instructeur dans les mêmes règles qu’en ligne, sans classement. Parfait pour apprendre les cartes, les boucliers et le raid.','Face the instructor under the same rules as online, unranked. Perfect for learning cards, shields and the raid.','Enfréntate al instructor con las mismas reglas que en línea, sin clasificación. Ideal para aprender las cartas, los escudos y la incursión.')+'</p><p>'+strikeHelp()+'</p>'+
 trainingLevels().map((name,i)=>trainingUnlocked(i)?act(name+' · ≫ '+sectorGoal('training',i)+' · '+art(1)+'+'+Math.round([60,120,220][i]*coinMul()),'train '+i):act('🔒 '+name+' · '+tr('Caserne niveau ','Barracks level ','Cuartel nivel ')+(i===1?2:4),'upgrade 1','action dark')).join('')+
 act(t('Règles'),'guide','link'))
}
function startStrike(mode='training',data){
 const online=mode==='online',level=online?1:(data||0)
 const b=battle={strike:true,online,mode,level,phase:'ready',paused:false,auto:false,last:performance.now(),elapsed:0,turn:0,energy:online?energyMax():energyNow(),mult:1,used:0,
  blue:3600,red:3600,foeRate:mode==='training'?[4,3.5,3][level]:Math.max(2.6,4-level*.15),shields:startShields(),luck:0,dry:0,loot:0,delay:0,retaliate:4,target:1,
  goal:online?0:sectorGoal(mode,level),pts:0,ally:0,foe:0,
  maxTime:mode==='training'||online?90:180,wave:1,waves:mode==='training'||online?1:3,foeTurn:0,enemyGuard:0,foeName:online?clean(data.opponent):'',countdown:data?.countdown||0}
 b.foeGain=b.goal*b.foeRate/foeTime(mode,level)
 const team=(foe,i,name)=>`<button class="columnUnit ${foe?'hostile':'blueTeam'}" ${foe&&online?'data-do="aim '+i+'"':'disabled'} style="--row:${i}">
 <span>${name}<small></small></span>${foe?aircraft(i):art([14,13,12][i])}<i class="dome">${shieldIcon}</i></button>`
 const heading=b.heading=online?b.foeName:mode==='front'?(level<5?'🛡️ ':'⚔️ ')+frontNames()[level%5]:mode==='raid'?'🏴‍☠️ '+tr('Raid','Raid','Incursión')+' · '+rivalNames[level%rivalNames.length]:mode==='defend'?'🚨 '+tr('Défense de la base','Base defense','Defensa de la base'):tr('Entraînement','Training','Entrenamiento')+' · '+trainingLevels()[level]
 game.innerHTML=`<div class="operation${online?'':' frontRace'}"><div class="snowfield">
 <div class="opsTop"><button class="pause" data-do="pause" aria-label="${online?t('Multijoueur'):t('Pause')}"></button><div>${heading}<small id="opTime"></small></div><div class="battery"${online?'':' data-do="refill" role="button"'}></div></div>
 <div class="tug"><div><strong></strong><span></span><strong></strong></div><div><i></i></div></div>
 <div class="sides">${['Vega',online?clean(world?.name||t('Commandant')):escapeName(),'Atlas'].map((name,i)=>team(false,i,name)).join('')}
 ${aircraftNames().map((name,i)=>team(true,i,name)).join('')}</div>
 </div><div class="console"><div class="combatReadout"><span></span><span></span><span></span></div>
 <div class="gain" aria-live="polite"></div>
 <div class="reels">${[0,1,2].map(()=>'<div class="reel back">'+cardBack+'</div>').join('')}</div>
 <div class="dispatchLog" aria-live="polite"></div><div class="firing">
 <div class="luck">${cloverIcon}<small></small></div>
 <button class="trigger"></button>${act('','boost','boost')}</div></div></div>`
 const trigger=game.querySelector('.trigger')
 let held=false
 trigger.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  trigger.setPointerCapture(e.pointerId)
  held=false;b.hold=b.auto?0:.5
 }
 trigger.onpointercancel=()=>{b.hold=0;held=false}
 trigger.onpointerup=()=>{b.hold=0}
 trigger.oncontextmenu=e=>e.preventDefault()
 trigger.onclick=()=>{if(!held)strikeTap(b);held=false}
 b.beginAuto=()=>{held=true;b.auto=true;strikeTap(b,true)}
 wearSkins();readyLog(b)
 if(!online&&!p.coached){b.coach=0;coach(b)}
 paintStrike(b)
 requestAnimationFrame(now=>strikeFrame(b,now))
}
// First solo battle: five short tips, one after each attack.
const coachTips=()=>[
 tr('Touche Attaquer : 3 cartes se retournent.','Tap Attack: 3 cards flip.','Toca Atacar: se giran 3 cartas.'),
 tr('2 cartes identiques fusionnent et paient ×2,5. Avec 3 cartes identiques, c’est ×9 !','2 matching cards merge and pay ×2.5. 3 matching cards pay ×9!','2 cartas iguales se fusionan y pagan ×2,5. ¡3 iguales pagan ×9!'),
 tr('Le bouton ×N à droite multiplie le coût en énergie et tous les gains.','The ×N button on the right multiplies the energy cost and every gain.','El botón ×N de la derecha multiplica el coste de energía y todas las ganancias.'),
 tr('Les trèfles remplissent la jauge : à 6, attaque bonus. Les boucliers bloquent l’ennemi.','Clovers fill the gauge: at 6, bonus attack. Shields block the enemy.','Los tréboles llenan el indicador: a 6, ataque extra. Los escudos bloquean al enemigo.'),
 tr('Atteins l’objectif ≫ avant l’ennemi. Maintiens Attaquer pour le mode auto. Touche ⚡ pour recharger avec des billets.','Reach the ≫ goal before the enemy. Hold Attack for auto. Tap ⚡ to refill with cash.','Alcanza el objetivo ≫ antes que el enemigo. Mantén Atacar para el modo automático. Toca ⚡ para recargar con billetes.')]
function coach(b){
 let el=game.querySelector('.coach')
 if(b.coach>=coachTips().length){el?.remove();p.coached=true;save();return}
 if(!el){el=document.createElement('div');el.className='coach';el.setAttribute('role','status');game.querySelector('.console').append(el)}
 el.innerHTML='<b>'+(b.coach+1)+'/'+coachTips().length+'</b> '+coachTips()[b.coach]
 if(!p.reduce)el.animate([{opacity:0,transform:'translate(-50%,8px)'},{opacity:1,transform:'translate(-50%,0)'}],{duration:260})
}
function strikeLog(text){game.querySelector('.dispatchLog').textContent=text}
function readyLog(b){
 strikeLog(b.countdown?tr('Départ','Start','Inicio')+' · '+b.countdown:b.online?tr('Vise le +25 % puis touche Attaquer','Aim for +25% and tap Attack','Apunta al +25 % y toca Atacar'):tr('Atteins ≫ ','Reach ≫ ','Alcanza ≫ ')+b.goal+tr(' avant l’ennemi',' before the enemy',' antes que el enemigo'))
}
function selectAir(b,i){
 if(!b?.strike||b.paused||b.phase!=='ready'||b.countdown)return
 b.target=i
 if(!b.online)return
 if(i===b.turn%3){
  b.auto=false;b.hold=0
  strikeLog(shieldText()+' · '+tr('Change de cible','Switch target','Cambia de objetivo'))
 }else strikeLog(aircraftNames()[i]+(i===(b.turn+1)%3?' +25 %':'')+' · '+strikeTitle())
 paintStrike(b)
}
const teamPts=b=>b.pts+b.ally
function paintStrike(b){
 const time=Math.max(0,Math.ceil(b.maxTime-b.elapsed)),race=!b.online
 game.querySelector('#opTime').textContent=Math.floor(time/60)+':'+String(time%60).padStart(2,'0')
 game.querySelector('.battery').textContent='⚡ '+Math.floor(b.energy)+'/'+(b.online?50:energyMax())
 const tug=game.querySelectorAll('.tug strong')
 if(race){
  tug[0].textContent='≫ '+fmt(Math.floor(teamPts(b)));tug[1].textContent=fmt(Math.floor(b.foe))+' «'
  game.querySelector('.tug span').textContent=(b.mode==='training'?trainingLevels()[b.level]:tr('Secteur','Sector','Sector')+' '+b.wave+'/'+b.waves)+' · ▼ '+b.goal
  game.querySelector('.tug i').style.width=100*teamPts(b)/(teamPts(b)+b.foe||1)+'%'
  if(!teamPts(b)&&!b.foe)game.querySelector('.tug i').style.width='50%'
 }else{
  tug.forEach((el,i)=>el.textContent=fmt(i?b.red:b.blue))
  game.querySelector('.tug span').textContent=tr('Défense','Defense','Defensa')+' ×'+b.enemyGuard
  game.querySelector('.tug i').style.width=100*b.blue/(b.blue+b.red||1)+'%'
 }
 const turn=b.turn-(['spin','arming','impact'].includes(b.phase)?1:0)
 game.querySelectorAll('.columnUnit').forEach((el,j)=>{
  if(race){
   const share=j===1?b.pts:j<3?(j?Math.floor(b.ally/2):Math.ceil(b.ally/2)):b.foe*[.45,.3,.25][j-3]
   el.querySelector('small').textContent=(j<3?'≫ ':'« ')+fmt(Math.floor(share))
   return
  }
  const protectedUnit=j===3+turn%3
  el.querySelector('small').textContent=protectedUnit?'':p.health?(j<3?'» ':'« ')+Math.round((j<3?b.blue:b.red)*[.3,.45,.25][j%3]):''
  el.classList.toggle('protectedUnit',protectedUnit)
  el.classList.toggle('weak',j===3+(turn+1)%3)
  el.classList.toggle('locked',j===3+b.target)
  if(j>=3)el.setAttribute('aria-label',aircraftNames()[j-3]+(protectedUnit?' · '+shieldText():''))
 })
 const stats=game.querySelectorAll('.combatReadout span')
 stats[0].innerHTML=shieldIcon+' '+b.shields+'/3'
 stats[1].textContent=tr('Assaut','Strike','Asalto')+' '+b.turn
 stats[2].innerHTML=race?art(2)+' '+fmt(p.cash):art(2)+' +'+b.loot
 game.querySelector('.luck small').textContent=b.luck+'/6'
 game.querySelector('.boost').textContent='×'+b.mult+' ⚡'
 const trigger=game.querySelector('.trigger')
 const blocked=b.online&&b.phase==='ready'&&b.target===turn%3
 trigger.disabled=!!b.countdown||blocked||(!b.auto&&b.phase!=='ready')
 game.querySelector('.boost').disabled=b.phase!=='ready'
 trigger.innerHTML=(blocked?shieldText():b.auto?tr('Arrêter','Stop','Parar'):strikeTitle())+'<small>'+(blocked?'':b.auto?'AUTO':tr('Maintenir pour Auto','Hold for Auto','Mantén para Auto'))+'</small>'
 if(!b.online){p.wEn=b.energy;p.wEnAt=Date.now()}
 if(b.online&&b.phase==='receipt')game.querySelector('.raidStatus').textContent=tr('Collecte automatique','Auto collect','Recogida automática')+' · '+Math.max(0,Math.ceil(b.collectIn))+' s'
}
function strikeTap(b,automatic=false){
 if(!b?.strike||b!==battle||b.paused||b.countdown||panel.open)return
 if(b.auto&&!automatic){b.auto=false;b.hold=0;paintStrike(b);return}
 if(b.phase!=='ready'||b.online&&b.target===b.turn%3)return
 if(b.energy<b.mult){
  if(!automatic)b.auto=false
  strikeLog(tr('Recharge · réduis le multiplicateur','Recharging · lower multiplier','Recargando · baja el multiplicador'));paintStrike(b);return
 }
 if(b.online)return sendAir(b,{turn:b.turn,target:b.target,mult:b.mult})
 b.energy-=b.mult;b.turn++;b.dry++;b.beforeLoot=b.loot
 b.target=b.turn%3
 b.cards=Array.from({length:3},()=>[0,0,0,1,1,2,2,3,3,4,5,6][Math.floor(Math.random()*12)])
 if(b.dry>=6)b.cards=[0,0,0]
 if(b.coach===0)b.cards=[3,3,0]
 spinCards(b)
}
function spinCards(b){
 b.phase='spin';b.delay=.73;b.used++;b.opened=0
 game.querySelector('.gain').classList.remove('show')
 game.querySelectorAll('.reel').forEach((el,i)=>{
  el.getAnimations().forEach(a=>a.cancel())
  el.className='reel back'
  if(!p.reduce)el.animate([{transform:'rotateY(0)'},{transform:'rotateY(90deg)',offset:.5},{transform:'rotateY(0) scale(1.05)',offset:.88},{transform:'none'}],{duration:420,delay:i*140})
  el.innerHTML=cardBack
 })
 strikeLog(b.online?aircraftNames()[b.target]+' · ×'+b.mult:'×'+b.mult+' ⚡')
 tone(320,.2,.04,780);paintStrike(b)
}
function revealCards(b){
 const values=['+63','+1','+1','+'+3*b.mult,'+'+7*b.mult,'+5','+63']
 while(b.opened<3&&b.delay<=.52-.14*b.opened){
  const i=b.opened++,el=game.querySelectorAll('.reel')[i],sym=b.cards[i]
  el.className='reel symbol'+sym
  el.setAttribute('aria-label',cardNames()[sym])
  el.innerHTML=b.online?'<small>'+cardNames()[sym]+'</small>'+symbolArt(sym)+'<b>'+values[sym]+'</b>':symbolArt(sym)
  tone(400+i*160,.12,.038,630+i*160)
 }
}
// Matching cards slide onto one another, like a stack of the same supply.
function mergeCards(b){
 const reels=[...game.querySelectorAll('.reel')],groups=[]
 b.cards.forEach((sym,i)=>{const g=groups.find(g=>b.cards[g[0]]===sym);g?g.push(i):groups.push([i])})
 for(const g of groups){
  if(g.length<2)continue
  const anchor=g.length===3?1:g[0],to=reels[anchor].getBoundingClientRect()
  tone(g.length===3?660:520,g.length===3?.4:.2,.06,g.length===3?1320:900);buzz(g.length===3?[30,30,60]:20)
  g.forEach((i,k)=>{
   reels[i].classList.add('merged')
   if(i===anchor||p.reduce)return
   const from=reels[i].getBoundingClientRect(),dx=to.left-from.left+(k-1)*to.width*.12
   reels[i].animate([{transform:'none'},{transform:'translateX('+dx+'px) rotate('+(i<anchor?-4:4)+'deg)'}],{duration:260,easing:'cubic-bezier(.3,1.4,.6,1)',fill:'forwards'})
  })
 }
}
function cardGains(b){
 const count=i=>b.cards.filter(n=>n===i).length,pay=i=>cardPay[i]*comboPay[count(i)]*b.mult
 return {count,pts:(b.mult+pay(0)+pay(6))*dmgMul(),cash:pay(3)+pay(4),energy:pay(5)}
}
function resolveStrike(b){
 if(b.online)return resolveDuel(b)
 const g=cardGains(b),count=g.count,pts=Math.round(g.pts),cash=Math.round(g.cash),energy=Math.round(g.energy)
 b.shields=Math.min(3,b.shields+count(1))
 b.energy=Math.min(energyMax()*2,b.energy+energy)
 b.luck+=count(2)===3?6:count(2)
 b.pts+=pts;b.loot+=cash;p.cash+=cash
 const bonus=count(0)===3||b.luck>=6
 if(b.luck>=6)b.luck-=6
 countCards(b,pts)
 mergeCards(b)
 const gain=game.querySelector('.gain')
 gain.innerHTML='<b>+'+fmt(pts)+' ≫</b>'+(cash?'<b>+'+fmt(cash)+' '+art(2)+'</b>':'')+(energy?'<b>+'+energy+' '+bolt+'</b>':'')+(count(1)?'<b>+'+count(1)+' '+shieldIcon+'</b>':'')
 gain.classList.add('show')
 if(!p.reduce)gain.animate([{transform:'scale(.6)',opacity:0},{transform:'scale(1.08)',opacity:1,offset:.6},{transform:'none'}],{duration:280})
 const src=game.querySelectorAll('.blueTeam')[1]
 tracers(src,game.querySelectorAll('.hostile')[b.target],'+'+pts+' ≫')
 tone(160,.35,.08,35);buzz(Math.min(60,20+pts))
 strikeLog(new Set(b.cards).size===1?tr('Triple !','Triple!','¡Triple!'):new Set(b.cards).size===2?tr('Paire','Pair','Pareja'):'')
 b.phase='impact';b.delay=.44
 if(b.coach!=null&&!p.coached){b.coach++;coach(b)}
 if(bonus&&teamPts(b)<b.goal){
  b.phase='arming';b.delay=.64;b.dry=0;b.hold=0;b.auto=false
 }
 paintStrike(b)
}
function resolveDuel(b){
 const count=i=>b.cards.filter(n=>n===i).length
 const extra=(count(3)*3+count(4)*7)*b.mult
 const damage=b.networkHit,bonus=b.networkBonus
 countCards(b,damage)
 mergeCards(b)
 const src=game.querySelectorAll('.blueTeam')[b.turn%3]
 tracers(src,game.querySelector('.locked'),damage?'−'+damage:shieldText(),!damage)
 tone(160,.35,.08,35);buzz(damage?45:20)
 strikeLog((damage?'−'+fmt(damage)+' '+t('PV')+(b.target===b.turn%3?' · +25 %':''):shieldText())+(extra?'　+'+(b.loot-b.beforeLoot)+' '+cardNames()[3]:''))
 b.phase='impact';b.delay=.44
 if(bonus&&b.red>0){
  b.phase='arming';b.delay=.64;b.dry=0;b.hold=0;b.auto=false
 }
 paintStrike(b)
}
function droneStage(b){
 b.phase='bonus';b.delay=7.5;b.hits=0;b.shots=[];b.auto=false;b.hold=0
 const scene=document.createElement('div')
 scene.className='intercept'
 scene.innerHTML=`<h2>${tr('Attaque bonus','Bonus attack','Ataque extra')} · ${aircraftNames()[b.target]}</h2><progress max="7.5" value="7.5"></progress>
 <p></p><div class="droneRig"><button data-do="burst" disabled aria-label="${strikeTitle()}"></button>
 ${[0,1,2].map(n=>`<button data-do="scope ${n}" aria-label="${n+1}">${radar}</button>`).join('')}
 ${aircraft(b.target)}<i class="dome">${shieldIcon}</i></div>
 <strong>0</strong><small class="raidStatus"></small><div class="receipt"></div>`
 game.append(scene)
 guardWindow(b)
}
function guardWindow(b){
 const ms=Math.floor((7.5-b.delay)*1000)
 const left=ms>=2000&&ms<3200?3200-ms:ms>=5000&&ms<6000?6000-ms:0
 const rig=game.querySelector('.droneRig')
 b.cover=left>0
 rig.classList.toggle('protectedUnit',b.cover)
 rig.querySelectorAll('button').forEach((el,i)=>el.disabled=b.cover||(!i&&b.hits<3))
 const line=b.cover?shieldText()+' · '+(left/1000).toFixed(1)+' s':b.hits<3?tr('Touche les trois viseurs','Hit all three sights','Toca las tres miras')+' · '+b.hits+'/3':tr('Tire en rafale !','Keep firing!','¡Sigue disparando!')
 const label=game.querySelector('.raidStatus')
 const status=tr('Impacts','Hits','Impactos')+' '+b.hits+'/15 · '+(b.delay).toFixed(1)+' s'
 if(label.textContent!==status)label.textContent=status
 const el=game.querySelector('.intercept p')
 if(el.textContent!==line)el.textContent=line
}
function droneAction(a,i){
 const b=battle
 if(!b?.strike||b.paused)return
 if(a==='claimStrike'&&b.phase==='receipt'){
  if(b.online)return sendAir(b,{turn:b.turn,action:'collect',shots:b.shots})
  b.loot+=b.bonusCash;p.cash+=b.bonusCash;b.pts+=b.bonusDamage
  finishRaid(b);return
 }
 if(b.phase!=='bonus'||b.cover||b.delay<=0)return
 const ms=Math.floor((7.5-b.delay)*1000)
 if(ms-(b.shots.at(-1)?.[0]??-75)<75)return
 const rig=game.querySelector('.droneRig')
 if(a==='scope'){
  const scope=rig.querySelectorAll('button')[i+1]
  if(!scope||scope.hidden||scope.disabled)return
  scope.hidden=true
 }else if(a!=='burst'||rig.firstChild.disabled)return
 b.shots.push([ms,a==='scope'?i:3]);b.hits++
 guardWindow(b)
 game.querySelector('.intercept strong').textContent='+'+fmt(b.online?55*b.hits:bonusPts(b))+(b.online?'':' ≫')
 if(!p.reduce)rig.animate([{scale:1.04,filter:'brightness(1.7)'},{scale:1}],{duration:130})
 tracers(rig,rig,'')
 tone(210,.12,.06,40)
 if(b.hits===15)droneReceipt(b)
}
const bonusPts=b=>Math.round(b.hits*b.goal*.025*raidMul())
function droneReceipt(b){
 b.phase='receipt';b.bonusDamage=b.online?b.hits*55:bonusPts(b);b.bonusCash=b.online?Math.min(120-b.loot,b.hits*4):b.hits*4
 const scene=game.querySelector('.intercept')
 scene.querySelector('.raidStatus').textContent=b.online?tr('Butin sous réserve de victoire','Win to keep the loot','Gana para conservar el botín'):tr('Butin versé tout de suite','Loot paid at once','Botín pagado al instante')
 scene.querySelector('.droneRig').classList.remove('protectedUnit')
 scene.querySelectorAll('.droneRig button').forEach(btn=>btn.disabled=true)
 scene.querySelector('p').textContent=aircraftNames()[b.target]+(b.online?' · −'+b.bonusDamage+' '+t('PV'):' · +'+b.bonusDamage+' ≫')
 scene.querySelector('.receipt').innerHTML=act(tr('Collecter','Collect','Recoger')+'　+'+b.bonusCash+art(2),'claimStrike')
}
function finishRaid(b){
 b.raidHits=(b.raidHits||0)+b.hits
 game.querySelector('.intercept')?.remove()
 b.phase='ready';b.delay=.4;b.retaliate=4
 b.target=(b.turn+1)%3
 strikeLog((b.online?'−'+b.bonusDamage+' '+t('PV'):'+'+b.bonusDamage+' ≫')+' · +'+b.bonusCash+' '+cardNames()[3])
 paintStrike(b)
}
function retaliation(b,damage,i){
 tracers(game.querySelectorAll('.hostile')[i],game.querySelectorAll('.blueTeam')[1],damage?(typeof damage==='string'?damage:'−'+damage):shieldText(),!damage)
 tone(200,.26,.04,70);buzz(35)
}
function strikeFrame(b,now){
 if(battle!==b)return
 const dt=Math.max(0,Math.min(.25,(now-b.last)/1000))
 b.last=now
 if(!b.paused){
  b.delay-=dt
  if(b.phase==='bonus'){
   game.querySelector('.intercept progress').value=Math.max(0,b.delay)
   if(b.delay<=0)droneReceipt(b)
   else guardWindow(b)
  }else if(b.phase==='receipt'){
   if(b.online&&b.collectIn<=0)droneAction('claimStrike')
  }else if(b.phase!=='waiting'){
   const old=Math.floor(b.energy)
   if(!b.online){
    b.elapsed+=dt
    b.retaliate-=dt
    if(b.energy<energyMax())b.energy=Math.min(energyMax(),b.energy+dt*energyRegen())
   }
   if(b.hold>0){b.hold-=dt;if(b.hold<=0)b.beginAuto()}
   if(b.phase==='spin'){
    revealCards(b)
    if(b.delay<=0)resolveStrike(b)
   }else if(b.phase==='impact'&&b.delay<=0){
    b.phase='ready';b.delay=.26
    if(b.online&&(b.target===b.turn%3||b.auto))b.target=(b.turn+1)%3
    paintStrike(b)
   }else if(b.phase==='arming'&&b.delay<=0)droneStage(b)
   else if(b.phase==='ready'&&b.auto&&b.delay<=0&&b.energy>=b.mult)strikeTap(b,true)
   if(!b.online&&b.retaliate<=0&&b.phase!=='bonus'){
    b.retaliate=b.foeRate
    const gain=b.shields?0:b.foeGain
    if(b.shields)b.shields--
    b.foe=Math.min(b.goal,b.foe+gain);b.ally+=b.foeGain*.2
    retaliation(b,gain?'+'+Math.round(gain)+' «':'',(b.turn+2)%3)
    paintStrike(b)
   }
   if(!b.online&&(old!==Math.floor(b.energy)||Math.floor(b.elapsed)!==Math.floor(b.elapsed-dt)))paintStrike(b)
   const ahead=!b.online&&teamPts(b)>=b.goal&&b.phase!=='arming'
   if(ahead&&b.wave<b.waves){
    b.wave++;b.pts=0;b.ally=0;b.foe=0;b.shields=Math.min(3,b.shields+1)
    strikeLog('🚩 '+tr('Secteur','Sector','Sector')+' '+b.wave+'/'+b.waves);tone(420,.5,.09,840);buzz([60,40,100]);paintStrike(b)
   }else if(!b.online&&(ahead||b.foe>=b.goal||b.elapsed>=b.maxTime)){
    const won=ahead||b.elapsed>=b.maxTime&&b.wave===b.waves&&teamPts(b)>b.foe
    b.mode==='training'?settleTraining(b,won):settleRival(b,won)
    return
   }
  }
 }
 requestAnimationFrame(time=>strikeFrame(b,time))
}
