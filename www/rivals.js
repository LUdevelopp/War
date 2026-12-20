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
 act('⚔️ '+tr('Guerre des secteurs','Sector war','Guerra de sectores')+(p.war&&!p.war.done?' · '+tr('Jour','Day','Día')+' '+warDay(p.war)+'/7':''),'war open')+
 '<p>🎖️ '+rank()+' · '+(p.medals||0)+' '+tr('médailles','medals','medallas')+' · 👑 '+(p.domination||0)+' '+tr('domination','domination','dominación')+'</p>'+
 [0,1,2,3,4].map(i=>act((front>i?'✓ ':front===i?'🛡️ ':'🔒 ')+frontNames()[i]+' · ≫ '+sectorGoal('front',i),'front '+i,front===i?'action':'action dark')).join('')+
 (offensive?[0,1,2,3,4].map(i=>act((front>5+i?'✓ ':front===5+i?'⚔️ ':'🔒 ')+tr('Offensive','Offensive','Ofensiva')+' '+frontNames()[i]+' · ≫ '+sectorGoal('front',5+i),'front '+(5+i),front===5+i?'action':'action dark')).join(''):'<p>🔒 '+tr('Gagne les 5 fronts défensifs pour débloquer les offensives.','Win the 5 defensive fronts to unlock offensives.','Gana los 5 frentes defensivos para desbloquear las ofensivas.')+'</p>')+
 act('🏴‍☠️ '+tr('Raid sur un rival','Raid a rival','Incursión a un rival')+(raidReady?'':' · '+Math.ceil((p.raidAt-Date.now())/60000)+' min'),'raid',raidReady?'action':'action dark')+
 (defendReady?act('🚨 '+tr('Défendre la base !','Defend the base!','¡Defiende la base!'),'defend'):'')+
 act('🃏 '+tr('Cartes de ravitaillement','Supply flip cards','Cartas de suministros'),'flip','link')+
 act('💬 '+tr('Radio simulée','Simulated radio','Radio simulada'),'chat','link'))
}
function settleRival(b,won){
 const kind=b.mode
 p.deploy+=b.used
 dayOrders();p.orders.units+=b.used;eventProgress(b,won)
 if(won){p.orders.wins++;p.frontWins++}
 if(!p.defendAt)p.defendAt=Date.now()+3600000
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
const supplies=[['gold',80],['cash',80],['gem',2],['gold',150],['merit',1],['cash',150],['gold',60],['gem',1],['gem',3]]
function flipView(){
 const today=localDay()
 if(p.flipDay!==today||!p.deck){
  if(p.flipDay!==today){p.flipDay=today;p.flips=3;p.flipped=[]}
  p.deck=Array.from({length:9},(_,i)=>i)
  const open=p.deck.filter(i=>!p.flipped.includes(i))
  for(let i=open.length-1;i>0;i--){
   const a=open[i],b=open[Math.floor(Math.random()*(i+1))]
   ;[p.deck[a],p.deck[b]]=[p.deck[b],p.deck[a]]
  }
  save()
 }
 const rewards=supplies.map(([kind,value])=>[kind==='merit'?'★':art(['','gold','cash','gem'].indexOf(kind)),value])
 show(tr('Cartes de ravitaillement','Supply flip cards','Cartas de suministros'),
 '<p>'+tr('Retourne 3 cartes par jour pour gagner des fournitures de guerre.','Flip 3 cards a day to win war supplies.','Voltea 3 cartas al día para ganar suministros de guerra.')+' · '+p.flips+' '+tr('restantes','left','restantes')+'</p>'+
 '<div class="flipGrid">'+p.deck.map(j=>rewards[j]).map((r,i)=>p.flipped.includes(i)?'<div class="flipCard on">'+r[0]+'<small>+'+r[1]+'</small></div>':act(cardBack,'flipcard '+i,'flipCard')).join('')+'</div>'+
 act(tr('Retour','Back','Volver'),'rivals','action dark'))
 const cards=panel.querySelector('.flipGrid')
 applyBack(cards)
}
function flipCard(i){
 if(p.flipDay!==localDay())return flipView()
 if(!Number.isInteger(i)||i<0||i>8||p.flips<=0||p.flipped.includes(i))return
 p.flips--;p.flipped.push(i)
 const [kind,amount]=supplies[p.deck[i]];p[kind]+=amount;save();tone(520,.4,.08,900);buzz(40)
 flipView();say('+'+amount+' '+({gold:t('Or'),cash:t('Billets'),gem:t('Gemmes'),merit:'★'})[kind])
}
const allyLines=()=>[tr('On tient le front Est, tiens bon !','Holding the East front, hang on!','¡Aguantamos el frente Este!'),tr('Quelqu’un pour un raid coordonné ?','Anyone up for a coordinated raid?','¿Alguien para una incursión coordinada?'),tr('Ma base vient de passer un niveau 🏗️','My base just leveled up 🏗️','Mi base acaba de subir de nivel 🏗️'),tr('Belle victoire hier, Commandant !','Great win yesterday, Commander!','¡Gran victoria ayer, Comandante!'),tr('Je t’envoie un cadeau 🎁','Sending you a gift 🎁','Te envío un regalo 🎁')]
function chatView(){
 if(!p.chat)p.chat=allyLines().slice(0,3).map((text,i)=>({from:rivalNames[i],text}))
 show(tr('Radio simulée','Simulated radio','Radio simulada'),
 '<div class="chatBox">'+p.chat.slice(-12).map(m=>'<div class="'+(m.from===p.name||m.me?'me':'')+'"><b>'+clean(m.from)+'</b> '+String(m.text).replace(/[<>]/g,'')+'</div>').join('')+'</div>'+
 '<label><input id="chatText" maxlength="80" placeholder="'+tr('Message à l’alliance…','Message your alliance…','Mensaje a la alianza…')+'"></label>'+
 act(tr('Envoyer','Send','Enviar'),'chatsend')+act('🎁 '+tr('Prime radio du jour','Daily radio bonus','Bono de radio diario'),'gift','link')+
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
 panel.close();home();buzz([50,50,120])
 const stage=document.createElement('div');stage.id='crateStage'
 const coins=Array.from({length:26},(_,i)=>'<i class="flyCoin" style="--x:'+(Math.random()*70-35)+'vw;--y:'+(-18-Math.random()*38)+'vh;--d:'+(Math.random()*.5)+'s">'+(i%3?'🪙':'💵')+'</i>').join('')
 stage.innerHTML='<div class="crateGlow"></div><div class="crateBox"><div class="crateLid"></div><div class="crateBody">★</div>'+coins+'</div><div class="crateLoot"><div>'+art(1)+' +'+gold+' '+tr('pièces','coins','monedas')+'</div><div>'+art(2)+' +'+cash+' '+tr('billets','cash','billetes')+'</div></div><button class="action" id="crateCollect">'+tr('Récupérer','Collect','Recoger')+'</button>'
 document.body.append(stage)
 tone(300,.5,.09,900);setTimeout(()=>tone(620,.6,.09,1240),650)
 stage.querySelector('#crateCollect').onclick=()=>{stage.remove();buzz(40)}
}
