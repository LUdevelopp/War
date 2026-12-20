const camps=['Alpina','Sierra','Boréal']
const baseBonus=()=>p.baseIndex*5
const complete=()=>p.lv.every(n=>n===6)
const baseSteps=()=>p.lv.reduce((n,v)=>n+v,0)
const baseStage=()=>baseSteps()<4?0:baseSteps()<14?1:2
const baseFilm=()=>{const wide=!matchMedia('(max-aspect-ratio:4/5)').matches;return ['art/base-empty','art/base-building','art/base-live'][baseStage()]+(wide?'-wide':'')+'.mp4'}
const basePoster=()=>{const wide=!matchMedia('(max-aspect-ratio:4/5)').matches;const stage=baseStage();return stage===2?(wide?'art/base.webp':'art/portrait.webp'):['art/base-empty','art/base-building'][stage]+(wide?'-wide':'')+'.webp'}
const meritPrice=i=>p.lv[i]+1+p.baseIndex
function baseOverview(){
 const n=baseSteps(),next=camps[p.baseIndex+1]
 return `<div class="baseProgress"><div>${t('Base')} 0${p.baseIndex+1} · ${camps[p.baseIndex]}　${n}/24
 <small>${n<24?tr('Construis et améliore tes bâtiments avec les pièces gagnées en combat.','Build and upgrade your buildings with coins won in battle.','Construye y mejora tus edificios con las monedas ganadas en combate.'):next?tr('Bonus conservés','Bonuses retained','Bonificaciones conservadas'):t('Niveau maximum atteint')}</small>
 <progress value="${n}" max="24"></progress></div>
 ${next&&complete()?act(next+' ›','advance'):'<span>★ '+p.merit+'<small>'+tr('1 par victoire','1 per win','1 por victoria')+'</small></span>'}</div>`
}
function campAction(action,i){
 if(action==='advance'){
  if(!complete()||!camps[p.baseIndex+1])return
  p.baseIndex++;p.lv=[0,0,0,0];i=0
 }else{
  if(!Number.isInteger(i)||p.lv[i]>=6||p.merit<meritPrice(i))return
  p.merit-=meritPrice(i);p.lv[i]++
 }
 save();home();upgradeView(i);tone(460,.5,.1,930)
}
