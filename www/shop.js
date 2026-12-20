const dailyReward=3
const gemPacks=[100,550,1200]
const euroPrices=[99,499,999]
const trades=[[20,2000],[50,5500],[100,12000]]
let shopTab=3
function remaining(until){
 const secs=Math.max(0,Math.ceil((until-Date.now())/1000))
 return [Math.floor(secs/3600),Math.floor(secs/60)%60,secs%60].map(n=>String(n).padStart(2,'0')).join(':')
}
function dailyContent(){
 const available=p.dailyAt<=Date.now()
 return `${art(6)}<div>${t('Récompense quotidienne')}<small>${available?t('Toutes les 24 h'):t('Prochaine collecte')}</small></div>
 <span>+${dailyReward} ${art(3)}</span>
 ${available?act(t('Récolter'),'daily','collect'):'<time>'+remaining(p.dailyAt)+'</time>'}`
}
function claimDaily(){
 if(p.dailyAt>Date.now())return
 try{
  const saved=JSON.parse(localStorage.getItem(key))
  if(saved?.dailyAt>Date.now()){
   p.dailyAt=saved.dailyAt;p.gem=saved.gem;home();shop(shopTab);return
  }
 }catch{}
 p.dailyAt=Date.now()+86400000;p.gem+=dailyReward
 save();home();shop(shopTab)
 tone(640,.34,.08,1340)
 say('+'+dailyReward+' '+t('gemmes'))
}
setInterval(()=>{
 const row=panel.open&&panel.querySelector('.daily')
 if(row){
  const time=row.querySelector('time')
  if(time&&p.dailyAt<=Date.now())row.innerHTML=dailyContent()
  else if(time)time.textContent=remaining(p.dailyAt)
 }
 if(!battle&&!warScreen&&p.dailyAt<=Date.now()&&!game.querySelector('.dailyDot'))home()
},1000)
function packArt(tab,j){
 return `<i class="packArt" style="background-position:${50*j}% ${tab===3?0:tab*50}%"></i>`
}
function euros(j){
 return (euroPrices[j]/100).toLocaleString(p.lang,{style:'currency',currency:'EUR'})
}
function shop(tab){
 if(checkoutEnabled()&&!merchantReady&&!checkingStore)syncPurchases()
 shopTab=[1,2,3,4,5,7].includes(tab)?tab:4
 const names=['','Or','Billets','Gemmes']
 const tabs=[4,5,7,3,1,2].map(n=>`<button data-do="shop ${n}" aria-pressed="${n===shopTab}">${n<=3?art(n)+t(names[n]):n===4?fashion():n===5?tr('Lots','Bundles','Lotes'):locker()}</button>`).join('')
 const gems=shopTab===3
 const offers=trades.map(([cost,amount],j)=>{
  const price=gems?euros(j):art(3)+' '+cost
  return `<div class="offer"><h2>${fmt(gems?gemPacks[j]:amount)}</h2>
  ${packArt(shopTab,j)}
  ${gems?packButton(j,price):act(price,'trade '+(shopTab*10+j))}</div>`
 }).join('')
 hub(t('Boutique'),wallet()+`<div class="daily">${dailyContent()}</div>
 <div class="shopTabs">${tabs}</div>
 ${shopTab>3?shelf(shopTab):'<div class="offers">'+offers+'</div>'}
 ${shopTab>3?'':'<small>'+(gems?payLabel():t(shopTab===1?'Pour le quartier général':'Pour les unités'))+'</small>'}
 <div class="extras">${act(eventTitle(),'events','action dark')}${act(orderTabs()[2],'pass','action dark')}</div>
`,'store')
}
function trade(id){
 const tab=Math.floor(id/10),j=id%10
 if(![1,2].includes(tab)||!trades[j])return
 const [cost,amount]=trades[j]
 const after=p.gem-cost
 show(t('Confirmer l’échange'),`<div class="tradePreview">${packArt(tab,j)}
 <div>${art(3)} ${cost}　→　${art(tab)} ${fmt(amount)}</div>
 <small>${after>=0?t('Solde après échange')+' · '+fmt(after)+' '+t('gemmes'):t('Gemmes insuffisantes')}</small></div>`+
 (after>=0?act(t('Échanger'),'exchange '+id):act(t('Gemmes'),'shop 3'))+act(t('Retour'),'shop '+tab,'action dark'))
}
function exchange(id){
 const tab=Math.floor(id/10),j=id%10
 if(![1,2].includes(tab)||!trades[j])return
 const [cost,amount]=trades[j]
 if(p.gem<cost)return say(t('Gemmes insuffisantes'))
 p.gem-=cost;p[tab===1?'gold':'cash']+=amount
 save();home();shop(tab);say(t('Échange effectué'))
}
// Disabled until the merchant has approved prices and verified a test purchase.
// The redirect is only a navigation hint. Only the server can report a receipt.
const liveCheckout=false
let merchantReady=false,checkingStore=false,openingCheckout=false
function checkoutEnabled(){
 return liveCheckout && !window.Capacitor && location.origin==='https://ludevelopp.github.io' && location.pathname.startsWith('/War/www/')
}
function payLabel(){
 return merchantReady?t('Achats sur cet appareil uniquement'):t('Tarifs indicatifs · Paiements en euros indisponibles')
}
function packButton(j,price){
 if(merchantReady)return act(price,'pack '+j)
 return `<button disabled class="action" aria-label="${t('Indisponible')}">${price}</button>`
}
function checkout(j){
 if(!checkoutEnabled()||!merchantReady||!gemPacks[j])return
 show(t('Paiement sécurisé'),`<div class="tradePreview">${packArt(3,j)}${gemPacks[j]} ${t('gemmes')} · ${euros(j)}<small>${t('Achats sur cet appareil uniquement')}</small></div>`+act('Stripe · '+euros(j),'pay '+j)+act(t('Annuler'),'shop 3','action dark'))
}
async function merchantRequest(action,index){
 const url=new URL('/functions/v1/front-checkout',endpoint)
 const response=await fetch(url,{method:'POST',credentials:'omit',cache:'no-store',headers:{apikey:publishable,'Content-Type':'application/json'},
 body:JSON.stringify({action,index,secret:deviceKey()}),signal:AbortSignal.timeout(12000)})
 if(!response.ok)throw Error('Payment service unavailable')
 const data=await response.json()
 if(data.live!==true)throw Error('Not live')
 return data
}
async function pay(j){
 if(!checkoutEnabled()||!merchantReady||openingCheckout||!gemPacks[j])return
 openingCheckout=true
 const button=panel.querySelector('[data-do="pay '+j+'"]')
 try{
  button.disabled=true
  const result=await merchantRequest('buy',j)
  const url=new URL(result.url)
  if(url.origin!=='https://checkout.stripe.com')throw Error('Checkout URL')
  if(panel.open&&button.isConnected)location.assign(url.href)
 }catch{say(t('Indisponible'))}
 finally{openingCheckout=false;if(button)button.disabled=false}
}
async function syncPurchases(){
 if(!checkoutEnabled()||checkingStore)return
 checkingStore=true
 try{
  const {total}=await merchantRequest('balance')
  if(!Number.isSafeInteger(total)||total<0)throw Error('Invalid total')
  const delta=total-(p.paidTotal||0)
  merchantReady=true
  if(delta>0){
   const next={...p,paidTotal:total,gem:p.gem+delta}
   localStorage.setItem(key,JSON.stringify(next))
   p=next
   if(!battle)home()
  }
  if(panel.open&&panel.classList.contains('store'))shop(shopTab)
  if(delta>0)say('+'+delta+' '+t('gemmes'))
 }catch{merchantReady=false}
 finally{checkingStore=false}
}
window.addEventListener('pageshow',()=>{
 if(!checkoutEnabled())return
 if(['#store-paid','#store-cancel'].includes(location.hash)){
  const paid=location.hash==='#store-paid'
  history.replaceState(null,'',location.pathname)
  shop(3)
  if(paid)for(const ms of [2200,6000,15000])setTimeout(syncPurchases,ms)
 }
})
