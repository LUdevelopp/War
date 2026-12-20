// Modes inspirés des jeux de guerre entre nations : fronts défensifs puis
// offensifs, raids, défense de la base, cartes à retourner, grades et
// chat d'alliance. Les batailles réutilisent le moteur de cartes local.
const frontNames=()=>[tr('Front Nord','North Front','Frente Norte'),tr('Front Est','East Front','Frente Este'),tr('Front Sud','South Front','Frente Sur'),tr('Front Ouest','West Front','Frente Oeste'),tr('Front Central','Central Front','Frente Central')]
const rivalNames=['Vega','Koda','Rurik','Sable','Orion','Mira','Talon','Zed']
const rankNames=()=>[tr('Recrue','Recruit','Recluta'),tr('Soldat','Soldier','Soldado'),tr('Caporal','Corporal','Cabo'),tr('Sergent','Sergeant','Sargento'),tr('Lieutenant','Lieutenant','Teniente'),tr('Capitaine','Captain','Capitán'),tr('Commandant','Commander','Comandante'),tr('Héros de guerre','War Hero','Héroe de guerra')]
const rankScore=()=>p.onlineWins+p.trainingWins+(p.front||0)+(p.medals||0)*2
const rank=()=>rankNames()[Math.min(7,Math.floor(rankScore()/6))]
function rivalsHub(){
 const front=p.front||0,offensive=front>=5
 const raidReady=(p.raidAt||0)<=Date.now(),defendReady=p.defendAt&&p.defendAt<=Date.now()
 show(tr('Fronts de guerre','War Fronts','Frentes de guerra'),
 '<p>'+tr('Défends tes fronts, puis lance l’offensive pour conquérir les territoires rivaux.','Hold your fronts, then launch the offensive to conquer rival territories.','Defiende tus frentes y luego lanza la ofensiva para conquistar territorios rivales.')+'</p>'+
 '<p>🎖️ '+rank()+' · '+(p.medals||0)+' '+tr('médailles','medals','medallas')+' · 👑 '+(p.domination||0)+' '+tr('domination','domination','dominación')+'</p>'+
 [0,1,2,3,4].map(i=>act((front>i?'✓ ':front===i?'🛡️ ':'🔒 ')+frontNames()[i]+' · '+(2000+i*500)+' '+t('PV'),'front '+i,front===i?'action':'action dark')).join('')+
 (offensive?[0,1,2,3,4].map(i=>act((front>5+i?'✓ ':front===5+i?'⚔️ ':'🔒 ')+tr('Offensive','Offensive','Ofensiva')+' '+frontNames()[i]+' · '+(4500+i*600)+' '+t('PV'),'front '+(5+i),front===5+i?'action':'action dark')).join(''):'<p>🔒 '+tr('Gagne les 5 fronts défensifs pour débloquer les offensives.','Win the 5 defensive fronts to unlock offensives.','Gana los 5 frentes defensivos para desbloquear las ofensivas.')+'</p>')+
 act('🏴‍☠️ '+tr('Raid sur un rival','Raid a rival','Incursión a un rival')+(raidReady?'':' · '+Math.ceil((p.raidAt-Date.now())/60000)+' min'),'raid',raidReady?'action':'action dark')+
 (defendReady?act('🚨 '+tr('Défendre la base !','Defend the base!','¡Defiende la base!'),'defend'):'')+
 act('🃏 '+tr('Cartes de ravitaillement','Supply flip cards','Cartas de suministros'),'flip','link')+
 act('💬 '+tr('Chat d’alliance','Alliance chat','Chat de alianza'),'chat','link'))
}
function settleRival(b,won){
 const kind=b.mode
 p.deploy+=b.used
 let reward=0
 if(won){
  p.medals=(p.medals||0)+1;p.domination=(p.domination||0)+25;p.merit++;passPoints(10)
  if(kind==='front'){reward=Math.round((100+b.level*60)*coinMul());if(b.level===(p.front||0))p.front=b.level+1}
  if(kind==='raid'){reward=Math.round((220+Math.random()*180)*coinMul());p.raidAt=Date.now()+14400000}
  if(kind==='defend'){reward=Math.round(180*coinMul());p.defendAt=Date.now()+(6+Math.random()*12)*3600000}
  p.gold+=reward;p.cash+=Math.round(reward/2)
 }else{
  passPoints(3)
  if(kind==='raid')p.raidAt=Date.now()+3600000
  if(kind==='defend'){p.defendAt=Date.now()+(6+Math.random()*12)*3600000;p.gold=Math.max(0,p.gold-60)}
 }
 battle=null;save();home();tone(won?450:260,.6,.1,won?1050:65);buzz(won?[60,50,60,50,140]:[180,60,180])
 show(won?t('Victoire !'):t('Défaite'),row(won?7:9,b.heading,won?tr('Territoire sécurisé, Commandant !','Territory secured, Commander!','¡Territorio asegurado, Comandante!'):tr('Renforcez votre armée et réessayez.','Strengthen your army and try again.','Refuerza tu ejército e inténtalo de nuevo.'))+
 (won?'<p class="balance">+'+fmt(reward)+' '+art(1)+'　+'+fmt(Math.round(reward/2)+b.loot)+' '+art(2)+'　🎖️ +1</p>':'<p></p>')+
 act(tr('Fronts de guerre','War Fronts','Frentes de guerra'),'rivals')+act(t('Multijoueur'),'world')+act(t('Base'),'close','action dark'))
}
function flipView(){
 const today=localDay()
 if(p.flipDay!==today){p.flipDay=today;p.flips=3;p.flipped=[];save()}
 const rewards=[['🪙',80],['💵',80],['💎',2],['🪙',150],['⭐',1],['💵',150],['🪙',60],['💎',1],['🎁',1]]
 show(tr('Cartes de ravitaillement','Supply flip cards','Cartas de suministros'),
 '<p>'+tr('Retourne 3 cartes par jour pour gagner des fournitures de guerre.','Flip 3 cards a day to win war supplies.','Voltea 3 cartas al día para ganar suministros de guerra.')+' · '+p.flips+' '+tr('restantes','left','restantes')+'</p>'+
 '<div class="flipGrid">'+rewards.map((r,i)=>p.flipped.includes(i)?'<div class="flipCard on">'+r[0]+'<small>+'+r[1]+'</small></div>':act(cardBack,'flipcard '+i,'flipCard')).join('')+'</div>'+
 act(tr('Retour','Back','Volver'),'rivals','action dark'))
}
function flipCard(i){
 const rewards=[['gold',80],['cash',80],['gem',2],['gold',150],['merit',1],['cash',150],['gold',60],['gem',1],['gem',3]]
 if(p.flips<=0||p.flipped.includes(i))return
 p.flips--;p.flipped.push(i)
 const [kind,amount]=rewards[i];p[kind]+=amount;save();tone(520,.4,.08,900);buzz(40)
 flipView();say('+'+amount+' '+kind)
}
const allyLines=()=>[tr('On tient le front Est, tiens bon !','Holding the East front, hang on!','¡Aguantamos el frente Este!'),tr('Quelqu’un pour un raid coordonné ?','Anyone up for a coordinated raid?','¿Alguien para una incursión coordinada?'),tr('Ma base vient de passer un niveau 🏗️','My base just leveled up 🏗️','Mi base acaba de subir de nivel 🏗️'),tr('Belle victoire hier, Commandant !','Great win yesterday, Commander!','¡Gran victoria ayer, Comandante!'),tr('Je t’envoie un cadeau 🎁','Sending you a gift 🎁','Te envío un regalo 🎁')]
function chatView(){
 if(!p.chat)p.chat=allyLines().slice(0,3).map((text,i)=>({from:rivalNames[i],text}))
 show(tr('Chat d’alliance','Alliance chat','Chat de alianza'),
 '<div class="chatBox">'+p.chat.slice(-12).map(m=>'<div class="'+(m.from===p.name||m.me?'me':'')+'"><b>'+clean(m.from)+'</b> '+String(m.text).replace(/[<>]/g,'')+'</div>').join('')+'</div>'+
 '<label><input id="chatText" maxlength="80" placeholder="'+tr('Message à l’alliance…','Message your alliance…','Mensaje a la alianza…')+'"></label>'+
 act(tr('Envoyer','Send','Enviar'),'chatsend')+act('🎁 '+tr('Envoyer un cadeau à un allié','Send a gift to an ally','Enviar un regalo a un aliado'),'gift','link')+
 act(tr('Retour','Back','Volver'),'rivals','action dark'))
 const box=panel.querySelector('.chatBox');box.scrollTop=box.scrollHeight
}
function chatSend(){
 const input=panel.querySelector('#chatText'),text=input.value.trim()
 if(!text)return
 p.chat.push({from:p.name||t('Commandant'),text,me:true})
 const reply=allyLines()[Math.floor(Math.random()*allyLines().length)]
 p.chat.push({from:rivalNames[Math.floor(Math.random()*rivalNames.length)],text:reply})
 save();chatView()
}
function giftAlly(){
 const today=localDay()
 if(p.giftDay===today){say(tr('Cadeau déjà envoyé aujourd’hui','Gift already sent today','Regalo ya enviado hoy'));return}
 p.giftDay=today;p.merit++;p.gold+=40;save();chatView();say('🎁 +40 '+tr('pièces','coins','monedas')+' · ★ +1')
}
function crateOpen(){
 if(p.crate>Date.now())return
 const gold=crateGold(),cash=150
 p.crate=Date.now()+crateDelay();p.gold+=gold;p.cash+=cash;save()
 if(panel.open)panel.close();home();buzz([50,50,120])
 const stage=document.createElement('div');stage.id='crateStage'
 const coins=Array.from({length:26},(_,i)=>'<i class="flyCoin" style="--x:'+(Math.random()*70-35)+'vw;--y:'+(-18-Math.random()*38)+'vh;--d:'+(Math.random()*.5)+'s">'+(i%3?'🪙':'💵')+'</i>').join('')
 stage.innerHTML='<div class="crateGlow"></div><div class="crateBox"><div class="crateLid"></div><div class="crateBody">★</div>'+coins+'</div><div class="crateLoot"><div>'+art(1)+' +'+gold+' '+tr('pièces','coins','monedas')+'</div><div>'+art(2)+' +'+cash+' '+tr('billets','cash','billetes')+'</div></div><button class="action" id="crateCollect">'+tr('Récupérer','Collect','Recoger')+'</button>'
 document.body.append(stage)
 tone(300,.5,.09,900);setTimeout(()=>tone(620,.6,.09,1240),650)
 stage.querySelector('#crateCollect').onclick=()=>{stage.remove();buzz(40)}
}
// --- Carte du monde : régions, départements, équipes -----------------------
const mapRegions=()=>[tr('Valmont','Valmont','Valmont'),tr('Alpina','Alpina','Alpina'),tr('Sierra','Sierra','Sierra'),tr('Boréal','Boreal','Boreal'),tr('Côte d’Azur','Azure Coast','Costa Azul'),tr('Désert d’Or','Golden Desert','Desierto de Oro')]
const deptNames=['Nord','Est','Sud','Ouest']
const teamList=()=>[{name:'AZUR',color:'#2f7fe0',icon:'🛡️'},{name:'SOLAR',color:'#e0a02f',icon:'☀️'},{name:'ONYX',color:'#3a3f4a',icon:'🌑'},{name:'Versailles Patriots',color:'#7a3fd1',icon:'🏰'},{name:'Tricolori Regiment',color:'#d13f3f',icon:'⭐'}]
function mapInit(){
 if(p.map)return
 p.map={region:0,attackDay:0,revenge:null,owners:mapRegions().map((_,r)=>[0,1,2,3].map(d=>(r+d)%5))}
 if(!p.team)p.team={name:'AZUR',color:'#2f7fe0',icon:'🛡️'}
 save()
}
const myTeamIndex=()=>Math.max(0,teamList().findIndex(t=>t.name===p.team?.name))
const regionScore=r=>p.map.owners[r].filter(o=>o===myTeamIndex()).length
function mapHome(){
 mapInit();document.body.append(toast)
 const r=p.map.region,score=regionScore(r)
 const pins=[[62,52],[30,30],[76,30],[24,66],[82,66],[46,80]]
 const money=(i,n,t)=>act(art(i)+fmt(n)+'<span class="plus">+</span>','shop '+t,'money')
 game.innerHTML=`<div class="mapScene">
 <header>${act(`<div class="avatar">${art(0)}<span class="level">${level()}</span></div><div class="name">${escapeName()}<span class="xp"><i style="width:${xp()%100}%"></i></span></div>`,'profile','player')}
 <div class="wallet">${money(1,p.gold,1)}${money(2,p.cash,2)}${money(3,p.gem,3)}<button aria-label="${t('Réglages')}" class="gear hudGear" data-do="settings"><img src="art/hud-options.webp" alt="Options"></button></div></header>
 ${act('<span>'+tr('OFFRE SPÉCIALE','SPECIAL OFFER','OFERTA ESPECIAL')+'</span><b>'+tr('OBTENIR','GET IT','OBTENER')+'</b>','shop','offerBanner')}
 <div class="mapTop">
  ${act('<img class="hudCard" src="art/hud-passe.webp" alt="Passe de combat">'+badge(passClaimable()),'pass','mapCard')}
  ${act('<img class="hudCard" src="art/hud-classements.webp" alt="Classements">','ranking','mapCard')}
  ${act('<img class="hudCard" src="art/hud-medailles.webp" alt="Médailles"><span class="medalCount">'+(p.medals||0)+'</span>','rivals','mapCard')}
 </div>
 <div class="worldMap">${mapRegions().map((name,i)=>`<button data-do="region ${i}" class="regionPin ${i===r?'now':i<r?'done':''}" style="left:${pins[i][0]}%;top:${pins[i][1]}%"><span class="compass">${i<r?'✓':'✦'}</span><small>${name}</small><b>${regionScore(i)}/4</b></button>`).join('')}</div>
 <div class="versus"><div>${p.team.icon}<b>${clean(p.team.name)}</b></div><strong>${score} - ${4-score}<small>${mapRegions()[r]}</small></strong><div>${teamList()[(myTeamIndex()+1)%5].icon}<b>${teamList()[(myTeamIndex()+1)%5].name}</b></div></div>
 <div class="fronts">${act('<i></i>'+tr('Entraînement','Training','Entrenamiento'),'training','worldBtn cityBtn')}${act('<i></i>'+tr('Fronts','Fronts','Frentes'),'rivals','worldBtn frontsBtn')}${act('<i></i>'+t('Multijoueur'),'world','worldBtn')}</div>
 <nav class="dock hudDock">${act('<img src="art/hud-base.webp" alt="BASE">','basehome')}${act('<img src="art/hud-groupe.webp" alt="GROUPE">','team')}${act('<img src="art/hud-nouvelles.webp" alt="NOUVELLES">'+badge(pendingOrders()),'missions')}${act('<img src="art/hud-tchat.webp" alt="TCHAT">','chat')}</nav></div>`
 baseVideo?.pause()
}
function regionView(r){
 mapInit();p.map.pendingRegion=r;save();if(panel.open)panel.close()
 const today=localDay(),canAttack=p.map.attackDay!==today,score=regionScore(r)
 const feed=[['Laurent',8260,108,4,1],['Anton',8,56,3,0],['Game',19400,56,7,1],['Adrian',23,56,6,0],['David',10200,56,5,0]]
 game.innerHTML=`<div class="regionScene">
 <div class="regionHead">${act('⬅','maphome','backBtn')}<div class="regionTitle"><span>✦</span><b>${mapRegions()[r]}</b><small>${tr('Front défensif','Defensive front','Frente defensivo')} ${mapRegions()[r]}</small></div>${act('ℹ️','rivals','backBtn')}</div>
 <div class="versus regionVersus"><div>${p.team.icon}<b>${clean(p.team.name)}</b></div><strong>${score} - ${4-score}<small>${tr('JOUR','DAY','DÍA')} ${1+(localDay()%7)}/7</small></strong><div>${teamList()[(myTeamIndex()+1)%5].icon}<b>${teamList()[(myTeamIndex()+1)%5].name}</b></div></div>
 <div class="sectorMap">${p.map.owners[r].map((owner,d)=>{
  const mine=owner===myTeamIndex(),team=teamList()[owner]
  return `<button data-do="${mine?'maphome':'dept '+d}" class="sector s${d} ${mine?'mine':'enemy'}" style="--team:${team.color}"><span class="flag">${mine?'🚩':'🏴'}</span><b>${deptNames[d]}</b><small>${team.icon} ${team.name}</small>${mine?'<strong>✓</strong>':'<strong>⚔️ '+(canAttack?tr('Attaquer','Attack','Atacar'):tr('Demain','Tomorrow','Mañana'))+'</strong>'}</button>`
 }).join('')}</div>
 ${p.map.revenge?act('⚔️ '+tr('Revanche !','Revenge!','¡Revancha!')+' '+teamList()[p.map.revenge.team].name,'revenge','revengeBtn'):''}
 <div class="victoryBar"><div class="medalsRow"><span>✦</span><span>🥉</span><span>🥈</span><span>🥇</span></div><div class="bar"><i style="width:${score*25}%"></i></div><small>${tr('Victoires','Victories','Victorias')} ${score}/4</small></div>
 <div class="warFeed"><h3>✦ ${tr('FRONT DÉFENSIF','DEFENSIVE FRONT','FRENTE DEFENSIVO')} ${mapRegions()[r].toUpperCase()} - ${tr('GUERRE','WAR','GUERRA')} ${1+(localDay()%7)}/7</h3>
 ${feed.map(([n,a,b,sec,won])=>`<div class="feedRow ${won?'won':''}"><span>${won?'🚩':'🏴'}</span><div><b>${fmt(a)} ≫≪ ${b}</b><small>${n} ${won?tr('attaque et capture le','attacks and captures','ataca y captura el'):tr('attaque et échoue à capturer le','attacks and fails to capture','ataca y no captura el')} SECTEUR ${sec}</small></div></div>`).join('')}</div>
 <nav class="dock hudDock">${act('<img src="art/hud-base.webp" alt="BASE">','basehome')}${act('<img src="art/hud-groupe.webp" alt="GROUPE">','team')}${act('<img src="art/hud-nouvelles.webp" alt="NOUVELLES">','missions')}${act('<img src="art/hud-tchat.webp" alt="TCHAT">','chat')}</nav></div>`
 baseVideo?.pause()
}
function deptBattle(d){
 mapInit()
 if(p.map.attackDay===localDay()){say(tr('Attaque du jour déjà utilisée','Daily attack already used','Ataque diario ya usado'));return}
 p.map.attackDay=localDay();p.map.pendingDept=d;p.map.region=p.map.pendingRegion??p.map.region;save();panel.close()
 startStrike('dept',d)
}
function revengeBattle(){
 if(!p.map?.revenge)return
 if(panel.open)panel.close();startStrike('revenge',p.map.revenge.dept)
}
function settleDept(b,won){
 const r=p.map.region,d=b.level
 p.deploy+=b.used;let reward=0
 if(b.mode==='revenge'){
  if(won){p.map.owners[r][d]=myTeamIndex();reward=200;p.medals=(p.medals||0)+1}
  p.map.revenge=null
 }else if(won){
  const previous=p.map.owners[r][d]
  p.map.owners[r][d]=myTeamIndex();reward=Math.round(250*coinMul());p.medals=(p.medals||0)+1;p.domination=(p.domination||0)+50
  // L'équipe rivale prépare sa revanche pour demain.
  p.map.revenge={team:previous,dept:d,day:localDay()+1}
  if(regionScore(r)===4&&r<5){p.map.region=r+1;reward+=500;say('🎉 '+tr('Région conquise !','Region conquered!','¡Región conquistada!'))}
 }
 if(won){p.gold+=reward;p.cash+=Math.round(reward/2);passPoints(15)}else passPoints(3)
 battle=null;save();home();tone(won?450:260,.6,.1,won?1050:65);buzz(won?[60,50,60,50,140]:[180,60,180])
 show(won?t('Victoire !'):t('Défaite'),row(won?7:9,b.heading,won?tr('Département conquis pour ton équipe !','Department conquered for your team!','¡Departamento conquistado para tu equipo!'):tr('L’équipe rivale garde le département.','The rival team keeps the department.','El equipo rival conserva el departamento.'))+
 (won?'<p class="balance">+'+fmt(reward)+' '+art(1)+'　🎖️ +1</p>':'<p></p>')+
 act('🗺️ '+tr('Carte','Map','Mapa'),'maphome')+act(tr('Région','Region','Región'),'region '+p.map.region,'action dark'))
}
function teamView(){
 mapInit()
 show(tr('Groupe','Group','Grupo'),
 '<p>'+tr('Ton équipe','Your team','Tu equipo')+' : '+p.team.icon+' <b>'+clean(p.team.name)+'</b></p>'+
 teamList().map((team,i)=>row(7,team.icon+' '+team.name,(120+i*37)+' '+tr('membres','members','miembros'),p.team.name===team.name?'<strong>✓</strong>':act(tr('Rejoindre','Join','Unirse'),'jointeam '+i))).join('')+
 '<label>'+tr('Créer ton équipe','Create your team','Crea tu equipo')+' <input id="teamName" maxlength="18" placeholder="'+tr('Nom de l’équipe','Team name','Nombre del equipo')+'"></label>'+
 act('🏰 '+tr('Créer','Create','Crear'),'createteam')+
 act('💬 '+tr('Chat d’alliance','Alliance chat','Chat de alianza'),'chat','link'))
}
function joinTeam(i){p.team={...teamList()[i]};save();teamView();say(p.team.icon+' '+p.team.name)}
function createTeam(){
 const name=panel.querySelector('#teamName').value.trim()
 if(name.length<3){say(tr('Nom trop court','Name too short','Nombre demasiado corto'));return}
 p.team={name,color:'#ffd050',icon:'🏰'};save();teamView();say('🏰 '+name)
}
