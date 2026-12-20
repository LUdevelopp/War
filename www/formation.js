const enemySquad=i=>[[0,0,1,2,0],[1,1,0,0,1],[2,1,2,0,2],[0,2,0,1,0],[1,2,1,2,1],[2,1,0,1,2]][i]
const formationHelp=()=>tr(
 'Touche une carte pour changer le combattant. Les cinq unités avancent et tirent seules. Touche un ennemi pour concentrer le feu. Choisis un renfort, puis son point d’arrivée. À 60 s, le camp avec le plus de vie gagne.',
 'Tap a card to swap fighters. Five units move and shoot automatically. Tap an enemy to focus fire. Pick a reserve, then a drop point. Most health left at 60s wins.',
 'Toca una carta para cambiar de unidad. Las cinco avanzan y disparan solas. Toca un enemigo para concentrar el fuego. Elige un refuerzo y dónde desplegarlo. Gana quien tenga más vida a los 60 s.')
function briefSquad(){
 const rival=enemySquad(selected)
 const lineup=(types,opp)=>types.map((type,i)=>`<button ${opp?'disabled':'data-do="cycle '+i+'"'}>${art(12+type)}<small>${units[type]}</small>${opp?'':'<b>↻</b>'}</button>`).join('')
 show(sectors[selected],`<div class="rivalFive">${lineup(rival,true)}</div>
 <div class="versus">VS</div><div class="myFive">${lineup(squad,false)}</div>
 <p>${formationHelp()}</p>
 <small>${units.map((u,j)=>u+' › '+units[(j+2)%3]).join(' · ')}</small>
 <div class="extras">${act(t('Au combat !')+'　'+art(1)+fmt(prize(selected))+' '+art(2)+fmt(prize(selected)),'start')}</div>`)
 panel.className='briefing'
}
function formationBattle(){
 const b=battle={formation:true,army:[],used:0,pick:0,paused:false,elapsed:0,last:performance.now(),focus:null,serial:0,
 reserve:3,enemyReserve:0}
 game.innerHTML=`<div class="field skirmish"></div>
 <div class="warHud"><div><span>${escapeName()}</span>${act('Ⅱ <span id="clock">1:00</span>','pause','pause')}<span>${sectors[selected]}</span></div>
 <div class="powerBar"><i></i><strong></strong><em>VS</em><strong></strong></div></div>
 <div class="arena"><svg viewBox="0 0 100 100" preserveAspectRatio="none"></svg></div>
 <div class="reserves"><div class="drops">${[0,1,2].map((n)=>`<button class="drop" aria-label="${[tr('Gauche','Left','Izquierda'),tr('Centre','Center','Centro'),tr('Droite','Right','Derecha')][n]}" data-do="lane ${n}"><svg width="24" height="24" viewBox="0 0 24 24" style="transform:rotate(${(n-1)*45}deg);vertical-align:middle"><path d="M12 21V3M4 11L12 3L20 11" stroke="white" fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`).join('')}</div>
 <div class="supply"><span></span>${units.map((name,i)=>act(art(12+i)+name,'pick '+i,'reserve')).join('')}</div></div>`
 for(let i=0;i<5;i++){
  fighter(0,squad[i],i*19+12,12+i%2*11)
  fighter(1,enemySquad(selected)[i],i*19+12,88-i%2*11)
 }
 reserveCards();paintSquad(b)
 requestAnimationFrame(now=>squadFrame(b,now))
}
function fighter(team,type,x,y){
 const b=battle,level=team?1+selected*.49+p.baseIndex*5:p.lv[type+1]+baseBonus()
 const hp=stat([165,275,185][type],level)+(team?0:Math.round((hq(p.lv[0])-350)/8))
 const id=b.serial++,el=document.createElement(team?'button':'div')
 el.className='fighter '+(team?'foe':'ally')
 if(team)el.dataset.do='focus '+id
 el.setAttribute('aria-label',units[type])
 el.innerHTML='<span>'+units[type]+' <b></b></span><i><u></u></i>'+art(12+type)
 game.querySelector('.arena').append(el)
 b.army.push({id,team,type,x,y,hp,max:hp,el,damage:stat([19,32,21][type],level),cool:.1+.08*id})
}
function markTarget(i){
 battle.focus=battle.focus===i?null:i
}
function reserveCards(){
 const b=battle
 game.querySelector('.supply span').textContent=tr('Renforts','Reserves','Refuerzos')+' ×'+b.reserve
 game.querySelectorAll('.reserve').forEach((el,i)=>el.setAttribute('aria-pressed',i===b.pick))
 game.querySelectorAll('.drop,.reserve').forEach(el=>el.disabled=!b.reserve)
}
function reinforce(i){
 const b=battle
 if(!b.reserve||b.paused)return
 fighter(0,b.pick,15+i*35,1)
 b.used++;b.reserve--;reserveCards()
}
function squadShot(a,z){
 if(!p.reduce){
  const line=document.createElementNS('http://www.w3.org/2000/svg','line')
  for(const [key,value] of Object.entries({x1:a.x,y1:100-a.y,x2:z.x,y2:100-z.y,stroke:a.team?'#ff8b38':'#a0faff'}))line.setAttribute(key,value)
  game.querySelector('.arena svg').append(line)
  setTimeout(()=>line.remove(),140)
  z.el.animate([{filter:'brightness(2)'},{filter:'none'}],{duration:210})
 }
 tone(a.type===1?140:270,.11,.025,38)
}
function squadTick(b,dt){
 b.elapsed+=dt
 if(b.enemyReserve<2&&b.elapsed>=6+b.enemyReserve*6){
  fighter(1,(selected+b.enemyReserve)%3,b.enemyReserve?80:20,97);b.enemyReserve++
 }
 for(const a of b.army){
  if(a.hp<=0)continue
  let target,score=Infinity
  for(const z of b.army){
   if(z.team===a.team||z.hp<=0)continue
   const d=Math.hypot(z.x-a.x,z.y-a.y)
   const priority=d-(z.id===b.focus?150:0)-(z.type===(a.type+2)%3?8:0)
   if(priority<score){score=priority;target=z}
  }
  if(!target)continue
  const dx=target.x-a.x,dy=target.y-a.y,d=Math.hypot(dx,dy)
  a.cool-=dt
  if(d>[19,25,31][a.type]){
   const speed=dt*[7,5.5,8][a.type]
   a.x+=speed*dx/d;a.y+=speed*dy/d
  }else if(a.cool<=0){
   target.hp-=Math.round(a.damage*(target.type===(a.type+2)%3?1.5:1))
   a.cool=[1,1.55,1.16][a.type];squadShot(a,target)
  }
  for(const z of b.army){
   if(a===z||a.team!==z.team)continue
   const gap=Math.hypot(a.x-z.x,a.y-z.y)
   if(gap<16){
    const shift=(16-gap)*dt*2/(gap||1)
    a.x+=((a.x-z.x)||.1)*shift;a.y+=(a.y-z.y)*shift
   }
  }
  a.x=Math.max(9,Math.min(91,a.x));a.y=Math.max(3,Math.min(97,a.y))
 }
 b.army=b.army.filter(a=>{
  if(a.hp>0)return true
  a.el.remove();if(a.id===b.focus)b.focus=null;return false
 })
}
function paintSquad(b){
 const totals=[0,0]
 for(const a of b.army){
  totals[a.team]+=a.hp
  a.el.style.left=a.x+'%';a.el.style.top=(100-a.y)+'%'
  a.el.classList.toggle('marked',a.id===b.focus)
  a.el.querySelector('b').textContent=a.hp
  a.el.querySelector('u').style.width=100*a.hp/a.max+'%'
 }
 b.hp=totals
 const bar=game.querySelector('.powerBar')
 bar.firstChild.style.width=100*totals[0]/(totals[0]+totals[1]||1)+'%'
 bar.querySelectorAll('strong').forEach((el,i)=>el.textContent=fmt(totals[i]))
 const sec=Math.max(0,Math.ceil(60-b.elapsed))
 game.querySelector('#clock').textContent=sec===60?'1:00':'0:'+String(sec).padStart(2,'0')
 return totals
}
function squadFrame(b,now){
 if(battle!==b)return
 if(!b.paused){
  let dt=Math.min(.2,Math.max(0,(now-b.last)/1000))
  while(dt>0){squadTick(b,Math.min(.04,dt));dt-=.04}
  const [ours,theirs]=paintSquad(b)
  if(!ours||!theirs||b.elapsed>=60){
   b.used+=5
   settleCampaign(b,ours>theirs);return
  }
 }
 b.last=now;requestAnimationFrame(time=>squadFrame(b,time))
}
