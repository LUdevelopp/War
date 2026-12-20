const game=document.querySelector('#game'), panel=document.querySelector('#panel'), toast=document.querySelector('#toast')
const key='front-dacier-v1'
const initial={baseIndex:0,merit:0,dailyAt:0,lang:'fr',name:'',gold:650,cash:500,gem:5,hero:0,fort:1,armor:0,cityWins:0,titans:0,heroesWon:0,valor:0,pass:[],prologue:false,lv:[1,1,1,1],wins:0,cleared:0,deploy:0,claimed:[],mail:true,crate:0,sound:true,volume:65,music:0,intro:true,reduce:matchMedia('(prefers-reduced-motion: reduce)').matches,contrast:false,health:false}
let p={...initial},battle=null,ctx,timer,selected=0
try{
 const saved=JSON.parse(localStorage.getItem(key))
 if(saved&&!saved.lang&&saved.name==='Commandant')saved.name=''
 Object.assign(p,saved)
}catch{}

let sectors, buildings, units
function localize(){
 document.documentElement.lang=p.lang
 sectors=[t('Col des Pins'),t('Lac Boréal'),t('Vallée du Loup'),t('Pont de Fer'),t('Crête de Glace'),t('Citadelle Rouge')]
 buildings=[t('Quartier général'),t('Caserne'),t('Hangar'),t('Héliport')]
 units=[t('Infanterie'),t('Blindé'),t('Hélicoptère')]
}
localize()
const costs=[2,4,5],power=[14,38,25],life=[70,210,105]
const gear='<svg viewBox="0 0 24 24" fill="#ecf7ff"><path fill-rule="evenodd" d="M9.6 1h4.8l.6 3 2 .9 2.7-1.6 3 4-2.2 2.1.5 2.3 2.7 1.5-1.6 4.7-3-.4-1.6 1.6.1 3-4.9 1.2-1.2-2.7-2.3-.5-2.3 1.8-3.8-3.3 1.7-2.5-.9-2.2-3-.8.3-5 3-.4 1.5-2-.9-2.1L8 2.8ZM12 8a4.2 4.2 0 1 0 .01 0"/></svg>'
function art(i){return `<i class="art" style="--x:${i%4*100/3}%;--y:${Math.floor(i/4)*100/3}%"></i>`}
function act(label,id,cls='action'){return `<button class="${cls}" data-do="${id}">${label}</button>`}
const fmt=n=>n.toLocaleString(p.lang)
const level=()=>1+Math.floor(xp()/100)
const xp=()=>40+(p.wins+p.cityWins)*40+upgrades()*20
const upgrades=()=>20*p.baseIndex+baseSteps()
const missions=()=>[[t('Récupérez votre première caisse'),+!!p.crate,1],[t('Améliorez un bâtiment'),upgrades(),1],[t('Déployez 10 unités'),p.deploy,10],[t('Remportez 3 batailles'),p.wins,3],[t('Libérez les 6 secteurs'),p.cleared,6]]
function save(){try{localStorage.setItem(key,JSON.stringify(p))}catch{say(t('Sauvegarde locale indisponible'))}}
function say(s){clearTimeout(timer);(panel.open?panel:document.body).append(toast);toast.textContent=s;toast.classList.add('show');timer=setTimeout(()=>toast.classList.remove('show'),2100)}
function tone(hz=420,d=.09,v=.045,end=hz*1.35){
 if(!p.sound||!p.volume||!window.AudioContext)return
 ctx??=new AudioContext()
 if(ctx.state==='suspended')ctx.resume()
 const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime
 o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+d)
 g.gain.setValueAtTime(v*p.volume/65,t);g.gain.exponentialRampToValueAtTime(.001,t+d)
 o.connect(g);g.connect(ctx.destination);o.start();o.stop(t+d)
}
const badge=n=>n?`<b class="badge">${n}</b>`:''
function home(){
 document.body.append(toast)
 let ready=p.crate<=Date.now(),count=pendingOrders()
 const tile=(i,t,id,b='',cls='')=>act(art(i)+'<span>'+t+'</span>'+badge(b),id,'tile '+cls)
 const money=(i,n,t)=>act(art(i)+fmt(n)+'<span class="plus">+</span>','shop '+t,'money')
 const marker=(i,x,y)=>`<button data-do="upgrade ${i}" class="marker ${p.lv[i]>=6?'max':''}" style="--left:${x}%;--ypos:${y}%">${buildings[i]}${p.lv[i]<6?'<i class="up"></i>':' ✓'}</button>`
 game.innerHTML=`<div class="scene">${marker(1,19,35)}${marker(0,50,26)}${marker(2,82,31)}</div>
 <header>${act(`<div class="avatar">${art(0)}<span class="level">${level()}</span></div><div class="name">${escapeName()}<span class="xp"><i style="width:${xp()%100}%"></i></span></div>`,'profile','player')}
 <div class="wallet">${money(1,p.gold,1)}${money(2,p.cash,2)}${money(3,p.gem,3)}<button aria-label="${t('Réglages')}" class="gear" data-do="settings">${gear}</button></div></header>
 <aside class="side">${tile(4,t('Missions'),'missions',count)}${tile(5,t('Courrier'),'mail',p.mail?1:0)}</aside>
 <aside class="side right">${tile(6,ready?t('Gratuit'):t('Caisse'),'crate','','chest '+(ready?'free':''))}${tile(7,t('Trophées'),'trophies')}</aside>
 <div class="fronts">${act('<i></i>Valmont','city','worldBtn cityBtn')}${act('<i></i>'+t('Multijoueur'),'world','worldBtn')}</div>
 <nav class="dock">${[t('Base'),t('Armée'),t('Carte'),t('Boutique')].map((t,i)=>act(art(i+8)+'<span>'+t+'</span>'+(i===3&&p.dailyAt<=Date.now()?'<b class="dailyDot"></b>':''),['base','army','map','shop'][i],i?'':'active')).join('')}${act(art(15)+'<span>'+t('COMBATTRE')+'</span>','brief '+Math.min(5,p.cleared),'fight')}</nav>`
 animateBase()
}
function escapeName(){return (p.name||t('Commandant')).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')}
function show(title,html,close='close'){
 document.body.append(toast);toast.classList.remove('show')
 panel.className=''
 panel.innerHTML=`<div class="title">${title}<button aria-label="${t('Fermer')}" data-do="${close}">×</button></div><section>${html}</section>`
 if(!panel.open)panel.showModal()
 panel.querySelector('section').scrollTop=0
}
function row(i,name,desc,btn=''){return `<div class="row">${art(i)}<div>${name}<small>${desc}</small></div>${btn}</div>`}
const wallet=()=>`<div class="balance">${art(1)} ${fmt(p.gold)}　${art(2)} ${fmt(p.cash)}　${art(3)} ${fmt(p.gem)}</div>`
const stat=(n,lv)=>Math.round(n*(1+.18*(lv-1)))
const hq=lv=>350+70*(lv-1+baseBonus())
const price=i=>p.lv[i]*(i?1800:3000)*(1+p.baseIndex*.25)
const prize=n=>n<p.cleared?90+n*25:520+n*160
function languageMenu(){
 const names={fr:'Français',en:'English',es:'Español'}
 return `<fieldset><legend>${t('Langue')}</legend>${Object.entries(names).map(([code,name])=>
  `<button lang="${code}" data-do="lang ${code}" aria-pressed="${p.lang===code}">${name}</button>`).join('')}</fieldset>`
}
function desktopMenu(){
 if(!matchMedia('(pointer:fine)').matches)return ''
 const full=document.fullscreenEnabled?act(t(document.fullscreenElement?'Quitter le plein écran':'Plein écran'),'fullscreen'):''
 return '<div class="keys">'+t('Clavier')+'<small>'+[t('Entrée · Combattre'),t('1 / 2 / 3 · Choisir une unité'),t('↑ / → / ↓ · Déployer en haut, au centre ou en bas'),t('Espace · Pause ou reprise')].join('<br>')+'</small></div>'+full
}
document.addEventListener('fullscreenchange',()=>{
 if(panel.open&&panel.querySelector('fieldset'))command('settings')
})
function command(id){
 const [a,arg]=id.split(' '),i=Number(arg),lv=p.lv[i],currency=i?'cash':'gold'
 switch(a){
 case 'close':panel.close();return
 case 'advance':case 'merit':campAction(a,i);return
 case 'base':upgradeView(0);return
 case 'site':focusSite(i);return
 case 'zoom':panel.querySelector('.viewport').zoom(i);return
 case 'profile':show(t('Profil'),row(0,escapeName(),t('Niveau')+' '+level()+' · '+xp()%100+' / 100 XP')+
 '<p>'+t('+40 XP par victoire et +20 XP par amélioration.')+'</p><label>'+t('Indicatif')+' <input id="name" maxlength="12" placeholder="'+t('Commandant')+'" value="'+(p.name?escapeName():'').replaceAll('"','&quot;')+'"></label>'+act(t('Enregistrer'),'rename'));return
 case 'rename':p.name=panel.querySelector('input').value.trim();break
 case 'lang':
 if(!['fr','en','es'].includes(arg))return
 p.lang=arg;localize();save();home();command('settings');return
 case 'fullscreen':
 if(document.fullscreenElement)document.exitFullscreen()
 else document.documentElement.requestFullscreen()
 return
 case 'settings':options();return
 case 'news':journal(false,true);return
 case 'journal':journal(i===1,panel.querySelector('.title button').dataset.do==='settings');return
 case 'toggle':{
  const area=panel.querySelector('section'),top=area.scrollTop
  p[arg]=!p[arg];save();preferences();home();options();panel.querySelector('section').scrollTop=top;return
 }
 case 'replay':intro(true);return
 case 'help':show(t('Comment jouer'),'<p>'+t('Améliorez vos bâtiments avec l’or et les billets. Lancez une bataille depuis la carte.')+'</p><p>'+t('Choisissez une unité, puis touchez une des trois routes. L’énergie revient avec le temps. Les unités se battent sur leur route et attaquent le QG adverse au bout.')+'</p><p>'+t('Détruisez le QG rouge en 90 secondes. À la fin du temps, le meilleur pourcentage de vie gagne. Une égalité favorise le défenseur.')+'</p>'+act(t('Compris'),'close'));return
 case 'army':upgradeView(1);return
 case 'upgrade':upgradeView(i);return
 case 'buy':
 if(lv>=6)return
 if(p[currency]<price(i)){command('shop '+(i?2:1));return say(t('Ressources insuffisantes'))}
 p[currency]-=price(i);p.lv[i]++;save();home();upgradeView(i);say(buildings[i]+' · '+t('Niveau')+' '+(lv+1));return
 case 'shop':shop(i);return
 case 'daily':claimDaily();return
 case 'trade':trade(i);return
 case 'exchange':exchange(i);return
 case 'pack':checkout(i);return
 case 'pay':pay(i);return
 case 'mail':show(t('Courrier'),p.mail?row(5,t('Bienvenue au front !'),t('Votre prime de départ · 5 gemmes'),act(t('Recevoir'),'read')):'<p>'+t('Aucun nouveau message.')+'</p>');return
 case 'read':if(!p.mail)return;p.gem+=5;p.mail=false;say(t('+5 gemmes'));break
 case 'crate':show(t('Ravitaillement'),row(6,t('Caisse gratuite'),t('150 pièces d’or et 150 billets'))+(p.crate<=Date.now()?act(t('Ouvrir'),'take'):'<p>'+t('Prochaine caisse dans')+' '+Math.ceil((p.crate-Date.now())/60000)+' min</p>'));return
 case 'take':if(p.crate>Date.now())return;p.crate=Date.now()+28800000;p.gold+=150;p.cash+=150;say(t('+150 or　+150 billets'));break
 case 'missions':orders(i||0);return
 case 'collect':collectOrder(i);return
 case 'city':defenseMenu();return
 case 'hero':p.hero=i;save();defenseMenu(true);return
 case 'fort':p.fort=i;save();defenseMenu(true);return
 case 'armor':{
  const price=750*(p.armor+1)
  if(p.armor>=3)return
  if(p.gold<price)return say(t('Ressources insuffisantes'))
  p.gold-=price;p.armor++;save();home();defenseMenu(true);return
 }
 case 'defend':panel.close();start(false,true);return
 case 'power':usePower();return
 case 'movie':cinema('city');return
 case 'movieSettings':cinema('settings');return
 case 'trophies':show(t('Trophées'),row(7,(p.wins+p.cityWins)+' '+t('victoires'),p.cleared+' / 6 '+t('secteurs sous contrôle'))+row(12,p.deploy+' '+t('unités déployées'),upgrades()+' '+t('améliorations'))+'<div class="extras">'+act(orderTabs()[3],'missions 3')+act(t('Classement'),'refresh 0')+'</div>');return
 case 'map':campaign();return
 case 'brief':if(i>p.cleared)return;selected=i;show(sectors[i],row(10,t('Secteur')+' '+(i+1)+' / 6',t('Détruisez le QG rouge en 90 s.'))+'<p>'+t('Choisissez une unité puis touchez une route pour la déployer. Avantage de 50 % sur la cible indiquée.')+'</p><p>'+units.map((u,j)=>u+' → '+units[(j+2)%3]).join('<br>')+'</p><p class="balance">'+t('Victoire')+'　'+art(1)+' '+fmt(prize(i))+'　'+art(2)+' '+fmt(prize(i))+'</p>'+act(t('Au combat !'),'start'));return
 case 'start':panel.close();start(false);return
 case 'pick':battle.pick=i;cards();return
 case 'lane':deploy(i);return
 case 'pause':if(battle.online)return netAction('matchMenu');battle.paused=true;show(t('Pause'),'<p>'+(battle.city?cityName():sectors[selected])+'</p>'+act(t('Reprendre'),'resume')+act(t('Abandonner'),'quit','action dark'),'resume');return
 case 'resume':panel.close();battle.paused=false;battle.last=performance.now();return
 case 'quit':battle=null;break
 default:return netAction(a,arg)
 }
 save();panel.close();home()
}
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-do]')
 if(!button)return
 tone();command(button.dataset.do)
})
panel.oncancel=e=>{e.preventDefault();command(panel.querySelector('.title button').dataset.do)}
panel.onclick=e=>{if(e.target===panel)command(panel.querySelector('.title button').dataset.do)}
setInterval(()=>{if(!battle&&p.crate<=Date.now()&&game.querySelector('.chest:not(.free)'))home()},1000)
preferences();home();intro()

function start(online=false,city=false){
 const max=online?[450,450]:city?[hq(p.lv[0])+120,assault.length]:[hq(p.lv[0]),300+selected*90]
 battle={online,city,max,hp:[...max],pick:0,energy:8,army:[],elapsed:0,next:1,wave:0,paused:false,last:performance.now(),used:0}
 game.innerHTML=`<div class="field"></div>
 <div class="battleHud"><div class="division">${art(8)}<div>${t('Votre QG')} <span id="blue"></span><div class="bar"><i></i></div></div></div>
 ${act('Ⅱ <span id="clock">1:30</span>','pause','pause')}
 <div class="division red">${art(8)}<div>${t('QG ennemi')} <span id="red"></span><div class="bar"><i></i></div></div></div></div>
 <div id="hint">${t('Touchez une route pour déployer votre unité')}</div>
 ${[0,1,2].map(j=>`<button data-do="lane ${j}" aria-label="${t('Route')} ${j+1}" class="road" style="top:${39+j*16.5}%"><span><kbd>${['↑','→','↓'][j]}</kbd>❯❯</span><em>❮❮</em></button>`).join('')}
 <div id="forces"></div><div class="cards"><div class="energy"><span>⚡</span><div id="energy"></div></div>
 ${units.map((u,j)=>act('<kbd>'+(j+1)+'</kbd>'+art(12+j)+'<span>'+u+'</span><b>⚡ '+costs[j]+'</b>','pick '+j,'card')).join('')}</div>`
 if(city)configureSiege()
 cards();draw();if(!online)requestAnimationFrame(frame)
}
function cards(){
 game.querySelectorAll('.card').forEach((el,j)=>{el.classList.toggle('picked',battle.pick===j);el.classList.toggle('low',battle.energy<costs[j])})
}
function deploy(lane){
 const b=battle
 if(!b||b.paused)return
 if(b.online)return onlineMove(lane)
 if(b.army.some(u=>!u.team&&u.lane===lane&&u.x<9))return say(t('Déploiement en cours'))
 if(b.energy<costs[b.pick])return say(t('Énergie insuffisante'))
 b.energy-=costs[b.pick];b.used++;spawn(0,lane,b.pick);cards()
 document.querySelector('#hint').hidden=true
}
function spawn(team,lane,type){
 const lv=team?battle.city?1.35:1+selected*.62:p.lv[type+1]+baseBonus(),hp=stat(life[type],lv)
 const el=document.createElement('div')
 el.className='unit '+(team?'red ':'')+'kind'+type
 el.style.top=(39+lane*16.5)+'%'
 el.innerHTML='<div class="bar"><i></i></div>'+art(12+type)
 document.querySelector('#forces').append(el)
 battle.army.push({team,lane,type,el,hp,max:hp,damage:stat(power[type],lv),x:team?95:5,cool:0})
}
function shot(u,target){
 const end=target?target.x:u.team?4:96
 const flash=document.createElement('i')
 flash.className='shot'
 flash.style.cssText='top:'+(37+16.5*u.lane)+'%;left:'+Math.min(end,u.x)+'%;width:'+Math.abs(u.x-end)+'%'
 game.append(flash);setTimeout(()=>flash.remove(),105)
 tone(u.type===1?145:245,.14,.035,32)
}
function fire(u,target){
 shot(u,target)
 if(target){
  target.hp-=Math.round(u.damage*(target.type===(u.type+2)%3?1.5:1))
  if(!p.reduce)target.el.animate([{filter:'brightness(2)'},{filter:'none'}],{duration:195})
 }else battle.hp[1-u.team]-=u.damage
 u.cool=[.72,1.35,.76][u.type]
}
function update(dt){
 const b=battle
 b.elapsed+=dt
 b.energy=Math.min(10,b.energy+dt*.88)
 if(b.city)siegeTick(b)
 else if(b.elapsed>=b.next){
  // Les secteurs avancés réagissent aux percées et opposent une unité adaptée.
  const threat=b.army.filter(u=>!u.team).sort((a,b)=>b.x-a.x)[0]
  const react=threat&&b.wave>0&&Math.random()<.25+.09*selected
  const lane=react?threat.lane:b.wave===0?1:Math.floor(Math.random()*3)
  const type=react&&selected>0?(threat.type+1)%3:b.wave===0?0:Math.floor(Math.random()*Math.min(3,2+selected))
  spawn(1,lane,type)
  b.next+=5.1-.37*selected;b.wave++
 }
 for(const u of b.army){
  if(u.hp<=0)continue
  if(b.city&&u.team){
   const frozen=b.frozen>b.elapsed
   if(frozen!==u.frozen){u.frozen=frozen;u.el.classList.toggle('frozen',frozen)}
   if(frozen)continue
  }
  const dir=u.team?-1:1,range=[10,14,20][u.type]*(b.weather===1?.85:1)
  let distance=u.team?u.x-4:96-u.x,target=null
  for(const enemy of b.army){
   if(enemy.hp<=0||enemy.lane!==u.lane||enemy.team===u.team)continue
   const gap=(enemy.x-u.x)*dir
   if(gap<distance){target=enemy;distance=gap}
  }
  u.cool-=dt
  if(b.city&&!u.team&&!target&&u.x>=74)continue
  if(distance<=range){if(u.cool<=0)fire(u,target)}
  else{
   let step=dt*[8.5,6.3,10][u.type]*(b.weather===2?.8:1)*(u.boss?.72:1)
   for(const ally of b.army){
    if(ally===u||ally.team!==u.team||ally.lane!==u.lane)continue
    const gap=(ally.x-u.x)*dir
    if(gap>0&&gap<5)step=Math.min(step,Math.max(0,gap-4))
   }
   u.x+=dir*step
  }
 }
 b.army=b.army.filter(u=>{
  if(u.hp>0)return true
  if(b.city&&u.team){b.kills++;if(u.boss)b.bossDown=true}
  u.el.classList.add('dead');setTimeout(()=>u.el.remove(),250);return false
 })
}
function draw(){
 const b=battle
 for(const u of b.army){
  u.el.style.left=u.x+'%'
  if(p.health)u.el.dataset.hp=u.hp
  u.el.querySelector('.bar i').style.width=100*u.hp/u.max+'%'
 }
 for(const [j,id] of ['blue','red'].entries()){
  const el=document.getElementById(id)
  el.textContent=Math.max(0,b.hp[j])
  el.nextElementSibling.firstChild.style.width=Math.max(0,100*b.hp[j]/b.max[j])+'%'
 }
 if(b.city)siegeHud(b)
 const seconds=Math.max(0,Math.ceil((b.city?75:90)-b.elapsed))
 document.querySelector('#clock').textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
 document.querySelector('#energy').textContent=Math.floor(b.energy)+' / 10'
 cards()
}
function frame(now){
 const b=battle
 if(!b||b.online)return
 if(!b.paused){
  let dt=Math.min(.25,(now-b.last)/1000)
  while(dt>0){update(Math.min(.04,dt));dt-=.04}
  draw()
  if(b.city&&(b.hp[0]<=0||b.kills===assault.length||b.elapsed>=75))return endSiege(b,b.hp[0]>0&&b.kills===assault.length)
  if(!b.city&&(Math.min(...b.hp)<=0||b.elapsed>=90)){
   const won=b.hp[0]/b.max[0]>b.hp[1]/b.max[1]
   const reward=prize(selected)
   recordMission(b,won)
   p.deploy+=b.used
   if(won){p.wins++;p.cleared=Math.max(p.cleared,selected+1);p.cash+=reward;p.gold+=reward}
   battle=null;save();home()
   tone(won?450:260,.6,.1,won?1050:65)
   show(won?(selected===5?t('Campagne remportée !'):t('Victoire !')):t('Défaite'),row(won?7:9,sectors[selected],won?t('Secteur libéré · +40 XP'):t('Renforcez votre armée et réessayez.'))+
   (won?'<p class="balance">+'+fmt(reward)+' '+art(1)+'　+'+fmt(reward)+' '+art(2)+'</p>':'<p></p>')+
   (won&&selected<5?act(t('Secteur suivant'),'brief '+(selected+1)):act(t('Rejouer'),'start'))+act(t('Base'),'close','action dark'))
   return
  }
 }
 b.last=now;requestAnimationFrame(frame)
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&battle&&!battle.online&&!battle.paused)command('pause')})

document.addEventListener('keydown',e=>{
 if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input,textarea,select'))return
 let action
 if(panel.open){
  if(e.code==='Space'&&battle?.paused)action='resume'
  else if(e.code==='Enter'&&panel.querySelector('[data-do="start"]')&&!e.target.matches('section button'))action='start'
 }else if(!battle){
  if(e.code==='Enter'&&!e.target.matches('button'))action='brief '+Math.min(5,p.cleared)
 }else{
  const keys={KeyQ:'power',Digit1:'pick 0',Digit2:'pick 1',Digit3:'pick 2',Numpad1:'pick 0',Numpad2:'pick 1',Numpad3:'pick 2',ArrowUp:'lane 0',ArrowRight:'lane 1',ArrowDown:'lane 2',Space:'pause',Escape:'pause'}
  action=keys[e.code]
 }
 if(action){e.preventDefault();tone();command(action)}
})
