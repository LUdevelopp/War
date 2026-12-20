const camps=['Alpina','Sierra','Boréal']
const baseBonus=()=>p.baseIndex*5
const complete=()=>p.lv.every(n=>n===6)
const baseSteps=()=>p.lv.reduce((n,v)=>n+v-1,0)
const meritPrice=i=>p.lv[i]+1+p.baseIndex
function baseOverview(){
 const n=baseSteps(),next=camps[p.baseIndex+1]
 return `<div class="baseProgress"><div>${t('Base')} 0${p.baseIndex+1} · ${camps[p.baseIndex]}　${n}/20
 <small>${n<20?tr('Monte les quatre bâtiments au niveau 6.','Raise all four buildings to level 6.','Mejora los cuatro edificios al nivel 6.'):next?tr('Bonus conservés','Bonuses retained','Bonificaciones conservadas'):t('Niveau maximum atteint')}</small>
 <progress value="${n}" max="20"></progress></div>
 ${next&&complete()?act(next+' ›','advance'):'<span>★ '+p.merit+'<small>'+tr('1 par victoire solo','1 per solo win','1 por victoria individual')+'</small></span>'}</div>`
}
function campAction(action,i){
 if(action==='advance'){
  if(!complete()||!camps[p.baseIndex+1])return
  p.baseIndex++;p.lv=[1,1,1,1];i=0
 }else{
  if(!Number.isInteger(i)||p.lv[i]>=6||p.merit<meritPrice(i))return
  p.merit-=meritPrice(i);p.lv[i]++
 }
 save();home();upgradeView(i);tone(460,.5,.1,930)
}
