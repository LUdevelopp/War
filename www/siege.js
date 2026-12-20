// Valmont is a separate solo operation. Its rules never run in network duels.
const tr=(fr,en,es)=>localText([fr,en,es])
const heroes=['Dorian','Inès','Viktor']
const portrait=i=>'<i class="heroFace" style="--face:'+i*50+'%"></i>'
const abilities=()=>[
 [tr('Barrage','Barrage','Barrera de fuego'),tr('Inflige 85 dégâts à tous les ennemis.','Deal 85 damage to every enemy.','Inflige 85 de daño a todos los enemigos.')],
 [tr('Secours','Rescue','Rescate'),tr('Répare 100 PV en ville et soigne chaque unité de 60 PV.','Restore 100 city HP and 60 HP per unit.','Recupera 100 de vida en la ciudad y 60 por unidad.')],
 [tr('Surcharge','Overdrive','Sobrecarga'),tr('Gagne 6 énergies et bloque les ennemis pendant 4 s.','Gain 6 energy and freeze enemies for 4s.','Gana 6 de energía e inmoviliza al enemigo 4 s.')]
]
const localDay=()=>Math.floor(Date.now()/86400000)
const weather=()=>[
 tr('Crépuscule · visibilité normale','Dusk · normal visibility','Atardecer · visibilidad normal'),
 tr('Pluie · portée réduite de 15 %','Rain · 15% less range','Lluvia · 15 % menos de alcance'),
 tr('Neige · vitesse réduite de 20 %','Snow · 20% slower movement','Nieve · velocidad reducida un 20 %')
]
const cityName=()=>tr('Défense de Valmont','Defend Valmont','Defiende Valmont')
const cityPrize=()=>p.cityWins?180:950
function defenseMenu(keepScroll=false){
 const scroll=keepScroll?panel.querySelector('section').scrollTop:0
 const [name,desc]=abilities()[p.hero],price=750*(p.armor+1)
 const lanes=[tr('Nord','North','Norte'),tr('Centre','Center','Centro'),tr('Sud','South','Sur')]
 const html=`<div class="siegeCover">
 <span>VALMONT　/　03:17</span><strong>${tr('Tenir la ligne','Hold the line','Resiste')}</strong>
 <small>${weather()[localDay()%3]}</small></div>
 <div class="loadout">
 <div><h3>${tr('Choisis ton héros','Pick a hero','Elige a tu héroe')}</h3>
 <div class="heroList">${heroes.map((n,i)=>`<button data-do="hero ${i}" aria-pressed="${p.hero===i}">${portrait(i)}${n}</button>`).join('')}</div>
 <div class="briefText"><b>${name} · 20 s</b><small>${desc}</small></div></div>
 <div><h3>${tr('Poste de défense','Defense post','Puesto defensivo')}</h3>
 <div class="laneList">${lanes.map((n,i)=>`<button data-do="fort ${i}" aria-pressed="${p.fort===i}">${n}</button>`).join('')}</div>
 <div class="briefText">${tr('Tourelle','Turret','Torreta')} · ${8+p.armor*4} ${tr('dégâts / s','damage / s','daño / s')}
 <small>${tr('Protège la première moitié de cette route.','Guards the first half of this lane.','Protege la primera mitad de esta ruta.')}</small></div>
 ${p.armor===3?t('Niveau maximum atteint'):act(t('Améliorer')+' +4　'+art(1)+fmt(price),'armor','action dark')}
 <small>${t('Or')} · ${fmt(p.gold)}</small></div></div>
 <p class="objective">${tr('Déploie tes unités sur les trois routes. Élimine les trois vagues et le char Titan en 75 s sans perdre la ville.','Deploy on three lanes. Clear three waves and destroy Titan in 75s without losing the city.','Despliega en tres rutas. Elimina las tres oleadas y al Titán en 75 s sin perder la ciudad.')}</p>
 <div class="siegeFoot">${act('▷ '+tr('Cinématique','Cinematic','Cinemática'),'movie','link')}${act(tr('Défendre','Defend','Defender')+'　'+art(1)+'+'+cityPrize(),'defend')}</div>`
 hub(cityName(),html,'siegeMenu')
 panel.querySelector('section').scrollTop=scroll
}
function configureSiege(){
 const b=battle
 Object.assign(b,{weather:localDay()%3,step:0,powerAt:0,frozen:0,gunAt:0,kills:0,bossDown:false})
 game.querySelector('.field').classList.add('cityField')
 game.querySelector('.division>div').firstChild.textContent='Valmont '
 game.querySelector('.red.division>div').firstChild.textContent=tr('Vague ','Wave ','Oleada ')
 game.insertAdjacentHTML('beforeend',`<div class="sentry" style="top:${39+p.fort*16.5}%"><svg viewBox="0 0 96 80" stroke="#051832" stroke-width="3" stroke-linejoin="round">
 <defs><linearGradient id="steel" x2="0" y2="1"><stop stop-color="#b1e6ff"/><stop offset=".24" stop-color="#3283c7"/><stop offset="1" stop-color="#143458"/></linearGradient></defs>
 <path fill="#182943" d="M8 49H61L73 76H0Z"/><path fill="url(#steel)" d="M10 40H57L64 60H2Z"/>
 <g class="tubes"><path fill="#87accf" d="M43 32L86 24L89 33L44 43Z"/><path fill="#243f66" d="M76 24L91 21L94 34L79 36Z"/></g>
 <path fill="url(#steel)" d="M9 22L37 15L54 26L56 43L12 49L4 42Z"/>
 <path stroke="#6efaff" d="M12 30L34 25M18 37L24 36"/><path stroke="#ffcc57" stroke-width="6" d="M9 68H54"/></svg><b>+${8+p.armor*4}</b></div>
 <button data-do="power" class="ability">${portrait(p.hero)}<span>${abilities()[p.hero][0]}<small></small></span></button>
 <div class="conditions">${weather()[b.weather]}</div>`)
 if(b.weather&&!p.reduce){
  const rain=document.createElement('div')
  rain.className='precip '+(b.weather===1?'rain':'snow')
  for(let i=0;i<58;i++)rain.insertAdjacentHTML('beforeend','<i style="left:'+((i*37)%109)+'%;animation-delay:-'+(i*.63)+'s"></i>')
  game.append(rain)
 }
}
function usePower(){
 const b=battle
 if(!b?.city||b.paused||b.elapsed<b.powerAt)return
 if(p.hero===0&&!b.army.some(u=>u.team))return say(tr('Aucune cible','No target','Sin objetivos'))
 if(p.hero===1&&b.hp[0]===b.max[0]&&!b.army.some(u=>!u.team&&u.hp<u.max))return say(tr('Santé maximale','Full health','Salud máxima'))
 b.powerAt=b.elapsed+20
 if(p.hero===1)b.hp[0]=Math.min(b.max[0],b.hp[0]+100)
 if(p.hero===2){b.energy=Math.min(10,b.energy+6);b.frozen=b.elapsed+4}
 for(const u of b.army){
  if(u.team&&p.hero===0)u.hp-=85
  if(!u.team&&p.hero===1)u.hp=Math.min(u.max,u.hp+60)
  if(!p.reduce)u.el.animate([{filter:'brightness(3)'},{filter:'none'}],{duration:570})
 }
 tone(160,.55,.09,710)
 say(abilities()[p.hero][0])
}
// [second, lane, unit, optional boss]. A lull before each wave lets energy recover.
const assault=[[1,1,0],[4,0,0],[7,2,0],[10,1,1],[17,0,1],[19,2,2],[23,1,0],[26,0,0],[29,2,1],[36,1,1,1],[39,0,2],[42,2,0],[46,1,0],[48,2,1]]
function siegeTick(b){
 const event=assault[b.step]
 if(event&&b.elapsed>=event[0]){
  spawn(1,event[1],event[2]);b.step++
  if(event[3]){
   const u=b.army.at(-1)
   u.max=u.hp=620;u.damage=65;u.boss=true
   u.el.classList.add('titan')
   u.el.insertAdjacentHTML('afterbegin','<strong>TITAN</strong>')
   u.el.querySelector('.art').remove()
   const hull=document.createElement('canvas')
   hull.width=416;hull.height=194;u.el.append(hull)
   u.turret=hull.getContext('2d')
   say(tr('Titan arrive au centre !','Titan incoming in the center!','¡Titán llega al centro!'))
   tone(120,.8,.15,36)
  }
 }
 if(b.elapsed>=b.gunAt){
  const target=b.army.filter(u=>u.team&&u.lane===p.fort&&u.x<51&&u.hp>0).sort((a,b)=>a.x-b.x)[0]
  if(target){
   shot({type:0,lane:p.fort,x:4},target)
   if(!p.reduce)game.querySelector('.tubes').animate([{transform:'translateX(-7px)'},{transform:'none'}],{duration:280})
   target.hp-=8+p.armor*4;b.gunAt=b.elapsed+1
  }
 }
}
function siegeHud(b){
 const boss=b.army.find(u=>u.boss)
 if(boss){
  const c=boss.turret
  c.clearRect(0,0,416,194)
  drawTitan(c,243,185,1,p.reduce?-1:1.35-boss.cool,p.reduce?0:b.elapsed)
 }
 const wave=b.elapsed>=36?3:b.elapsed>=17?2:1
 const el=game.querySelector('#red')
 el.textContent=wave+' / 3'
 el.nextElementSibling.firstChild.style.width=(100*b.kills/assault.length)+'%'
 const btn=game.querySelector('.ability')
 btn.disabled=b.powerAt>b.elapsed
 btn.querySelector('small').textContent=btn.disabled?Math.ceil(b.powerAt-b.elapsed)+' s':tr('Prêt','Ready','Listo')
}
function endSiege(b,won){
 const reward=cityPrize()
 p.deploy+=b.used
 if(won){p.gold+=reward;p.cash+=reward;p.cityWins++;p.heroesWon|=1<<p.hero}
 if(b.bossDown)p.titans++
 recordMission(b,won)
 battle=null;save();home()
 tone(won?450:260,.6,.1,won?1050:65)
 show(won?tr('Valmont sauvée !','Valmont saved!','¡Valmont a salvo!'):t('Défaite'),
 row(won?7:13,heroes[p.hero]+' · '+b.kills+' / '+assault.length,won?tr('Les trois vagues ont été repoussées.','All three waves repelled.','Tres oleadas repelidas.'):tr('Envoie tes hélicoptères contre Titan au centre.','Send helicopters against Titan in the center.','Envía helicópteros contra Titán por el centro.'))+
 (won?'<p class="balance">+'+reward+art(1)+'　+'+reward+art(2)+'</p>':'<br>')+
 act(t('Missions'),'missions')+act(t('Rejouer'),'city','action dark'))
}
