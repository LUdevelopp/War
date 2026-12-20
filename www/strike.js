// Frost campaign. All input and timers belong to the current battle.
const strikeHelp=()=>tr(
 'Attaque pour retourner trois cartes. Maintiens pour jouer en auto, puis touche pour arrêter. Les viseurs frappent, les boucliers protègent, les billets remplissent le butin. Trois viseurs ou six trèfles déclenchent le drone. Élimine les rouges avant la fin.',
 'Attack to flip three cards. Hold for auto, tap to stop. Sights hit, shields protect, bills add loot. Three sights or six clovers trigger the drone. Eliminate red before time runs out.',
 'Ataca para revelar tres cartas. Mantén para jugar en automático y toca para detener. Las miras disparan, los escudos protegen y los billetes dan botín. Tres miras o seis tréboles activan el dron. Elimina al equipo rojo antes del final.')
const strikeTitle=()=>tr('Attaquer','Attack','Atacar')
const radar='<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="6"><circle cx="50" cy="50" r="36"/><path d="M50 1V32M50 68V99M1 50H32M68 50H99"/><circle cx="50" cy="50" r="5" fill="#ffb628" stroke="none"/></svg>'
const shieldIcon='<svg viewBox="0 0 100 100"><path d="M50 6L90 19Q94 69 50 95Q6 69 10 19Z" fill="#d3e6fc" stroke="#384c70" stroke-width="5"/><path d="M50 15L80 25Q82 62 50 84Z" fill="#819fc9"/></svg>'
const cloverIcon='<svg viewBox="0 0 100 100" fill="#9affe4" stroke="#13674e" stroke-width="2"><path d="M48 50Q65 67 34 95" stroke-width="7" fill="none"/>'+[0,90,180,270].map(n=>'<path transform="rotate('+n+' 50 50)" d="M50 50C-8 9 44 -2 50 13C59 -4 108 11 50 50Z"/>').join('')+'</svg>'
const symbolArt=i=>[radar,shieldIcon,cloverIcon,art(2),art(6)][i]
const strikeLimit=i=>1350+i*290
function strikeBrief(){
 show(sectors[selected],'<div class="snowBrief">'+tr('Front polaire','Polar front','Frente polar')+' · '+(selected+1)+'</div><p>'+strikeHelp()+'</p><small>'+tr('Énergie de combat gratuite. Le multiplicateur augmente les dégâts et le coût.','Free battle energy. Higher multipliers increase damage and cost.','Energía de combate gratis. El multiplicador aumenta daño y coste.')+'</small><p class="balance">'+t('Victoire')+'　'+art(1)+fmt(prize(selected))+'　'+art(2)+fmt(prize(selected))+'</p>'+act(t('Au combat !'),'start'))
}
function startStrike(){
 const b=battle={strike:true,phase:'ready',paused:false,auto:false,last:performance.now(),elapsed:0,turn:0,energy:50,mult:1,used:3,
  blue:1350+hq(p.lv[0]),red:strikeLimit(selected),shields:0,luck:0,dry:0,loot:0,delay:0,retaliate:4,target:1}
 const team=(foe,i,name,icon)=>`<button class="columnUnit ${foe?'hostile':'blueTeam'}" ${foe?'data-do="aim '+i+'"':'disabled'} style="--row:${i}">
 <span>${name}<small></small></span>${icon===-1?'<i class="uav"></i>':art(icon)}</button>`
 game.innerHTML=`<div class="operation"><div class="snowfield">
 <div class="opsTop"><button class="pause" data-do="pause" aria-label="${t('Pause')}"></button><div>${sectors[selected]}<small id="opTime"></small></div><div class="battery"></div></div>
 <div class="tug"><div><strong></strong>${t('Secteur')} ${selected+1}<strong></strong></div><div><i></i></div></div>
 <div class="sides">${['Vega',escapeName(),'Atlas'].map((name,i)=>team(false,i,name,[14,13,12][i])).join('')}
 ${['Orion','Viper','Kobra'].map((name,i)=>team(true,i,name,[-1,13,-1][i])).join('')}</div>
 </div><div class="console"><div class="combatReadout"><span></span><span></span><span></span></div>
 <div class="reels">${[0,1,2].map(()=>'<div class="reel">'+radar+'</div>').join('')}</div>
 <div class="dispatchLog" aria-live="polite"></div><div class="firing">
 <div class="luck">${cloverIcon}<small></small></div>
 <button class="trigger"></button>${act('','boost','boost')}</div></div></div>`
 const trigger=game.querySelector('.trigger')
 let held=false
 trigger.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  trigger.setPointerCapture(e.pointerId)
  held=false;b.hold=b.auto?0:0.5
 }
 trigger.onpointercancel=()=>{b.hold=0;held=false}
 trigger.onpointerup=()=>{b.hold=0}
 trigger.oncontextmenu=e=>e.preventDefault()
 trigger.onclick=()=>{if(!held)strikeTap(b);held=false}
 b.beginAuto=()=>{held=true;b.auto=true;strikeTap(b,true)}
 strikeLog(tr('Vise la cible +25 % pour frapper plus fort','Aim at the +25% target for extra damage','Apunta al objetivo +25 % para causar más daño'))
 paintStrike(b)
 requestAnimationFrame(now=>strikeFrame(b,now))
}
function strikeLog(text){game.querySelector('.dispatchLog').textContent=text}
function paintStrike(b){
 const time=Math.max(0,Math.ceil(90-b.elapsed))
 game.querySelector('#opTime').textContent=Math.floor(time/60)+':'+String(time%60).padStart(2,'0')
 game.querySelector('.battery').textContent='⚡ '+Math.floor(b.energy)+'/50'
 game.querySelectorAll('.tug strong').forEach((el,i)=>el.textContent=fmt(i?b.red:b.blue))
 game.querySelector('.tug i').style.width=100*b.blue/(b.blue+b.red||1)+'%'
 game.querySelectorAll('.columnUnit').forEach((el,j)=>{
  el.querySelector('small').textContent=(j<3?'» ':'« ')+Math.round((j<3?b.blue:b.red)*[.3,.45,.25][j%3])
  el.classList.toggle('weak',j===3+(b.turn+(b.phase==='spin'?0:1))%3)
  el.classList.toggle('locked',j===3+b.target)
 })
 const stats=game.querySelectorAll('.combatReadout span')
 stats[0].innerHTML=shieldIcon+' '+b.shields+'/3'
 stats[1].textContent=tr('Assaut','Strike','Asalto')+' '+b.turn
 stats[2].innerHTML=art(2)+' +'+b.loot
 game.querySelector('.luck small').textContent=b.luck+'/6'
 game.querySelector('.boost').textContent='×'+b.mult+' ⚡'
 const trigger=game.querySelector('.trigger')
 trigger.disabled=b.phase==='arming'||b.phase==='bonus'||b.phase==='receipt'
 game.querySelector('.boost').disabled=b.phase!=='ready'
 trigger.innerHTML=(b.auto?tr('Arrêter','Stop','Parar'):strikeTitle())+'<small>'+(b.auto?'AUTO':tr('Maintenir pour Auto','Hold for Auto','Mantén para Auto'))+'</small>'
}
function strikeTap(b,automatic=false){
 if(!b?.strike||b!==battle||b.paused)return
 if(b.auto&&!automatic){b.auto=false;b.hold=0;paintStrike(b);return}
 if(b.phase!=='ready')return
 if(b.energy<b.mult){
  if(!automatic)b.auto=false
  strikeLog(tr('Recharge en cours','Recharging','Recargando'));paintStrike(b);return
 }
 b.energy-=b.mult;b.turn++;b.phase='spin';b.delay=.64;b.dry++
 b.cards=Array.from({length:3},()=>[0,0,0,1,1,2,2,3,3,4][Math.floor(Math.random()*10)])
 if(b.dry>=6)b.cards=[0,0,0]
 game.querySelectorAll('.reel').forEach((el,i)=>{
  el.className='reel'
  if(!p.reduce)el.animate([{transform:'rotateX(0deg)'},{transform:'rotateX(360deg)'}],{duration:420+i*100})
  el.innerHTML=radar
 })
 tone(320,.2,.04,780);paintStrike(b)
}
function resolveStrike(b){
 const count=i=>b.cards.filter(n=>n===i).length
 const hit=count(0),extra=(count(3)*3+count(4)*7)*b.mult
 b.shields=Math.min(3,b.shields+count(1))
 b.luck+=count(2);b.loot=Math.min(120,b.loot+extra)
 const damage=Math.round((34+hit*63+(hit===2?38:0))*(1+upgrades()*.018)*Math.sqrt(b.mult)*(b.target===b.turn%3?1.25:1))
 b.red=Math.max(0,b.red-damage)
 game.querySelectorAll('.reel').forEach((el,i)=>{
  el.className='reel symbol'+b.cards[i];el.innerHTML=symbolArt(b.cards[i])
 })
 if(!p.reduce)game.querySelector('.locked').animate([{filter:'brightness(3)'},{transform:'translateX(7px)'},{filter:'none'}],{duration:360})
 tone(160,.35,.08,35)
 strikeLog('−'+fmt(damage)+' '+t('PV')+(b.target===b.turn%3?' · +25 %':''))
 b.phase='ready';b.delay=.63
 if((hit===3||b.luck>=6)&&b.red>0){
  if(b.luck>=6)b.luck-=6
  b.phase='arming';b.delay=.65;b.dry=0;b.hold=0;b.auto=false
 }
 paintStrike(b)
}
function droneStage(b){
 b.phase='bonus';b.delay=6;b.hits=0
 const scene=document.createElement('div')
 scene.className='intercept'
 scene.innerHTML=`<h2>${tr('Attaque bonus','Bonus attack','Ataque extra')}</h2><progress max="6" value="6"></progress>
 <p>${tr('Touche les trois viseurs puis tire à répétition !','Hit all three sights, then keep firing!','¡Toca las tres miras y sigue disparando!')}</p>
 <div class="droneRig"><button data-do="burst" disabled aria-label="${strikeTitle()}"></button>
 ${[0,1,2].map(n=>`<button data-do="scope ${n}" aria-label="${n+1}">${radar}</button>`).join('')}</div>
 <strong>0</strong><div class="receipt"></div>`
 game.append(scene)
}
function droneAction(a,i){
 const b=battle
 if(!b?.strike||b.paused)return
 if(a==='claimStrike'&&b.phase==='receipt'){
  b.loot+=b.bonusCash;b.red=Math.max(0,b.red-b.bonusDamage)
  game.querySelector('.intercept').remove()
  b.phase='ready';b.delay=.4;b.retaliate=4
  paintStrike(b);return
 }
 if(b.phase!=='bonus')return
 const rig=game.querySelector('.droneRig')
 if(a==='scope'){
  const scope=rig.querySelectorAll('button')[i+1]
  if(!scope||scope.hidden)return
  scope.hidden=true
  if(rig.querySelectorAll('[hidden]').length===3)rig.firstChild.disabled=false
 }else if(a!=='burst'||rig.firstChild.disabled)return
 b.hits++
 game.querySelector('.intercept strong').textContent='+'+fmt(55*b.hits)
 if(!p.reduce)rig.animate([{scale:1.04,filter:'brightness(1.7)'},{scale:1}],{duration:130})
 tone(210,.12,.06,40)
 if(b.hits===15)droneReceipt(b)
}
function droneReceipt(b){
 b.phase='receipt';b.bonusDamage=b.hits*55;b.bonusCash=Math.min(120-b.loot,b.hits*4)
 const scene=game.querySelector('.intercept')
 scene.querySelectorAll('.droneRig button').forEach(btn=>btn.disabled=true)
 scene.querySelector('p').textContent=['Orion','Viper','Kobra'][b.target]+' · −'+b.bonusDamage+' '+t('PV')
 scene.querySelector('.receipt').innerHTML=act(tr('Collecter','Collect','Recoger')+'　+'+b.bonusCash+art(2),'claimStrike')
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
  }else if(b.phase!=='receipt'){
   b.elapsed+=dt;b.retaliate-=dt
   const old=Math.floor(b.energy)
   b.energy=Math.min(50,b.energy+dt*1.6)
   if(b.hold>0){b.hold-=dt;if(b.hold<=0)b.beginAuto()}
   if(b.phase==='spin'&&b.delay<=0)resolveStrike(b)
   else if(b.phase==='arming'&&b.delay<=0)droneStage(b)
   else if(b.phase==='ready'&&b.auto&&b.delay<=0&&b.energy>=b.mult)strikeTap(b,true)
   if(b.retaliate<=0&&b.red>0&&b.phase!=='bonus'){
    b.retaliate=3.5
    if(b.shields)b.shields--
    else b.blue=Math.max(0,b.blue-180-selected*28)
    paintStrike(b)
   }
   if(old!==Math.floor(b.energy)||Math.floor(b.elapsed)!==Math.floor(b.elapsed-dt))paintStrike(b)
   if(!b.red||!b.blue||b.elapsed>=90){
    const won=b.red===0
    if(won)p.cash+=b.loot
    settleCampaign(b,won);return
   }
  }
 }
 requestAnimationFrame(time=>strikeFrame(b,time))
}
