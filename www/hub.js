function hub(title,html,mode){
 show(title,html)
 panel.className='hub '+mode
}
function upgradeView(i){
 const lv=p.lv[i],next=Math.min(6,lv+1),currency=i?2:1,canPay=(i?p.cash:p.gold)>=price(i)
 const names=[buildings[0],...units],icons=[8,12,13,14]
 function meter(label,value,max){
  const before=value(lv),after=value(next)
  return `<div class="meter"><div>${t(label)} <span>${before}${lv<6?' <strong>+'+(after-before)+'</strong>':''}</span></div>
   <div class="track"><i style="width:${100*after/max}%"></i><b style="width:${100*before/max}%"></b></div></div>`
 }
 const tabs=names.map((n,j)=>`<button data-do="upgrade ${j}" aria-pressed="${i===j}">${art(icons[j])}<span>${n}<small>${t('Niv.')} ${p.lv[j]} / 6</small></span></button>`).join('')
 const preview=i?meter('Points de vie',l=>stat(life[i-1],l+baseBonus()),stat(life[i-1],6+baseBonus()))+meter('Dégâts',l=>stat(power[i-1],l+baseBonus()),stat(power[i-1],6+baseBonus())):meter('Points de vie',hq,hq(6))
 const caption=i?tr('Chaque niveau augmente les dégâts des cartes en solo.','Every level increases solo card damage.','Cada nivel aumenta el daño de cartas en solitario.'):t('Résiste aux attaques ennemies')
 const upgrade=lv===6?'<strong>'+t('Niveau maximum atteint')+'</strong>':act((canPay?t('Améliorer'):t('Boutique'))+' '+art(currency)+' '+fmt(price(i)),canPay?'buy '+i:'shop '+currency)
 hub(t('Améliorations'),wallet()+baseOverview()+`<div class="workshop">
 <div class="roster">${tabs}</div>
 <div class="blueprint"><div class="diagram">${art(icons[i])}<span>${t('Niv.')} ${lv}${lv<6?' → '+next:''}</span></div>
 <h2>${buildings[i]}</h2><small>${caption}</small>
 ${preview}
 <div class="upgradeFoot">${lv<6&&!canPay&&p.merit<meritPrice(i)?'<small>'+t('Ressources insuffisantes')+'</small>':''}${upgrade}
 ${lv<6?`<button class="action stars" data-do="merit ${i}" ${p.merit<meritPrice(i)?'disabled':''}>${t('Améliorer')} ★ ${meritPrice(i)}</button>`:''}</div>
 </div></div>`,'lab')
}
const sites=[[17,70],[49,73],[80,64],[54,42],[25,23],[78,19]]
function campaign(){
 const cleared=p.cleared,current=Math.min(5,cleared)
 const markers=sites.map(([x,y],j)=>{
  const status=j<cleared?'won':j===cleared?'open':'locked'
  return `<button style="left:${x}%;top:${y}%" class="pin ${status}" data-do="site ${j}">${j<cleared?'✓':j+1}<small>${sectors[j]}</small></button>`
 }).join('')
 const path='M170 470 Q320 560 490 490 Q660 490 800 430 C790 355 640 370 540 283 Q335 351 250 155 C340 20 618 46 780 128'
 hub(t('Campagne')+' · '+cleared+'/6',`
 <div class="theater">
 <div class="board"><div class="viewport"><div class="terrain">
 <svg viewBox="0 0 1000 670" preserveAspectRatio="none"><path d="${path}" stroke="#142445" stroke-width="10"/><path d="${path}" stroke="#ffe985" stroke-width="6" stroke-dasharray="11 10"/></svg>
 ${markers}</div></div>
 <div class="zoom"><button aria-label="Zoom +" data-do="zoom 1">+</button><button aria-label="Zoom −" data-do="zoom -1">−</button></div></div>
 <div class="sector"></div></div>`,'mapPanel')
 attachMap()
 focusSite(current)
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
function focusSite(i){
 const viewport=panel.querySelector('.viewport'),pins=panel.querySelectorAll('.pin')
 pins.forEach((pin,j)=>pin.setAttribute('aria-pressed',j===i))
 const el=pins[i]
 viewport.scrollTo({left:el.offsetLeft-viewport.clientWidth/2,top:el.offsetTop-viewport.clientHeight/2,behavior:p.reduce?'instant':'smooth'})
 const locked=i>p.cleared
 panel.querySelector('.sector').innerHTML=`
 <div class="sectorArt" style="background-position:${sites[i][0]}% ${sites[i][1]}%"></div>
 <div class="sectorInfo"><small>${t('Secteur')} ${i+1} · ${t(locked?'Verrouillé':i<p.cleared?'Libéré':'À conquérir')}</small>
 <h2>${sectors[i]}</h2>
 <div class="defense">${t('Armée')} · ${fmt(strikeLimit(i))} ${t('PV')}</div>
 <div class="loot">${art(1)} ${fmt(prize(i))}　${art(2)} ${fmt(prize(i))}</div></div>
 <div class="orders">${locked?'<small>'+t('Libère d’abord')+' '+sectors[i-1]+'</small>':act(t(i<p.cleared?'Rejouer':'COMBATTRE'),'brief '+i)}
 ${act(t('Guerre mondiale'),'world','link')}</div>`
}
