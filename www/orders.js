// Daily orders use a UTC day; finished battles in every mode advance them.
function dayOrders(){
 const day=localDay()
 if(p.orders?.day!==day)p.orders={day,units:0,wins:0,online:0,claimed:[]}
 const d=p.orders,n=12+(day%3)*3
 return [
  [tr('Mobilisation','Mobilization','Movilización')+' · '+tr('assauts','strikes','asaltos'),d.units,n,12,1,180],
  [tr('Victoires','Victories','Victorias'),d.wins,2+day%2,15,2,220],
  [tr('Duels en ligne','Online duels','Duelos en línea'),d.online||0,1,8,3,3]
 ]
}
function recordMission(b,won){
 dayOrders()
 p.orders.units+=b.used
 if(won){
  p.merit++;p.orders.wins++
  p.valor+=5
  passPoints(5)
 }else passPoints(2)
}
const passSteps=[[20,1,250],[50,2,300],[90,3,4],[140,1,450],[210,2,550],[300,3,12]]
const honors=()=>[
 [tr('Recrue en ligne','Online rookie','Recluta en línea'),tr('Duels en ligne gagnés','Online duels won','Duelos en línea ganados'),p.onlineWins,1],
 [tr('Chasseur de duels','Duel hunter','Cazador de duelos'),tr('Duels en ligne gagnés','Online duels won','Duelos en línea ganados'),p.onlineWins,10],
 [tr('État-major','High command','Alto mando'),tr('Duels en ligne gagnés','Online duels won','Duelos en línea ganados'),p.onlineWins,25],
 [tr('Instructeur','Instructor','Instructor'),tr('Victoires en entraînement','Training wins','Victorias en entrenamiento'),p.trainingWins,10],
 [tr('Vétéran','Veteran','Veterano'),t('Victoires'),p.onlineWins+p.trainingWins+p.frontWins,25],
 [tr('Architecte','Architect','Arquitecto'),t('améliorations'),upgrades(),12]
]
const orderTabs=()=>[tr('Du jour','Daily','Diarias'),tr('Objectifs','Objectives','Objetivos'),tr('Passe de combat','Combat pass','Pase de combate'),tr('Médailles','Medals','Medallas')]
function objectives(tab){
 if(tab===0)return dayOrders()
 if(tab===1)return missions().map(([name,n,total],i)=>[name,n,total,[6,9,12,15,10][i],3,[1,2,3,5,10][i]])
 return passSteps.map(([goal,currency,value],i)=>[tr('Palier','Tier','Nivel')+' 0'+(i+1),p.valor,goal,currency,currency,value])
}
const collected=tab=>[p.orders.claimed,p.claimed,p.pass][tab]
const pendingOrders=()=>[0,1].reduce((n,tab)=>n+objectives(tab).filter(([,v,g],i)=>v>=g&&!collected(tab).includes(i)).length,0)
const ribbons=(n,symbol='★')=>'<i class="ribbon r'+n+'"><b>'+symbol+'</b></i>'
function orders(tab=0){
 if(tab===2)return passView()
 const names=orderTabs()
 const left=remaining((localDay()+1)*86400000)
 const header=[tr('Nouveaux ordres dans ','New orders in ','Nuevas órdenes en ')+left,tr('Objectifs permanents','Permanent objectives','Objetivos permanentes'),tr('Bravoure','Valor','Valor')+' · '+p.valor+' / 300',honors().filter(([, ,n,k])=>n>=k).length+' / 6 '+names[3]][tab]
 const tabs=names.map((name,i)=>`<button data-do="missions ${i}" aria-pressed="${tab===i}">${name}</button>`).join('')
 const body=tab===3?'<div class="medals">'+honors().map(([title,desc,n,k],i)=>`<div class="${n>=k?'earned':''}">${ribbons(i,['✦','◆','III','⚑','★','✚'][i])}${title}<small>${desc} · ${Math.min(n,k)}/${k}</small></div>`).join('')+'</div>':
 objectives(tab).map(([name,n,k,icon,currency,value],i)=>{
  const claimed=collected(tab).includes(i)
  const reward=art(currency)+' '+value
  return `<div class="task ${claimed?'paid':''}">${art(icon)}<div>${name}
  <div class="progress"><div><i style="width:${Math.min(100,n*100/k)}%"></i></div>${Math.min(n,k)}/${k}</div></div>
  ${claimed?'<strong>✓</strong>':n>=k?act(reward,'collect '+i):'<span>'+reward+'</span>'}</div>`
 }).join('')
 hub(t('Missions'),`<div class="orderHead"><small>VALMONT　/　01</small>${header}</div>
 <div class="orderTabs">${tabs}</div>
 <div class="tasks">${body}</div>
 <div class="extras">${act(t('Multijoueur'),'world')}${act(tr('Entraînement','Training','Entrenamiento'),'training','action dark')}</div>`,'ordersPanel')
 panel.dataset.tab=tab;panel.dataset.day=localDay()
}
setInterval(()=>{
 if(!panel.matches('.ordersPanel[open]')||panel.dataset.tab!=='0')return
 if(+panel.dataset.day!==localDay()){home();orders();return}
 const el=panel.querySelector('.orderHead')
 el.lastChild.textContent=el.lastChild.textContent.slice(0,-8)+remaining((localDay()+1)*86400000)
},1000)
function collectOrder(i){
 const tab=Number(panel.dataset.tab)
 if(!panel.matches('.ordersPanel[open]')||tab>2)return
 if(tab===0&&+panel.dataset.day!==localDay())return orders()
 const goal=objectives(tab)[i]
 if(!goal||goal[1]<goal[2]||collected(tab).includes(i))return
 collected(tab).push(i)
 p[['','gold','cash','gem'][goal[4]]]+=goal[5]
 const scroll=panel.querySelector('section').scrollTop
 save();home();orders(tab);panel.querySelector('section').scrollTop=scroll
 tone(660,.32,.08,1320)
}
function league(wins){
 const titles=['Recrue|Recruit|Recluta','Bronze|Bronze|Bronce','Argent|Silver|Plata','Or|Gold|Oro','Élite|Elite|Élite']
 const tier=[1,5,15,35].filter(n=>wins>=n).length
 return ribbons(tier)+localText(titles[tier].split('|'))
}
function ranking(teams=false){
 const plays=world.wins+world.losses
 const stats=`<div class="standing">${league(world.wins)}<div>${clean(world.name)} ${banner(world.faction)}
 <small>${world.wins} ${t('Victoires')} · ${world.losses} ${t('Défaites')} · ${plays?Math.round(world.wins*100/plays)+'%':'—'}</small></div></div>`
 const list=teams?alliances.map((a,i)=>[a,world.zones.filter(j=>i===j).length,i]).sort((a,b)=>b[1]-a[1]):world.leaders
 let rank=0
 const rows=list.map(([name,score,f],i)=>{
  if(i===0||score!==list[i-1][1])rank=i+1
  return `<div class="place place${rank}"><b>${rank}</b><div>${teams?banner(f):clean(name)+' '+banner(f)}</div>${teams?'':league(score)}<strong>${score}</strong></div>`
 }).join('')
 hub(t('Classement'),stats+`<div class="orderTabs">
 <button aria-pressed="${!teams}" data-do="ranking">${tr('Joueurs · Top 10','Players · Top 10','Jugadores · Top 10')}</button>
 <button aria-pressed="${teams}" data-do="ranking 1">${tr('Alliances','Alliances','Alianzas')}</button></div>
 <small>${teams?tr('Territoires contrôlés','Territories held','Territorios controlados'):t('Victoires')+' · Bronze 1 / '+tr('Argent','Silver','Plata')+' 5 / '+t('Or')+' 15 / '+tr('Élite','Elite','Élite')+' 35'}</small>
 ${rows||'<p>'+t('Aucune victoire enregistrée.')+'</p>'}
 <div class="extras">${act(t('Retour'),'atlas')}${act('↻ '+tr('Actualiser','Refresh','Actualizar'),'refresh '+Number(teams),'action dark')}</div>`,'rankings')
}
