function hub(title,html,mode){
 show(title,html)
 panel.className='hub '+mode
}
function upgradeView(i){
 const lv=p.lv[i],next=Math.min(6,lv+1),currency=1,canPay=p.gold>=price(i)
 const names=buildings,icons=[8,12,13,14]
 function meter(label,value,max){
  const before=value(lv),after=value(next)
  return `<div class="meter"><div>${label} <span>${before}${lv<6?' <strong>+'+(after-before)+'</strong>':''}</span></div>
   <div class="track"><i style="width:${100*after/max}%"></i><b style="width:${100*before/max}%"></b></div></div>`
 }
 const tabs=names.map((n,j)=>`<button data-do="upgrade ${j}" aria-pressed="${i===j}">${art(icons[j])}<span>${n}<small>${p.lv[j]?t('Niv.')+' '+p.lv[j]+' / 6':tr('À construire','To build','Por construir')}</small></span></button>`).join('')
 const metric=[l=>Math.round(100*(coinMul(l)-1)),l=>Math.round(100*(dmgMul(l)-1)),energyMax,l=>Math.round(100*(raidMul(l)-1))][i]
 const preview=meter([t('Or')+' %',t('Dégâts')+' %',tr('Énergie max.','Max energy','Energía máx.'),tr('Dégâts du raid','Raid damage','Daño de incursión')+' %'][i],metric,metric(6))
 const caption=i?tr('Bonus en solo','Solo bonus','Bonificación en solitario')+(i===1&&baseBonus()?' · '+t('Base')+' +'+baseBonus()+' %':''):tr('Prime de victoire','Victory bonus','Prima de victoria')
 const worksHere=p.works?.i===i
 const upgrade=worksHere?`<div class="workBox">🚧 ${tr('Travaux en cours','Works in progress','Obras en curso')} · ${t('Niveau')} ${lv} → ${lv+1}<div class="workBar"><i style="width:${100*(1-workLeft()/p.works.total)}%"></i></div><span>${tr('Plus que','Remaining','Quedan')} <b class="workLeft">${fmtTime(workLeft())}</b></span>${act('⚡ '+tr('Terminer maintenant','Finish now','Terminar ahora')+' · '+(speedCost()?art(3)+' ':'')+'<b class="speedCost">'+(speedCost()||tr('Gratuit','Free','Gratis'))+'</b>','speed')}</div>`:p.works?'<strong>🚧 '+tr('Travaux en cours sur ','Works running on ','Obras en ')+buildings[p.works.i]+' · <b class="workLeft">'+fmtTime(workLeft())+'</b></strong>':lv===6?'<strong>'+t('Niveau maximum atteint')+'</strong>':act((lv?tr('Améliorer','Upgrade','Mejorar'):tr('Construire','Build','Construir'))+' '+art(currency)+' '+fmt(price(i))+' · ⏱ '+fmtTime(workTime(lv)),'buy '+i)
 hub(tr('Construire la base','Build your base','Construye tu base'),wallet()+baseOverview()+`<div class="workshop">
 <div class="roster">${tabs}</div>
 <div class="blueprint"><div class="diagram${worksHere?' constructing':''}" style="--done:${worksHere?(1-workLeft()/p.works.total).toFixed(3):0}">${art(icons[i])}${worksHere?'<i class="built">'+art(icons[i])+'</i><i class="scaffold"></i><i class="hammer">🔨</i><i class="hammer two">🔧</i>':''}<span>${lv?t('Niv.')+' '+lv:tr('Terrain vide','Empty plot','Terreno vacío')}${lv<6?' → '+next:''}</span></div>
 <h2>${buildings[i]}</h2><small>${caption}</small>
 ${preview}
 <div class="evolution">${[0,1,2,3,4,5,6].map(n=>`<span class="${n===lv?'now':n<lv?'done':''}" title="${t('Niveau')} ${n}">${levelIcon(n)}<small>${n}</small></span>`).join('<i>›</i>')}</div>
 <div class="perks">${perks()[i].map((perk,n)=>`<div class="${n<lv?'on':n===lv?'next':''}"><span>${n<lv?'✓':n===lv?'🔓':'🔒'} ${t('Niv.')} ${n+1}</span>${perk}</div>`).join('')}</div>
 <div class="upgradeFoot">${lv<6&&!canPay&&p.merit<meritPrice(i)?'<small>'+t('Ressources insuffisantes')+'</small>':''}${upgrade}
 ${lv<6&&!p.works?`<button class="action stars" data-do="merit ${i}" ${p.merit<meritPrice(i)?'disabled':''}>${t('Améliorer')} ★ ${meritPrice(i)}</button>`:''}</div>
 </div></div>`,'lab')
}
function attachMap(){
 const viewport=panel.querySelector('.viewport'),terrain=panel.querySelector('.terrain')
 let origin=null,moved=false,zoom=1
 viewport.onpointerdown=e=>{
  moved=false
  if(e.pointerType==='mouse'&&e.button===0)origin=[e.clientX,e.clientY,viewport.scrollLeft,viewport.scrollTop]
 }
 viewport.onpointermove=e=>{
  if(!origin||!e.buttons)return
  const dx=origin[0]-e.clientX,dy=origin[1]-e.clientY
  if(Math.abs(dx)+Math.abs(dy)>5){
   moved=true;viewport.setPointerCapture(e.pointerId)
   viewport.scrollTo(origin[2]+dx,origin[3]+dy)
  }
 }
 viewport.onpointerup=viewport.onpointercancel=()=>{origin=null}
 viewport.addEventListener('click',e=>{if(moved&&e.detail)e.stopPropagation()},true)
 function scale(delta,x=viewport.clientWidth/2,y=viewport.clientHeight/2){
  const left=(viewport.scrollLeft+x)/terrain.offsetWidth,top=(viewport.scrollTop+y)/terrain.offsetHeight
  const minimum=viewport.clientWidth<510 ? .5 : 1
  zoom=Math.max(minimum,Math.min(3,zoom+delta*.5))
  terrain.classList.toggle('overview',zoom<1)
  terrain.style.width=Math.max(1,zoom)*100+'%'
  terrain.style.height=zoom<1?'auto':zoom*100+'%'
  terrain.style.minWidth=zoom<1?'0':zoom*510+'px'
  terrain.style.minHeight=zoom*318+'px'
  viewport.scrollTo(left*terrain.offsetWidth-x,top*terrain.offsetHeight-y)
  for(const button of panel.querySelectorAll('.zoom button'))button.disabled=button.dataset.do==='zoom 1'?zoom===3:zoom===minimum
 }
 viewport.zoom=scale
 viewport.addEventListener('wheel',e=>{
  if(e.ctrlKey)return
  e.preventDefault()
  const rect=viewport.getBoundingClientRect()
  scale(e.deltaY<0?1:-1,e.clientX-rect.left,e.clientY-rect.top)
 },{passive:false})
 scale(0)
}
