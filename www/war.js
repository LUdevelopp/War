// Sector war: two teams fight for 11 snowy sectors during 7 days. The other
// players are simulated on this device; the war, energy and feed are saved locally.
const WAR_DAY=86400000,WAR_SECTORS=11
const allyNames=['Joseph','Laurent','Anton','Maëlle','Yanis','Inès','Hugo','Lina']
const foeNames=['Ernest','Sebastian','Viktor','Olga','Bruno','Ivana','Kurt','Nadia']
const sectorPos=[[18,16],[50,11],[82,17],[30,33],[66,31],[14,50],[50,49],[86,50],[30,68],[70,67],[50,85]]
const nearSectors=i=>sectorPos.map((q,j)=>j!==i&&Math.hypot(q[0]-sectorPos[i][0],(q[1]-sectorPos[i][1])*1.6)<42?j:-1).filter(j=>j>=0)
const canAttack=(w,i)=>w.sectors[i].owner==='blue'||!w.sectors.some(s=>s.owner==='blue')||nearSectors(i).some(j=>w.sectors[j].owner==='blue')
const warCards=()=>[tr('Billets','Cash','Billetes'),tr('Soins','Medkit','Botiquín'),tr('Bouclier','Shield','Escudo'),tr('Trèfle','Clover','Trébol'),tr('Domination','Domination','Dominación')]
const warDeck=[0,0,0,1,1,2,2,3,3,4,4,4]
const warMults=[1,2,3,5,10]
const medalGoals=[3,5,7]
let warScreen=false,wf=null
const teamCrest=red=>`<span class="wCrest ${red?'redCrest':'blueCrest'}">${red?'🦅':'🐺'}</span>`
const medkit='<svg viewBox="0 0 100 100"><rect x="8" y="22" width="84" height="64" rx="12" fill="#f4f6fb" stroke="#9aa6b8" stroke-width="4"/><path d="M36 22V12H64V22" fill="none" stroke="#9aa6b8" stroke-width="6"/><path d="M41 36H59V47H70V61H59V72H41V61H30V47H41Z" fill="#e3263b"/></svg>'
const arrowsIcon='<svg viewBox="0 0 100 100"><path fill="#2fa8ff" stroke="#dff4ff" stroke-width="4" d="M6 18H30L56 50L30 82H6L32 50Z M44 18H68L94 50L68 82H44L70 50Z"/></svg>'
const warArt=i=>[art(2),medkit,shieldIcon,cloverIcon,arrowsIcon][i]
const warEndText=w=>new Date(w.end).toLocaleString(p.lang,{day:'numeric',month:'short'}).toUpperCase()+' '+new Date(w.end).toLocaleTimeString(p.lang,{hour:'2-digit',minute:'2-digit'})
function newWar(){
 const end=new Date(Date.now()+7*WAR_DAY);end.setHours(18,0,0,0)
 const sectors=Array.from({length:WAR_SECTORS},(_,i)=>{
  const side=[3,0,1,5].includes(i)?'blue':[4,7,9,10].includes(i)?'red':'grey'
  const a=side==='grey'?0:4+Math.floor(Math.random()*20),b=side==='grey'?0:Math.floor(a*Math.random()*.8)
  return {owner:side,blue:side==='red'?b:a,red:side==='red'?a:b,bName:allyNames[i%8],rName:foeNames[(i*3)%8],shield:0,me:0}
 })
 p.war={start:Date.now(),end:end.getTime(),last:Date.now(),days:0,wins:0,medals:[],sectors,feed:[],giftAt:Date.now()+300000,luck:0}
 save()
}
const warDay=w=>Math.min(7,1+Math.floor((Math.min(Date.now(),w.end)-w.start)/WAR_DAY))
const ownerOf=s=>s.blue>s.red?'blue':s.red>s.blue?'red':s.blue?s.owner:'grey'
const warCount=(w,side)=>w.sectors.filter(s=>s.owner===side).length
const warEnergy=()=>energyNow()
function feedPush(w,entry){w.feed.unshift({t:Date.now(),...entry});w.feed.length=Math.min(w.feed.length,40)}
// Other players act every 20 minutes while the war runs; each day the team holding more sectors wins it.
function warTick(){
 const w=p.war
 const steps=Math.min(72,Math.floor((Math.min(Date.now(),w.end)-w.last)/1200000))
 for(let n=0;n<steps;n++){
  w.last+=1200000
  const red=Math.random()<.52,side=red?'red':'blue',names=red?foeNames:allyNames
  const who=names[Math.floor(Math.random()*8)],i=Math.floor(Math.random()*WAR_SECTORS),s=w.sectors[i]
  const pts=2+Math.floor(Math.random()*28)
  if(s.owner===side){s[side]+=pts;continue}
  if(red&&s.shield){s.shield--;feedPush(w,{side,who,verb:'blocked',sector:i,b:s.blue,r:s.red});continue}
  s[side]+=pts;s[red?'rName':'bName']=who
  const before=s.owner;s.owner=ownerOf(s)
  feedPush(w,{side,who,verb:s.owner===side&&before!==side?'capture':'fail',sector:i,b:s.blue,r:s.red})
 }
 const days=Math.min(7,Math.floor((Math.min(Date.now(),w.end)-w.start)/WAR_DAY)+(Date.now()>=w.end?1:0))
 while(w.days<days){
  w.days++
  const won=warCount(w,'blue')>warCount(w,'red')
  if(won)w.wins++
  feedPush(w,{side:won?'blue':'red',verb:'day',day:w.days})
 }
 save()
}
function topBar(shields){
 return `<div class="wTop"><span>⭐ ${level()}</span><span class="wCash">${art(2)} <b>${fmt(p.cash)}</b></span><span>${art(1)} ${fmt(p.gold)}</span>
 <span class="wEnergy" data-do="refill" role="button">⚡ <b>${Math.floor(warEnergy())}</b>/${energyMax()}</span><span>${shieldIcon} ${shields}</span></div>`
}
function warHeader(w){
 return `<div class="wHead"><button class="wBack" data-do="war ${wf?'map':'home'}" aria-label="${tr('Retour','Back','Volver')}">↩</button>
 <div class="wTeams">${teamCrest(false)}<b>${warCount(w,'blue')}</b><div><small>${tr('JOUR','DAY','DÍA')} ${warDay(w)}/7</small><strong>🕒 ${warEndText(w)}</strong></div><b>${warCount(w,'red')}</b>${teamCrest(true)}</div></div>`
}
function feedLine(e){
 const name=['SECTEUR ','SECTOR ','SECTOR '][['fr','en','es'].indexOf(p.lang)]+(e.sector+1)
 const text=e.verb==='day'?(e.side==='blue'?tr('Ton équipe remporte le jour ','Your team wins day ','Tu equipo gana el día '):tr('L’ennemi remporte le jour ','The enemy wins day ','El enemigo gana el día '))+e.day
  :e.verb==='gift'?tr('Tu as envoyé 10 ⚡ à ','You sent 10 ⚡ to ','Enviaste 10 ⚡ a ')+e.who
  :e.who+(e.verb==='capture'?tr(' attaque et capture le ',' attacks and captures ',' ataca y captura el '):e.verb==='support'?tr(' soutient le ',' supports ',' apoya el '):e.verb==='blocked'?tr(' est bloqué par un bouclier au ',' is blocked by a shield at ',' es bloqueado por un escudo en el '):tr(' attaque et échoue à capturer le ',' attacks and fails to capture ',' ataca y no captura el '))+name
 return `<li class="${e.side}"><span class="wFlag">⚑</span><span>${text}</span>${e.b!=null?`<small>${fmt(e.b)} » « ${fmt(e.r)}</small>`:''}</li>`
}
function medalBar(w){
 const kinds=[tr('Bronze','Bronze','Bronce'),tr('Argent','Silver','Plata'),tr('Or','Gold','Oro')]
 return `<div class="wMedals"><div>${tr('Victoires','Wins','Victorias')} ${w.wins}/7<div class="wProg"><i style="width:${100*w.wins/7}%"></i>${medalGoals.map((g,k)=>`<em style="left:${100*g/7}%" class="m${k}${w.wins>=g?' got':''}">●</em>`).join('')}</div></div>
 ${medalGoals.map((g,k)=>w.wins>=g&&!w.medals.includes(k)?act('🏅 '+kinds[k],'war medal'+k,'action wMedal m'+k):'').join('')}</div>`
}
function warMap(){
 if(!p.war||p.war.done)newWar()
 const w=p.war
 warTick()
 if(Date.now()>=w.end)return warOver()
 panel.close();battle=null;wf=null;warScreen=true
 game.innerHTML=`<div class="warMap">${topBar(w.sectors.reduce((n,s)=>n+s.shield,0))}${warHeader(w)}
 <div class="region">${w.sectors.map((s,i)=>`<button class="wSec ${s.owner}${canAttack(w,i)?'':' far'}" style="--x:${sectorPos[i][0]}%;--y:${sectorPos[i][1]}%" data-do="war sector${i}"><b>${i+1}</b><small>» ${fmt(s.blue)} · ${fmt(s.red)} «</small>${s.shield?'<i>'+shieldIcon+'</i>':''}</button>`).join('')}</div>
 ${medalBar(w)}
 <ul class="wFeed">${w.feed.slice(0,6).map(feedLine).join('')||'<li>'+tr('La guerre commence !','The war begins!','¡Comienza la guerra!')+'</li>'}</ul>
 <div class="wLinks">${act('📜 '+tr('Fil de guerre','War feed','Crónica de guerra'),'war feed','link')}${act('💬 '+tr('Tchat d’équipe','Team chat','Chat de equipo'),'war chat','link')}</div></div>`
}
function sectorSheet(i){
 const w=p.war,s=w.sectors[i],ours=s.owner==='blue'
 show(['SECTEUR ','SECTOR ','SECTOR '][['fr','en','es'].indexOf(p.lang)]+(i+1),
 `<div class="sheet ${s.owner}"><div class="dom"><b>» ${fmt(s.blue)}</b><div><i style="width:${100*s.blue/(s.blue+s.red||2)}%"></i></div><b>${fmt(s.red)} «</b></div>
 <p>${s.owner==='grey'?tr('Secteur neutre','Neutral sector','Sector neutral'):ours?tr('Tenu par ton équipe','Held by your team','En manos de tu equipo'):tr('Tenu par l’ennemi','Held by the enemy','En manos del enemigo')} · ${tr('Ta part','Your share','Tu parte')} » ${fmt(s.me)}</p></div>`+
 (canAttack(w,i)?act(ours?'🛡️ '+tr('SOUTENIR','SUPPORT','APOYAR'):'⚔️ '+tr('ATTAQUER','ATTACK','ATACAR'),'war fight'+i):'<p class="wLocked">🔒 '+tr('Trop loin : capture d’abord un secteur voisin','Too far: first capture a neighbouring sector','Demasiado lejos: captura primero un sector vecino')+'</p>')+act(tr('Fermer','Close','Cerrar'),'close','action dark'))
}
function warFeed(){
 show(tr('Fil de guerre','War feed','Crónica de guerra'),medalBar(p.war)+'<ul class="wFeed full">'+p.war.feed.map(feedLine).join('')+'</ul>')
}
const warPrize=w=>w.wins>=4?[1000+w.wins*150,10]:[250+w.wins*100,0]
function warOver(){
 const w=p.war,won=w.wins>=4,[gold,gem]=warPrize(w)
 warScreen=false;wf=null
 if(!w.paid){w.paid=true;p.gold+=gold;p.gem+=gem;p.medals=(p.medals||0)+(won?3:0);save()}
 show(won?tr('Guerre gagnée !','War won!','¡Guerra ganada!'):tr('Guerre terminée','War over','Guerra terminada'),
 '<p>'+tr('Jours gagnés','Days won','Días ganados')+' : '+w.wins+'/7</p><p class="balance">+'+fmt(gold)+' '+art(1)+(gem?'　+'+gem+' '+art(3):'')+(won?'　🎖️ +3':'')+'</p>'+medalBar(w)+act(tr('Nouvelle guerre','New war','Nueva guerra'),'war new'))
}
// Sector battle: three cards per attack, matching symbols pay more.
function warFight(i){
 const w=p.war,s=w.sectors[i]
 panel.close();warScreen=true
 wf={i,mode:s.owner==='blue'?'support':'attack',mult:wf?.mult||1,phase:'ready',auto:false,cards:[0,0,0],shown:0}
 const plate=(red,name,score,portrait)=>`<div class="rig ${red?'red':'blue'}"><div class="tag">${portrait}<span>${name}<small>${red?'« ':'» '}<b>${fmt(score)}</b></small></span></div>${art(13)}</div>`
 game.innerHTML=`<div class="warFight">${topBar(s.shield)}${warHeader(w)}
 <div class="dom big"><b class="bScore">» ${fmt(s.blue)}</b><span>${['SECTEUR ','SECTOR ','SECTOR '][['fr','en','es'].indexOf(p.lang)]}${i+1}</span><b class="rScore">${fmt(s.red)} «</b><div class="domBar"><i></i><u>▼</u></div></div>
 <div class="snowField"><i class="wTrack t1"></i><i class="wTrack t2"></i><span class="flagPole">🚩</span><span class="hedge">✕</span><span class="hedge h2">✕</span><span class="snowman">⛄</span>
 ${plate(false,escapeName(),s.me,art(0))}${plate(true,s.rName,s.red,'<i class="foeFace">'+s.rName[0]+'</i>')}
 <div class="wGain"></div><div class="captured"></div></div>
 <div class="wCards">${[0,1,2].map(n=>`<div class="wCard" style="--n:${n}"><div class="inner"><div class="face wBackFace"><b>SHADOW<br>WAR</b></div><div class="face wFrontFace"></div></div></div>`).join('')}</div>
 <div class="wControls"><button class="luckBtn" data-do="war luck" aria-label="${warCards()[3]}">${cloverIcon}<small>${w.luck}/50</small></button>
 <button class="wAttack"></button><button class="wMult" data-do="war mult"></button></div></div>`
 const btn=game.querySelector('.wAttack')
 let hold=null,held=false
 btn.onpointerdown=e=>{if(!e.isPrimary)return;held=false;clearTimeout(hold);hold=setTimeout(()=>{held=true;wf.auto=true;paintFight();warAttack()},500)}
 btn.onpointerup=btn.onpointercancel=()=>clearTimeout(hold)
 btn.oncontextmenu=e=>e.preventDefault()
 btn.onclick=()=>{if(held){held=false;return}if(wf.auto){wf.auto=false;paintFight();return}warAttack()}
 paintFight()
}
function paintFight(){
 if(!wf)return
 const s=p.war.sectors[wf.i]
 game.querySelector('.bScore').textContent='» '+fmt(s.blue)
 game.querySelector('.rScore').textContent=fmt(s.red)+' «'
 game.querySelector('.domBar i').style.width=100*s.blue/(s.blue+s.red||2)+'%'
 game.querySelector('.rig.blue small b').textContent=fmt(s.me)
 game.querySelector('.rig.red small b').textContent=fmt(s.red)
 game.querySelector('.wEnergy b').textContent=Math.floor(warEnergy())
 game.querySelector('.luckBtn small').textContent=p.war.luck+'/50'
 game.querySelector('.wMult').innerHTML='X'+wf.mult+' ⚡'
 const label=wf.mode==='support'?tr('Soutenir','Support','Apoyar'):tr('Attaquer','Attack','Atacar')
 const b=game.querySelector('.wAttack')
 b.innerHTML=(wf.auto?tr('Arrêter','Stop','Parar'):label)+'<small>'+(wf.auto?'AUTO':tr('Maintenir pour Auto','Hold for Auto','Mantén para Auto'))+'</small>'
 b.classList.toggle('busy',wf.phase!=='ready')
}
function warAttack(){
 if(!wf||wf.phase!=='ready'||panel.open)return
 if(warEnergy()<wf.mult){
  wf.auto=false;paintFight()
  say(tr('Plus assez d’énergie · baisse le multiplicateur','Not enough energy · lower the multiplier','No hay energía suficiente · baja el multiplicador'));return
 }
 if(p.wEn>=energyMax())p.wEnAt=Date.now()
 p.wEn-=wf.mult;wf.phase='flip'
 wf.cards=[0,1,2].map(()=>warDeck[Math.floor(Math.random()*warDeck.length)])
 const cards=game.querySelectorAll('.wCard')
 game.querySelector('.wGain').classList.remove('show')
 cards.forEach((el,n)=>{
  el.classList.remove('open','match')
  el.querySelector('.wFrontFace').innerHTML=warArt(wf.cards[n])+'<small>'+warCards()[wf.cards[n]]+'</small>'
  setTimeout(()=>{if(!wf)return;el.classList.add('open');tone(380+n*150,.12,.04,620+n*150);buzz(12)},p.reduce?0:120+n*260)
 })
 paintFight()
 setTimeout(warResolve,p.reduce?60:120+3*260+260)
}
function rollCounter(el,from,to,ms=700){
 if(!el)return
 const t0=performance.now()
 const step=now=>{const k=Math.min(1,(now-t0)/ms);el.textContent=fmt(Math.round(from+(to-from)*k));if(k<1)requestAnimationFrame(step)}
 requestAnimationFrame(step)
}
function flyBills(from,to,n){
 if(p.reduce||!from||!to)return
 const a=from.getBoundingClientRect(),b=to.getBoundingClientRect()
 for(let k=0;k<n;k++){
  const e=document.createElement('i');e.className='bill';e.innerHTML=art(2)
  e.style.left=a.left+a.width/2+'px';e.style.top=a.top+a.height/2+'px'
  document.body.append(e)
  e.animate([{transform:'translate(-50%,-50%) scale(1)'},{transform:`translate(calc(${b.left+b.width/2-a.left-a.width/2}px - 50%),calc(${b.top+b.height/2-a.top-a.height/2}px - 50%)) scale(.45)`,opacity:.9}],{duration:620,delay:k*70,easing:'cubic-bezier(.5,0,.8,.6)',fill:'both'}).onfinish=()=>e.remove()
 }
}
function warResolve(){
 if(!wf)return
 const w=p.war,s=w.sectors[wf.i],m=wf.mult,cards=wf.cards
 const count=k=>cards.filter(c=>c===k).length,combo=[0,1,2.5,9]
 const cash=Math.round(8*combo[count(0)]*m)
 const energy=Math.round(combo[count(1)]*m)
 const guard=count(2)
 const luck=[0,5,10,25][count(3)]
 let dom=Math.round((m+2*combo[count(4)]*m)*dmgMul())
 const els=game.querySelectorAll('.wCard')
 cards.forEach((c,n)=>{if(count(c)>1)els[n].classList.add('match')})
 const gain=[]
 w.luck+=luck
 let strike=false
 if(w.luck>=50){w.luck-=50;strike=true;dom+=20*m}
 const oldCash=p.cash
 p.cash+=cash+(strike?100*m:0)
 p.wEn+=energy
 s.shield=Math.min(5,s.shield+guard)
 const before=s.owner
 s.blue+=dom;s.me+=dom;s.bName=p.name||t('Commandant')
 s.owner=ownerOf(s)
 if(p.cash>oldCash){gain.push(art(2)+' <b class="roll">0</b>');flyBills(els[1],game.querySelector('.wCash'),Math.min(8,2+count(0)*2))}
 if(energy)gain.push('⚡ +'+energy)
 if(guard)gain.push(shieldIcon+' +'+guard)
 if(luck)gain.push(cloverIcon+' +'+luck)
 gain.push('» +'+dom)
 const box=game.querySelector('.wGain')
 box.innerHTML=(strike?'<strong>✈️ '+tr('Frappe aérienne !','Air strike!','¡Ataque aéreo!')+'</strong>':'')+gain.map(g=>'<span>'+g+'</span>').join('')
 box.classList.add('show')
 rollCounter(box.querySelector('.roll'),0,p.cash-oldCash)
 rollCounter(game.querySelector('.wCash b'),oldCash,p.cash,900)
 const triple=new Set(cards).size===1
 tone(triple?520:300,triple?.5:.25,.07,triple?1100:520);buzz(triple?[40,30,80]:25)
 if(before!=='blue'&&s.owner==='blue'){
  feedPush(w,{side:'blue',who:p.name||t('Commandant'),verb:'capture',sector:wf.i,b:s.blue,r:s.red})
  const cap=game.querySelector('.captured')
  cap.textContent=tr('SECTEUR CAPTURÉ !','SECTOR CAPTURED!','¡SECTOR CAPTURADO!');cap.classList.add('show')
  setTimeout(()=>cap.classList.remove('show'),1800)
  tone(450,.7,.1,1050);buzz([60,50,60,50,140]);wf.mode='support'
 }else if(wf.mode==='support'&&Math.random()<.2)feedPush(w,{side:'blue',who:p.name||t('Commandant'),verb:'support',sector:wf.i,b:s.blue,r:s.red})
 save();paintFight()
 game.querySelector('.rig.red .tag').parentElement.classList.toggle('hit',true)
 setTimeout(()=>game.querySelector('.rig.red')?.classList.remove('hit'),400)
 setTimeout(()=>{
  if(!wf)return
  game.querySelectorAll('.wCard').forEach(el=>el.classList.remove('open','match'))
  setTimeout(()=>{
   if(!wf)return
   wf.phase='ready';paintFight()
   if(Date.now()>w.giftAt&&Math.random()<.15){w.giftAt=Date.now()+900000;wf.auto=false;paintFight();return giftEvent()}
   if(wf.auto)warAttack()
  },p.reduce?0:360)
 },p.reduce?500:1100)
}
// The enemy pushes back during the fight unless a shield of the sector absorbs it.
setInterval(()=>{
 if(!wf||document.hidden||panel.open||Math.random()>.35)return
 const s=p.war.sectors[wf.i]
 if(s.shield){s.shield--;say('🛡️ '+tr('Riposte bloquée','Counter-attack blocked','Contraataque bloqueado'))}
 else{
  const pts=1+Math.floor(Math.random()*6)
  s.red+=pts;const before=s.owner;s.owner=ownerOf(s)
  if(before==='blue'&&s.owner==='red'){feedPush(p.war,{side:'red',who:s.rName,verb:'capture',sector:wf.i,b:s.blue,r:s.red});wf.mode='attack'}
  const rig=game.querySelector('.rig.blue');rig?.classList.add('hit');setTimeout(()=>rig?.classList.remove('hit'),400)
 }
 save();paintFight()
 const shields=game.querySelector('.wTop span:last-child');if(shields)shields.innerHTML=shieldIcon+' '+s.shield
},6000)
function giftEvent(){
 const picks=[...allyNames].sort(()=>Math.random()-.5).slice(0,3)
 show(tr('Envoie un cadeau à un joueur','Send a gift to a player','Envía un regalo a un jugador'),
 '<div class="giftRow">'+picks.map(n=>`<button class="giftPick" data-do="war gift-${n}"><span>${n}</span>${art(13)}</button>`).join('')+'</div><p>'+tr('Choisis un allié : il recevra 10 ⚡.','Pick an ally: they get 10 ⚡.','Elige un aliado: recibirá 10 ⚡.')+'</p>','war continue')
}
function giftSent(name){
 const pick=[...panel.querySelectorAll('.giftPick')].find(b=>b.dataset.do==='war gift-'+name)
 if(!pick)return
 panel.querySelectorAll('.giftPick').forEach(b=>b.disabled=true)
 pick.classList.add('chosen')
 for(let k=0;k<6;k++){const z=document.createElement('i');z.className='zap';z.textContent='⚡';z.style.setProperty('--k',k);pick.append(z)}
 tone(600,.4,.08,1200);buzz([30,30,30])
 feedPush(p.war,{side:'blue',verb:'gift',who:name});p.merit++;save()
 panel.querySelector('p').innerHTML='<strong>'+tr('Tu as envoyé 10 ⚡ à ','You sent 10 ⚡ to ','Enviaste 10 ⚡ a ')+name+'</strong><br>'+tr('Merci ! +1 ★ de construction','Thanks! +1 ★ construction star','¡Gracias! +1 ★ de construcción')
 panel.querySelector('.giftRow+p').insertAdjacentHTML('afterend',act(tr('CONTINUER','CONTINUE','CONTINUAR'),'war continue'))
}
const teamLines=()=>{const w=p.war,weak=w.sectors.map((s,i)=>[s,i]).filter(([s])=>s.owner!=='blue').sort((a,b)=>a[0].red-b[0].red)[0]
 return [tr('Je tiens la ligne, envoyez des boucliers !','Holding the line, send shields!','¡Aguanto la línea, enviad escudos!'),
 weak?tr('Le SECTEUR '+(weak[1]+1)+' est faible, on y va ensemble ?','SECTOR '+(weak[1]+1)+' is weak, shall we go together?','El SECTOR '+(weak[1]+1)+' está débil, ¿vamos juntos?'):tr('On tient tout, bravo !','We hold everything, well done!','¡Lo tenemos todo, bravo!'),
 tr('Gardez votre énergie pour ce soir.','Save your energy for tonight.','Guardad energía para esta noche.'),
 tr('Merci pour le cadeau ⚡ !','Thanks for the ⚡ gift!','¡Gracias por el regalo ⚡!'),
 tr('Ils attaquent au centre, soutenez le 7 !','They hit the centre, support 7!','Atacan el centro, ¡apoyad el 7!')]}
function teamChat(){
 const w=p.war
 if(!w.chat)w.chat=teamLines().slice(0,3).map((text,k)=>({from:allyNames[k],text}))
 show(tr('Tchat d’équipe','Team chat','Chat de equipo'),
 '<div class="chatBox">'+w.chat.slice(-14).map(m=>'<div class="'+(m.me?'me':'')+'"><b>'+clean(m.from)+'</b> '+String(m.text).replace(/[<>]/g,'')+'</div>').join('')+'</div>'+
 '<label><input id="warText" maxlength="80" placeholder="'+tr('Message à l’équipe…','Message your team…','Mensaje al equipo…')+'"></label>'+act(tr('Envoyer','Send','Enviar'),'war say'))
 const box=panel.querySelector('.chatBox');box.scrollTop=box.scrollHeight
}
function teamSay(){
 const w=p.war,text=panel.querySelector('#warText')?.value.trim()
 if(!text)return
 w.chat.push({from:p.name||t('Commandant'),text,me:true})
 const lines=teamLines();w.chat.push({from:allyNames[Math.floor(Math.random()*8)],text:lines[Math.floor(Math.random()*lines.length)]})
 w.chat=w.chat.slice(-30);save();teamChat()
}
function warCommand(arg){
 const w=p.war
 if(arg==='home'){warScreen=false;wf=null;return home()}
 if(arg==='map'||arg==='open')return warMap()
 if(arg==='new'){newWar();return warMap()}
 if(arg==='feed')return warFeed()
 if(arg==='chat')return teamChat()
 if(arg==='say')return teamSay()
 if(arg==='continue'){panel.close();return}
 if(arg==='luck')return say(tr('Trèfles : ','Clovers: ','Tréboles: ')+w.luck+'/50 · '+tr('pleine, la jauge lance une frappe aérienne','when full it calls an air strike','llena, lanza un ataque aéreo'))
 if(arg==='mult'){if(wf?.phase==='ready'){wf.mult=warMults[(warMults.indexOf(wf.mult)+1)%warMults.length];paintFight()}return}
 if(arg.startsWith('sector'))return sectorSheet(Number(arg.slice(6)))
 if(arg.startsWith('fight')){const i=Number(arg.slice(5));if(!canAttack(w,i))return say('🔒');return warFight(i)}
 if(arg.startsWith('gift-'))return giftSent(arg.slice(5))
 if(arg.startsWith('medal')){
  const k=Number(arg.slice(5))
  if(w.wins<medalGoals[k]||w.medals.includes(k))return
  w.medals.push(k)
  const prize=[[300,0],[800,5],[1500,20]][k]
  p.gold+=prize[0];p.gem+=prize[1];save()
  say('🏅 +'+prize[0]+' '+t('Or')+(prize[1]?' · +'+prize[1]+' 💎':''))
  return panel.open?warFeed():warMap()
 }
}
