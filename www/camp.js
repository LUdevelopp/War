const camps=['Alpina','Sierra','Boréal']
const baseBonus=()=>p.baseIndex*5
const complete=()=>p.lv.every(n=>n===6)
const baseSteps=()=>p.lv.reduce((n,v)=>n+v,0)
const baseStage=()=>{const n=baseSteps()+(p.works?1:0);return n<2?0:n<6?1:n<12?2:n<20?3:4}
function baseMedia(stage){
 const wide=!matchMedia('(max-aspect-ratio:4/5)').matches
 const media=[
  [wide?'art/base-empty-wide.webp':'art/base-empty.webp',wide?'art/base-empty-wide.mp4':'art/base-empty.mp4'],
  [wide?'art/base-frames-wide.webp':'art/base-frames.webp',null],
  [wide?'art/base-building-wide.webp':'art/base-building.webp',wide?'art/base-building-wide.mp4':'art/base-building.mp4'],
  [wide?'art/base-almost-wide.webp':'art/base-almost.webp',null],
  [wide?'art/base.webp':'art/portrait.webp',wide?'art/base-live-wide.mp4':'art/base-live.mp4']
 ]
 return media[stage]
}
const baseFilm=()=>baseMedia(baseStage())[1]
const basePoster=()=>baseMedia(baseStage())[0]
const levelIcon=lv=>['🔨','⛺','🏠','🏢','🏰','⭐','👑'][lv]
const meritPrice=i=>p.lv[i]+1+p.baseIndex
function baseOverview(){
 const n=baseSteps(),next=camps[p.baseIndex+1]
 return `<div class="baseProgress"><div>${t('Base')} 0${p.baseIndex+1} · ${camps[p.baseIndex]}　${n}/24
 <small>${n<24?tr('Construis et améliore tes bâtiments avec les pièces gagnées en combat.','Build and upgrade your buildings with coins won in battle.','Construye y mejora tus edificios con las monedas ganadas en combate.'):next?tr('Bonus conservés','Bonuses retained','Bonificaciones conservadas'):t('Niveau maximum atteint')}</small>
 <progress value="${n}" max="24"></progress></div>
 ${next&&complete()?act(next+' · +5 % '+t('Dégâts')+' ›','advance'):'<span>★ '+p.merit+'<small>'+tr('1 par victoire','1 per win','1 por victoria')+'</small></span>'}</div>`
}
function campAction(action,i){
 if(action==='advance'){
  if(!complete()||!camps[p.baseIndex+1])return
  p.baseIndex++;p.lv=[0,0,0,0];i=0
 }else{
  if(!Number.isInteger(i)||p.lv[i]>=6||p.merit<meritPrice(i)||p.works)return
  p.merit-=meritPrice(i);startWorks(i);return
 }
 save();home();upgradeView(i);tone(460,.5,.1,930)
}
const perks=()=>[
 [tr('+10 % de pièces en combat','+10% battle coins','+10 % de monedas en combate'),tr('+20 % de pièces · caisse toutes les 6 h','+20% coins · crate every 6h','+20 % de monedas · caja cada 6 h'),tr('+30 % de pièces en combat','+30% battle coins','+30 % de monedas en combate'),tr('+40 % de pièces · caisse toutes les 4 h','+40% coins · crate every 4h','+40 % de monedas · caja cada 4 h'),tr('+50 % de pièces en combat','+50% battle coins','+50 % de monedas en combate'),tr('+60 % de pièces · caisse de 300 pièces','+60% coins · 300-coin crate','+60 % de monedas · caja de 300 monedas')],
 [tr('+6 % de dégâts en entraînement','+6% training damage','+6 % de daño en entrenamiento'),tr('+12 % de dégâts · débloque Vétéran','+12% damage · unlocks Veteran','+12 % de daño · desbloquea Veterano'),tr('+18 % de dégâts en entraînement','+18% training damage','+18 % de daño en entrenamiento'),tr('+24 % de dégâts · débloque Élite','+24% damage · unlocks Elite','+24 % de daño · desbloquea Élite'),tr('+30 % de dégâts en entraînement','+30% training damage','+30 % de daño en entrenamiento'),tr('+40 % de dégâts en entraînement','+40% training damage','+40 % de daño en entrenamiento')],
 [tr('Énergie max 55','Max energy 55','Energía máxima 55'),tr('Énergie max 60 · recharge +20 %','Max energy 60 · recharge +20%','Energía máxima 60 · recarga +20 %'),tr('Énergie max 65','Max energy 65','Energía máxima 65'),tr('Énergie max 70 · recharge +40 %','Max energy 70 · recharge +40%','Energía máxima 70 · recarga +40 %'),tr('Énergie max 75','Max energy 75','Energía máxima 75'),tr('Énergie max 85 · recharge doublée','Max energy 85 · double recharge','Energía máxima 85 · recarga doble')],
 [tr('Raid +10 % de dégâts','Raid +10% damage','Incursión +10 % de daño'),tr('1 bouclier dès le départ','1 shield at battle start','1 escudo al empezar'),tr('Raid +25 % de dégâts','Raid +25% damage','Incursión +25 % de daño'),tr('2 boucliers dès le départ','2 shields at battle start','2 escudos al empezar'),tr('Raid +40 % de dégâts','Raid +40% damage','Incursión +40 % de daño'),tr('3 boucliers · raid +60 %','3 shields · raid +60%','3 escudos · incursión +60 %')]]
const coinMul=(lv=p.lv[0])=>1+.1*lv
const crateDelay=()=>p.lv[0]>=4?14400000:p.lv[0]>=2?21600000:28800000
const crateGold=()=>p.lv[0]>=6?300:150
const dmgMul=(lv=p.lv[1])=>1+baseBonus()/100+[0,.06,.12,.18,.24,.3,.4][lv]
const trainingUnlocked=i=>i===0||p.lv[1]>=(i===1?2:4)
const energyMax=(lv=p.lv[2])=>50+[0,5,10,15,20,25,35][lv]
// One energy pool for every mode: it refills by 1 every 30 s up to the maximum,
// cards and refills can push it above. Battles also recharge it while they run.
function energyNow(){
 const max=energyMax(),now=Date.now()
 if(p.wEn==null){p.wEn=max;p.wEnAt=now}
 if(p.wEn<max){const gain=Math.floor((now-p.wEnAt)/30000);if(gain>0){p.wEn=Math.min(max,p.wEn+gain);p.wEnAt+=gain*30000}}
 else p.wEnAt=now
 return p.wEn
}
const refillCost=200,refillGain=50
function energyRefill(){
 if(p.cash<refillCost){say(tr('Pas assez de billets','Not enough cash','No hay billetes suficientes')+' · '+refillCost);return false}
 energyNow();p.cash-=refillCost;p.wEn+=refillGain
 if(battle?.strike&&!battle.online)battle.energy+=refillGain
 save();tone(600,.3,.07,1200);buzz([30,30])
 say('⚡ +'+refillGain+' · −'+refillCost+' '+tr('billets','cash','billetes'))
 return true
}
const energyRegen=()=>1.6*[1,1,1.2,1.2,1.4,1.4,2][p.lv[2]]
const raidMul=(lv=p.lv[3])=>1+[0,.1,.1,.25,.25,.4,.6][lv]
const startShields=()=>[0,0,1,1,2,2,3][p.lv[3]]
const workTime=lv=>[30,120,300,900,2700,7200][lv]*1000
const workLeft=()=>p.works?Math.max(0,p.works.endsAt-Date.now()):0
const speedCost=()=>workLeft()<=300000?0:Math.ceil(workLeft()/600000)
const fmtTime=ms=>{const sec=Math.ceil(ms/1000);return sec>=3600?Math.floor(sec/3600)+' h '+String(Math.floor(sec%3600/60)).padStart(2,'0'):sec>=60?Math.floor(sec/60)+' min '+String(sec%60).padStart(2,'0')+' s':sec+' s'}
function startWorks(i){
 const total=workTime(p.lv[i])
 p.works={i,total,endsAt:Date.now()+total}
 save();home();upgradeView(i);tone(300,.4,.08,180);buzz([40,40,80])
 say('🚧 '+tr('Travaux lancés','Works started','Obras iniciadas')+' · '+buildings[i]+' · '+fmtTime(total))
}
function finishWorks(){
 if(!p.works)return
 const i=p.works.i;p.works=null;p.lv[i]++;save()
 if(!battle&&!warScreen){
  // Celebrate unless another menu (shop, pass…) is open: the toast is enough there.
  const free=!panel.open||panel.matches('.lab')
  home();if(free)setTimeout(()=>celebrate(i),60)
 }
 tone(520,.6,.1,1040);buzz([60,50,60,50,140])
 if(document.hidden&&typeof notify==='function')notify('✅ '+buildings[i]+' · '+t('Niveau')+' '+p.lv[i],perks()[i][p.lv[i]-1])
 say('✅ '+buildings[i]+' · '+t('Niveau')+' '+p.lv[i]+' — 🔓 '+perks()[i][p.lv[i]-1])
}
function speedWorks(){
 if(!p.works)return
 const i=p.works.i
 if(!workLeft())return finishWorks()
 const cost=speedCost()
 if(p.gem<cost){command('shop 3');say(tr('Pas assez de gemmes pour accélérer','Not enough gems to speed up','No hay gemas suficientes para acelerar'));return}
 p.gem-=cost;finishWorks()
}
setInterval(()=>{
 if(!p.works)return
 if(workLeft()<=0){
  const current=panel.matches('.lab[open]')&&panel.querySelector('.roster [aria-pressed=true]')
  finishWorks()
  return
 }
 const cost=panel.querySelector('.speedCost')
 if(cost)cost.innerHTML=speedCost()||tr('Gratuit','Free','Gratis')
 const mark=document.querySelector('.markBar u')
 if(mark)mark.style.width=(100*(1-workLeft()/p.works.total))+'%'
 const site=document.querySelector('.constructing')
 if(site)site.style.setProperty('--done',(1-workLeft()/p.works.total).toFixed(3))
 const el=document.querySelector('.marker.works b')
 if(el)el.textContent=fmtTime(workLeft())
 const bar=document.querySelector('.workBar i'),left=document.querySelector('.workLeft')
 if(bar)bar.style.width=(100*(1-workLeft()/p.works.total))+'%'
 if(left)left.textContent=fmtTime(workLeft())
},1000)

// Level-up ceremony: the building, its new level and the bonus it unlocks.
function celebrate(i){
 if(battle||warScreen)return
 const lv=p.lv[i],icon=[8,12,13,14][i]
 const metric=[l=>'+'+Math.round(100*(coinMul(l)-1))+' %',l=>'+'+Math.round(100*(dmgMul(l)-1))+' %',l=>energyMax(l),l=>'+'+Math.round(100*(raidMul(l)-1))+' %'][i]
 show(tr('Construction terminée !','Construction complete!','¡Construcción terminada!'),
 `<div class="levelUp"><div class="rays"></div><div class="hero">${art(icon)}</div>
 <h2>${buildings[i]}</h2><div class="lvJump"><span>${t('Niv.')} ${lv-1}</span><b>›</b><strong>${t('Niv.')} ${lv}</strong></div>
 <p class="lvStat">${[t('Or'),t('Dégâts'),tr('Énergie max.','Max energy','Energía máx.'),tr('Raid','Raid','Incursión')][i]} · ${metric(lv-1)} › <strong>${metric(lv)}</strong></p>
 <p>🔓 ${perks()[i][lv-1]}</p>${Array.from({length:18},(_,n)=>`<i class="confetti" style="--n:${n}"></i>`).join('')}</div>`+
 act(tr('Super !','Great!','¡Genial!'),'upgrade '+i))
}
