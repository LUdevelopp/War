const game=document.querySelector('#game'), panel=document.querySelector('#panel'), toast=document.querySelector('#toast')
const key='front-dacier-v1'
const initial={skins:[],worn:[-1,-1,-1],frontWins:0,baseIndex:0,merit:0,dailyAt:0,lang:'fr',name:'',gold:150,cash:100,gem:5,hero:0,fort:1,armor:0,cityWins:0,titans:0,heroesWon:0,valor:0,pass:[],seasonPass:null,prologue:false,lv:[0,0,0,0],works:null,front:0,medals:0,raidAt:0,defendAt:0,flipDay:0,flips:3,flipped:[],chat:null,giftDay:0,domination:0,wins:0,onlineWins:0,onlineLosses:0,trainingWins:0,cleared:0,deploy:0,claimed:[],mail:true,crate:0,sound:true,volume:65,music:0,vibrate:true,ambience:true,notify:false,intro:true,reduce:matchMedia('(prefers-reduced-motion: reduce)').matches,contrast:false,health:false}
let p={...initial},battle=null,ctx,timer,selected=0,baseVideo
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
function art(i){
 if([1,2,3].includes(i))return '<i class="art tender currency'+i+'"></i>'
 return `<i class="art" style="--x:${i%4*100/3}%;--y:${Math.floor(i/4)*100/3}%"></i>`}
function act(label,id,cls='action'){return `<button class="${cls}" data-do="${id}">${label}</button>`}
const fmt=n=>n.toLocaleString(p.lang)
const level=()=>1+Math.floor(xp()/100)
const xp=()=>40+(p.onlineWins+p.trainingWins+p.frontWins)*40+upgrades()*20
const upgrades=()=>24*p.baseIndex+baseSteps()
const missions=()=>[[t('Récupérez votre première caisse'),+!!p.crate,1],[t('Améliorez un bâtiment'),upgrades(),1],[tr('Lance 10 assauts','Launch 10 strikes','Lanza 10 asaltos'),p.deploy,10],[tr('Remporte 3 batailles','Win 3 battles','Gana 3 batallas'),p.onlineWins+p.trainingWins+p.frontWins,3],[tr('Gagne 5 duels en ligne','Win 5 online duels','Gana 5 duelos en línea'),p.onlineWins,5]]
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
 warScreen=false;wf=null
 document.body.append(toast)
 let ready=p.crate<=Date.now(),count=pendingOrders()
 const hud=(kind,name,id,n=0)=>'<button aria-label="'+name+'" data-do="'+id+'" class="tile hudButton '+kind+'"><i></i><span>'+name+'</span>'+badge(n)+'</button>'
 const money=(i,n,t)=>act(art(i)+(n>=100000?n.toLocaleString(p.lang,{notation:'compact',maximumFractionDigits:1}):fmt(n))+'<span class="plus">+</span>','shop '+t,'money')
 const marker=(i,x,y)=>p.works?.i===i?`<button data-do="upgrade ${i}" class="marker works" style="--left:${x}%;--ypos:${y}%"><span class="worker">👷</span> ${buildings[i]} · <b>${fmtTime(workLeft())}</b><i class="markBar"><u style="width:${100*(1-workLeft()/p.works.total)}%"></u></i></button>`:`<button data-do="upgrade ${i}" class="marker ${p.lv[i]>=6?'max':p.lv[i]?'':'unbuilt'}" style="--left:${x}%;--ypos:${y}%">${levelIcon(p.lv[i])} ${buildings[i]}${p.lv[i]?' · '+p.lv[i]:''}${p.lv[i]<6?'<i class="up"></i>':' ✓'}</button>`
 game.innerHTML=`<div class="scene" style="background-image:linear-gradient(#1241764f,transparent 19%,transparent 78%,#04142588),url(${basePoster()})">${marker(1,19,35)}${marker(0,50,26)}${marker(2,82,31)}${troops()}</div>
 <header>${act(`<div class="avatar">${art(0)}<span class="level">${level()}</span></div><div class="name">${escapeName()}<span class="xp"><i style="width:${xp()%100}%"></i></span></div>`,'profile','player')}
 <div class="wallet">${money(1,p.gold,1)}${money(2,p.cash,2)}${money(3,p.gem,3)}<button aria-label="${t('Réglages')}" class="gear hudButton settingsIcon" data-do="settings"><i></i><span>${tr("Options","Options","Opciones")}</span></button></div></header>
 <aside class="side">${hud('missionsIcon',t('Missions'),'missions',count)}${hud('eventsIcon customIcon',eventTitle(),'events',eventReady())}${hud('passIcon',tr('Passe','Pass','Pase'),'pass',passClaimable())}${hud('mailIcon customIcon',t('Courrier'),'mail',p.mail?1:0)}</aside>
 <aside class="side right">${hud('chestIcon customIcon chest '+(ready?'free':''),ready?t('Gratuit'):t('Caisse'),'crate')}${hud('clansIcon customIcon',clanLabel(),'clans')}${hud('medalsIcon',orderTabs()[3],'missions 3')}${hud('rankingIcon',t('Classement'),'trophies')}</aside>
 <div class="fronts">${act('<i></i>'+tr('Entraînement','Training','Entrenamiento'),'training','worldBtn cityBtn')}${act('<i></i>'+tr('Fronts','Fronts','Frentes')+(p.defendAt&&p.defendAt<=Date.now()?' 🚨':''),'rivals','worldBtn frontsBtn')}${act('<i></i>'+t('Multijoueur'),'world','worldBtn')}</div>
 <nav class="dock">${[t('Base'),t('Armée'),t('Carte'),t('Boutique')].map((t,i)=>act((i?art(i+8):'<i class="baseIcon" role="img" aria-label="'+t+'"></i>')+'<span>'+t+'</span>'+(i===3&&p.dailyAt<=Date.now()?'<b class="dailyDot"></b>':''),['base','army','world','shop'][i],i?'':'active')).join('')}${act(art(15)+'<span>'+t('COMBATTRE')+'</span>','world','fight')}</nav>`
 game.querySelector('.scene').dataset.camp=p.baseIndex
 wearSkins();livingBase()
}
// Living troops over the base: more soldiers with the Barracks, a tank with
// the Hangar, a helicopter with the Heliport and workers during works.
function troops(){
 if(p.reduce)return ''
 const sprite=(i,cls,style)=>`<span class="${cls}" style="${style}">${art(i)}</span>`
 const lanes=[[8,46,63,17],[58,92,70,21],[20,70,78,25],[40,88,86,19],[6,52,90,23],[30,64,58,27],[60,94,82,18],[12,40,72,24]]
 const count=Math.min(lanes.length,2+p.lv[1]+Math.floor(baseSteps()/6))
 let html=lanes.slice(0,count).map(([a,b,y,d],n)=>sprite(12,'trooper','--a:'+a+'%;--b:'+b+'%;--y:'+y+'%;--d:'+d+'s;--late:-'+(n*3.7)+'s;--z:'+(.55+y/100*.6))).join('')
 if(p.lv[2])html+=sprite(13,'trooper tankRun','--a:-12%;--b:108%;--y:74%;--d:38s;--late:-9s;--z:1.05')
 if(p.lv[3])html+=sprite(14,'heliRun','--d:26s;--late:-5s')
 if(p.works){
  const x=[50,19,82,85][p.works.i],y=[26,35,31,31][p.works.i]
  html+=[0,1,2].map(n=>sprite(12,'builder','--x:'+(x-7+n*7)+'%;--y:'+(y+9+n%2*3)+'%;--late:-'+(n*.23)+'s')).join('')
 }
 return '<div class="troops" aria-hidden="true">'+html+'</div>'
}
// The base menu background is a silent looping film of the same artwork:
// turret scanning, soldiers on patrol, flag waving. One persistent element
// is moved into each freshly rendered scene so the loop never restarts.
function livingBase(){
 const scene=game.querySelector('.scene')
 if(!scene||p.reduce){baseVideo?.pause();return}
 const src=baseFilm()
 scene.classList.toggle('kenburns',!src&&!p.reduce)
 if(!src){baseVideo?.pause();baseVideo?.remove();return}
 if(!baseVideo){
  baseVideo=document.createElement('video')
  baseVideo.className='baseLive'
  baseVideo.muted=true;baseVideo.loop=true;baseVideo.playsInline=true;baseVideo.preload='auto'
  baseVideo.setAttribute('aria-hidden','true')
 }
 if(baseVideo.dataset.source!==src){baseVideo.dataset.source=src;baseVideo.src=src}
 scene.prepend(baseVideo)
 if(!document.hidden&&!panel.open)baseVideo.play().catch(()=>{})
}
matchMedia('(max-aspect-ratio:4/5)').addEventListener?.('change',livingBase)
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
const price=i=>Math.round([50,120,250,450,750,1200][p.lv[i]]*(1+p.baseIndex*.5))
const prize=n=>n<p.cleared?90+n*25:520+n*160
function languageMenu(){
 const names={fr:'Français',en:'English',es:'Español'}
 return `<fieldset><legend>${t('Langue')}</legend>${Object.entries(names).map(([code,name])=>
  `<button lang="${code}" data-do="lang ${code}" aria-pressed="${p.lang===code}">${name}</button>`).join('')}</fieldset>`
}
function desktopMenu(){
 if(!matchMedia('(pointer:fine)').matches)return ''
 const full=document.fullscreenEnabled?act(t(document.fullscreenElement?'Quitter le plein écran':'Plein écran'),'fullscreen'):''
 return '<div class="keys">'+t('Clavier')+'<small>'+[t('Entrée · Combattre'),tr('1 / 2 / 3 · Cible ou viseur','1 / 2 / 3 · Target or sight','1 / 2 / 3 · Objetivo o mira'),t('Espace · Pause ou reprise')].join('<br>')+'</small></div>'+full
}
document.addEventListener('fullscreenchange',()=>{
 if(panel.open&&panel.querySelector('fieldset'))command('settings')
})
function command(id){
 const [a,arg]=id.split(' '),i=Number(arg),lv=p.lv[i],currency='gold'
 switch(a){
 case 'close':panel.close();return
 case 'war':return warCommand(arg)
 case 'clans':case 'clanForm':case 'crest':case 'findClan':case 'found':case 'joinClan':case 'copyClan':case 'leaveClan':case 'depart':return clanAction(a,arg)
 case 'events':return events()
 case 'eventClaim':return eventClaim(i)
 case 'inspect':return purchase(i)
 case 'purchase':return purchase(i,true)
 case 'equip':if(p.skins.includes(i)){p.worn[i%3]=i;save();home();shop(7)}return
 case 'plain':p.worn=[-1,-1,-1];save();home();shop(7);return

 case 'advance':case 'merit':campAction(a,i);return
 case 'base':upgradeView(0);return
 case 'site':focusSite(i);return
 case 'zoom':panel.querySelector('.viewport').zoom(i);return
 case 'profile':show(t('Profil'),row(0,escapeName(),'🎖️ '+rank()+' · '+t('Niveau')+' '+level()+' · '+xp()%100+' / 100 XP · '+(p.medals||0)+' '+tr('médailles','medals','medallas'))+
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
  case 'notify':notifyToggle();return
 case 'news':journal(false,true);return
 case 'journal':journal(i===1,panel.querySelector('.title button').dataset.do==='settings');return
 case 'toggle':{
  const area=panel.querySelector('section'),top=area.scrollTop
  p[arg]=!p[arg];save();preferences();home();options();panel.querySelector('section').scrollTop=top;return
 }
 case 'replay':intro(true);return
 case 'help':case 'guide':show(t('Comment jouer'),strikeGuide()+act(t('Compris'),'close'),'close');return
 case 'army':upgradeView(1);return
 case 'upgrade':upgradeView(i);return
 case 'buy':
 if(lv>=6)return
 if(p[currency]<price(i)){command('shop 1');return say(tr('Pas assez de pièces — gagne des combats pour en obtenir !','Not enough coins — win battles to earn more!','No hay monedas suficientes: ¡gana combates para conseguir más!'))}
 if(p.works){say(tr('Travaux déjà en cours sur ','Works already running on ','Ya hay obras en ')+buildings[p.works.i]);return}p[currency]-=price(i);startWorks(i);return
 case 'speed':speedWorks();return
 case 'rivals':rivalsHub();return
 case 'front':if(i>9||i!==(p.front||0)){say('🔒');return}panel.close();startStrike('front',i);return
 case 'raid':if((p.raidAt||0)>Date.now()){say('⏱ '+Math.ceil((p.raidAt-Date.now())/60000)+' min');return}panel.close();startStrike('raid',Math.floor(Math.random()*rivalNames.length));return
 case 'defend':if(!p.defendAt||p.defendAt>Date.now())return;panel.close();startStrike('defend',0);return
 case 'flip':flipView();return
 case 'flipcard':flipCard(i);return
 case 'chat':chatView();return
 case 'chatsend':chatSend();return
 case 'gift':giftAlly();return
 case 'shop':shop(i);return
 case 'daily':claimDaily();return
 case 'trade':trade(i);return
 case 'exchange':exchange(i);return
 case 'pack':checkout(i);return
 case 'pay':pay(i);return
 case 'mail':show(t('Courrier'),p.mail?row(5,t('Bienvenue au front !'),t('Votre prime de départ · 5 gemmes'),act(t('Recevoir'),'read')):'<p>'+t('Aucun nouveau message.')+'</p>');return
 case 'read':if(!p.mail)return;p.gem+=5;p.mail=false;say(t('+5 gemmes'));break
 case 'crate':show(t('Ravitaillement'),row(6,t('Caisse gratuite'),crateGold()+' '+tr('pièces','coins','monedas')+' · 150 '+tr('billets','cash','billetes'))+(p.crate<=Date.now()?act(t('Ouvrir'),'take'):'<p>'+t('Prochaine caisse dans')+' '+Math.ceil((p.crate-Date.now())/60000)+' min</p>'));return
 case 'take':crateOpen();return
 case 'missions':orders(i||0);return
 case 'collect':collectOrder(i);return
 case 'pass':passView();return
 case 'passInfo':passInfo();return
 case 'takePass':passClaim(arg);return
 case 'previewPass':passPreview(arg);return
 case 'offer':passOfferView(i);return
 case 'passPay':payPass(i);return
 case 'passRetry':refreshPass(true);return
 case 'cancelPass':if(panel.matches('.passOffer[open]')&&passStore==='pending')refreshPass(true,true);return
 case 'movieSettings':cinema('settings');return
 case 'trophies':show(t('Classement'),row(7,p.onlineWins+' '+tr('victoires en ligne','online wins','victorias en línea'),p.trainingWins+' '+tr('victoires en entraînement','training wins','victorias en entrenamiento'))+row(12,p.deploy+' '+tr('assauts','strikes','asaltos'),upgrades()+' '+t('améliorations'))+'<div class="extras">'+act(tr('Joueurs','Players','Jugadores'),'refresh 0')+act(tr('Alliances','Alliances','Alianzas'),'refresh 1')+act(clanLabel(),'clans')+'</div>');return
 case 'training':trainingMenu();return
 case 'train':if(!trainingUnlocked(i)){say(tr('Construis la Caserne au niveau ','Build the Barracks to level ','Construye el Cuartel al nivel ')+(i===1?2:4));return}panel.close();startStrike('training',i);return
 case 'aim':selectAir(battle,i);return
 case 'boost':if(battle?.strike&&battle.phase==='ready'){battle.mult=({1:2,2:5,5:10,10:50,50:1})[battle.mult];paintStrike(battle)}return
 case 'burst':case 'scope':case 'claimStrike':droneAction(a,i);return
 case 'pause':if(battle.online)return netAction('matchMenu');battle.paused=true;battle.hold=0;show(t('Pause'),'<p>'+battle.heading+'</p>'+act(t('Reprendre'),'resume')+act(t('Abandonner'),'quit','action dark'),'resume');return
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
setInterval(()=>{
 if(baseVideo){
  if(!baseVideo.isConnected||document.hidden||panel.open||p.reduce)baseVideo.pause()
  else if(baseVideo.paused)baseVideo.play().catch(()=>{})
 }
 if(!battle&&p.crate<=Date.now()&&game.querySelector('.chest:not(.free)'))home()
},1000)

preferences();home();intro()

document.addEventListener('visibilitychange',()=>{if(document.hidden&&battle&&!battle.online&&!battle.paused)command('pause')})

document.addEventListener('keydown',e=>{
 if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input,textarea,select'))return
 let action
 if(panel.open){
  if(e.code==='Space'&&battle?.paused)action='resume'
  else if(e.code==='Enter'&&panel.querySelector('[data-do="train 0"]')&&!e.target.matches('section button'))action='train 0'
 }else if(!battle){
  if(e.code==='Enter'&&!e.target.matches('button'))action='world'
 }else{
  {
   if(['Space','Escape'].includes(e.code))action='pause'
   else if(e.code==='Enter'&&!e.target.matches('button')){
    e.preventDefault()
    if(battle.phase==='receipt')droneAction('claimStrike')
    else if(battle.phase==='bonus')droneAction('burst')
    else strikeTap(battle)
    return
   }else if(/^Digit[123]$/.test(e.code))action=(battle.phase==='bonus'?'scope ':'aim ')+(Number(e.code.at(-1))-1)
  }
 }
 if(action){e.preventDefault();tone();command(action)}
})

function settleTraining(b,won){
   const reward=Math.round([60,120,220][b.level]*coinMul())
   eventProgress(b,won);recordMission(b,won)
   p.deploy+=b.used
   if(won){p.trainingWins++;p.cash+=reward;p.gold+=reward}
   battle=null;save();home()
   tone(won?450:260,.6,.1,won?1050:65);buzz(won?[60,50,60,50,140]:[180,60,180])
   show(won?t('Victoire !'):t('Défaite'),row(won?7:9,tr('Entraînement','Training','Entrenamiento')+' · '+trainingLevels()[b.level],won?tr('Bien joué, Commandant !','Well played, Commander!','¡Bien jugado, Comandante!'):tr('Renforcez votre armée et réessayez.','Strengthen your army and try again.','Refuerza tu ejército e inténtalo de nuevo.'))+
   (won?'<p class="balance">+'+fmt(reward)+' '+art(1)+'　+'+fmt(reward+b.loot)+' '+art(2)+'</p>':'<p></p>')+
   act(tr('Rejouer','Play again','Jugar otra vez'),'train '+b.level)+act(t('Multijoueur'),'world')+act(t('Base'),'close','action dark'))
}
