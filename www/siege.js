// Valmont is a separate solo operation. Its rules never run in network duels.
const tr=(fr,en,es)=>localText([fr,en,es])
const heroes=['Dorian','Inès','Viktor']
const portrait=i=>'<i class="heroFace" style="--face:'+i*50+'%"></i>'
const abilities=()=>[
 [tr('Barrage','Barrage','Barrera de fuego'),tr('Inflige 255 dégâts à la vague.','Deal 255 damage to the wave.','Inflige 255 de daño a la oleada.')],
 [tr('Secours','Rescue','Rescate'),tr('Restaure 280 PV à la ville.','Restore 280 city HP.','Recupera 280 de vida en la ciudad.')],
 [tr('Surcharge','Overdrive','Sobrecarga'),tr('Gagne 6 énergies et bloque les ennemis pendant 4 s.','Gain 6 energy and freeze enemies for 4s.','Gana 6 de energía e inmoviliza al enemigo 4 s.')]
]
const localDay=()=>Math.floor(Date.now()/86400000)
const weather=()=>[
 tr('Crépuscule · visibilité normale','Dusk · normal visibility','Atardecer · visibilidad normal'),
 tr('Pluie · tourelle −15 %','Rain · turret −15%','Lluvia · torreta −15 %'),
 tr('Neige · ripostes ralenties','Snow · slower counterfire','Nieve · velocidad reducida un 20 %')
]
const cityName=()=>tr('Défense de Valmont','Defend Valmont','Defiende Valmont')
const cityPrize=()=>p.cityWins?180:950
function defenseMenu(keepScroll=false){
 const scroll=keepScroll?panel.querySelector('section').scrollTop:0
 const [name,desc]=abilities()[p.hero],price=750*(p.armor+1)
 const lanes=aircraftNames()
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
 <small>${tr('Tire si la cible choisie est sans bouclier.','Fires when this target is unshielded.','Dispara cuando este objetivo no tiene escudo.')}</small></div>
 ${p.armor===3?t('Niveau maximum atteint'):act(t('Améliorer')+' +4　'+art(1)+fmt(price),'armor','action dark')}
 <small>${t('Or')} · ${fmt(p.gold)}</small></div></div>
 <p class="objective">${tr('Repousse trois vagues et Titan en 75 s.','Stop three waves and Titan in 75s.','Frena tres oleadas y al Titán en 75 s.')} ${strikeHelp()}</p>
 <div class="siegeFoot">${act('▷ '+tr('Cinématique','Cinematic','Cinemática'),'movie','link')}${act(tr('Défendre','Defend','Defender')+'　'+art(1)+'+'+cityPrize(),'defend')}</div>`
 hub(cityName(),html,'siegeMenu')
 panel.querySelector('section').scrollTop=scroll
}
function configureSiege(b){
 Object.assign(b,{weather:localDay()%3,wave:1,powerAt:0,frozen:0,gunAt:1,capacity:b.blue+120})
 b.blue=b.capacity
 const field=game.querySelector('.snowfield')
 field.insertAdjacentHTML('beforeend','<button data-do="power" class="airPower">'+portrait(p.hero)+'<small></small></button>')
 game.querySelectorAll('.hostile')[p.fort].classList.add('turretMark')
 if(b.weather&&!p.reduce){
  const rain=document.createElement('div')
  rain.className='precip '+(b.weather===1?'rain':'snow')
  for(let i=0;i<42;i++)rain.insertAdjacentHTML('beforeend','<i style="left:'+((i*37)%109)+'%;animation-delay:-'+(i*.63)+'s"></i>')
  field.append(rain)
 }
}
function usePower(){
 const b=battle
 if(!b?.city||b.paused||b.elapsed<b.powerAt||b.phase!=='ready')return
 if(p.hero===1&&b.blue===b.capacity)return say(tr('Santé maximale','Full health','Salud máxima'))
 b.powerAt=b.elapsed+20
 if(p.hero===0){
  b.red=Math.max(0,b.red-255)
  tracers(game.querySelector('.airPower'),game.querySelector('.tug'),'−255')
 }
 if(p.hero===1)b.blue=Math.min(b.capacity,b.blue+280)
 if(p.hero===2){b.energy=Math.min(50,b.energy+6);b.frozen=b.elapsed+4}
 tone(160,.55,.09,710)
 strikeLog(abilities()[p.hero][0])
 paintStrike(b)
}
function siegeTick(b){
 if(b.red===0&&b.wave<3){
  b.wave++
  b.red=b.wave===2?1400:2000
  b.retaliate=4
  if(b.wave===3){
   game.querySelector('.cityOp').classList.add('titanWave')
   game.querySelector('.opsTop>div').insertAdjacentHTML('afterbegin',art(13))
   say(tr('Titan approche !','Titan incoming!','¡Se acerca Titán!'))
  }
  paintStrike(b)
 }
 if(b.red>0&&b.elapsed>=b.gunAt&&b.phase==='ready'&&p.fort!==b.turn%3){
  const damage=Math.round((8+p.armor*4)*(b.weather===1?.85:1))
  b.red=Math.max(b.wave<3?1:0,b.red-damage)
  b.gunAt=b.elapsed+1
  tracers(game.querySelectorAll('.blueTeam')[p.fort],game.querySelector('.turretMark'),'−'+damage)
  paintStrike(b)
 }
}
function siegeHud(b){
 const btn=game.querySelector('.airPower')
 btn.disabled=b.powerAt>b.elapsed||b.phase!=='ready'
 btn.querySelector('small').textContent=b.powerAt>b.elapsed?Math.ceil(b.powerAt-b.elapsed)+' s':abilities()[p.hero][0]
}
function endSiege(b,won){
 const reward=cityPrize()
 p.deploy+=b.used
 if(won){p.gold+=reward;p.cash+=reward;p.cityWins++;p.heroesWon|=1<<p.hero}
 if(won)p.titans++
 recordMission(b,won)
 battle=null;save();home()
 tone(won?450:260,.6,.1,won?1050:65);buzz(won?[60,50,60,50,140]:[180,60,180])
 show(won?tr('Valmont sauvée !','Valmont saved!','¡Valmont a salvo!'):t('Défaite'),
 row(won?7:13,heroes[p.hero]+' · '+(won?3:b.wave-1)+' / 3',won?tr('Les trois vagues ont été repoussées.','All three waves repelled.','Tres oleadas repelidas.'):tr('Vise le +25 % et utilise ton héros.','Aim for +25% and use your hero.','Apunta al +25 % y usa tu héroe.'))+
 (won?'<p class="balance">+'+reward+art(1)+'　+'+(reward+b.loot)+art(2)+'</p>':'<br>')+
 act(t('Missions'),'missions')+act(t('Rejouer'),'city','action dark'))
}
