// Supabase Edge Function. Deploy only after merchant configuration and sandbox tests.
import Stripe from 'npm:stripe@23.4.0'
import {packs,receipt} from './validate.mjs'

const origin='https://ludevelopp.github.io'
const game=origin+'/War/www/'
const headers={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'content-type,apikey',
 'Access-Control-Allow-Methods':'POST, OPTIONS','Cache-Control':'no-store'}
const reply=(data:unknown,status=200)=>Response.json(data,{headers,status})
async function ledger(input:Record<string,unknown>){
 const key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
 const response=await fetch(Deno.env.get('SUPABASE_URL')+'/rest/v1/rpc/front_receipts',{
  method:'POST',headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'},
  body:JSON.stringify(input)})
 if(!response.ok)throw Error('ledger unavailable')
 return await response.json()
}
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response(null,{headers})
 if(req.method!=='POST')return reply({},405)
 const key=Deno.env.get('STRIPE_SECRET_KEY'),signing=Deno.env.get('STRIPE_WEBHOOK_SECRET')
 const live=Deno.env.get('FRONT_CHECKOUT_MODE')==='live'
 if(!key||!signing||!key.startsWith(live?'sk_live_':'sk_test_'))return reply({available:false},503)
 const stripe=new Stripe(key,{httpClient:Stripe.createFetchHttpClient()})
 try{
  const signature=req.headers.get('stripe-signature')
  if(signature){
   const raw=await req.text()
   const event=await stripe.webhooks.constructEventAsync(raw,signature,signing,undefined,Stripe.createSubtleCryptoProvider()).catch(()=>null)
   if(!event)return reply({},400)
   const record=receipt(event,live)
   if(record)await ledger(record)
   return reply({received:true})
  }
  if(req.headers.get('Origin')!==origin)return reply({},403)
  const {secret,action,index}=await req.json()
  if(typeof secret!=='string'||!/^[a-f0-9]{64}$/.test(secret))return reply({},400)
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('front-store:'+secret))
  const device=Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('')
  if(action==='balance')return reply({total:await ledger({device}),live})
  if(action!=='buy'||!Number.isInteger(index)||!packs[index])return reply({},400)
  const {gems,cents}=packs[index]
  const session=await stripe.checkout.sessions.create({
   mode:'payment',payment_method_types:['card'],client_reference_id:device,
   metadata:{game:'front-acier',gems:String(gems)},
   line_items:[{quantity:1,price_data:{currency:'eur',unit_amount:cents,
    product_data:{name:'Front d’Acier · '+gems+' gemmes'}}}],
   success_url:game+'#store-paid',cancel_url:game+'#store-cancel'
  })
  return reply({url:session.url,live})
 }catch{return reply({error:'unavailable'},503)}
})
