import Stripe from 'npm:stripe@23.4.0'
import {current,quote,settlement} from './rules.mjs'
const origin='https://ludevelopp.github.io',game=origin+'/War/www/'
const headers={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'content-type,apikey',
 'Access-Control-Allow-Methods':'POST, OPTIONS','Cache-Control':'no-store'}
const reply=(data:unknown,status=200)=>Response.json(data,{headers,status})
async function ledger(input:Record<string,unknown>){
 const key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
 const response=await fetch(Deno.env.get('SUPABASE_URL')+'/rest/v1/rpc/shadow_pass_order',{
  method:'POST',headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'},
  body:JSON.stringify(input)})
 if(!response.ok)throw Error('ledger unavailable')
 return await response.json()
}
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response(null,{headers})
 if(req.method!=='POST')return reply({},405)
 const key=Deno.env.get('STRIPE_SECRET_KEY'),signing=Deno.env.get('SHADOW_PASS_WEBHOOK_SECRET')
 const mode=Deno.env.get('SHADOW_PASS_MODE'),live=mode==='live'
 if(!key||!signing||(!live&&mode!=='test')||!key.startsWith(live?'sk_live_':'sk_test_'))return reply({available:false})
 const stripe=new Stripe(key,{httpClient:Stripe.createFetchHttpClient()})
 try{
  const signature=req.headers.get('stripe-signature')
  if(signature){
   const event=await stripe.webhooks.constructEventAsync(await req.text(),signature,signing,undefined,Stripe.createSubtleCryptoProvider()).catch(()=>null)
   if(!event||event.livemode!==live)return reply({},400)
   if(event.type==='checkout.session.completed'||event.type==='checkout.session.expired'){
    const update=settlement(event.data.object,live)
    if(update)await ledger(update)
   }
   if(event.type==='charge.refunded'&&event.data.object.refunded){
    const pi=event.data.object.payment_intent
    if(typeof pi==='string'){
     const sessions=await stripe.checkout.sessions.list({payment_intent:pi,limit:1})
     const update=settlement(sessions.data[0],live)
     if(update)await ledger({...update,op:'refunded'})
    }
   }
   return reply({received:true})
  }
  if(req.headers.get('Origin')!==origin)return reply({},403)
  const {secret,action,season,level,cents}=await req.json()
  const now=current()
  if(typeof secret!=='string'||!/^[a-f0-9]{64}$/.test(secret)||season!==now.season||
    !['status','checkout','cancel'].includes(action))return reply({},400)
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('shadow-pass:'+secret))
  const device=Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('')
  const owner={device,season,reality:live}
  let state=await ledger(owner)
  if(state.session){
   let active=await stripe.checkout.sessions.retrieve(state.session)
   if(action==='cancel'&&active.status==='open')active=await stripe.checkout.sessions.expire(active.id)
   const update=settlement(active,live)
   if(update&&update.device===device&&update.season===season)state=await ledger(update)
  }
  const info={live,season,level:state.level,available:true,closing:Date.now()/1000>now.endsAt-2400,pending:!!state.session}
  if(action!=='checkout')return reply(info)
  const price=quote(state.level,level)
  if(!price||price!==cents||Date.now()/1000>now.endsAt-2400)return reply({},409)
  const order=await ledger({...owner,op:'reserve',cents:price})
  const session=await stripe.checkout.sessions.create({
   mode:'payment',allowed_payment_method_types:['card'],client_reference_id:device,
   metadata:{game:'shadow-pass',season:String(season),order:order.orderId},
   line_items:[{quantity:1,price_data:{currency:'eur',unit_amount:price,
    product_data:{name:'Shadow War · '+(price===499?'Silver':price===500?'Silver → Or':'Silver + Or')+' · '+new Date(now.endsAt*1000).toISOString().slice(0,10)}}}],
   success_url:game+'#pass-paid',cancel_url:game+'#pass-cancel',
   expires_at:Math.min(order.opened+2300,now.endsAt-30)
  },{idempotencyKey:'shadow-pass-'+order.orderId})
  await ledger({...owner,op:'bind',cents:price,ticket:order.orderId,session_ref:session.id})
  return reply({...info,url:session.url,cents:price})
 }catch{return reply({available:false},503)}
})
