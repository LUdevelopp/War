export const packs=[{gems:100,cents:99},{gems:550,cents:499},{gems:1200,cents:999}]
// Input must come from the verified Stripe event, never from a browser.
export function receipt(event,live){
 if(event.type!=='checkout.session.completed'||event.livemode!==live)return null
 const s=event.data.object
 const pack=packs.find(item=>String(item.gems)===s.metadata?.gems)
 if(!pack||s.metadata?.game!=='front-acier'||s.livemode!==live||s.currency!=='eur'||
    s.payment_status!=='paid'||s.mode!=='payment'||s.status!=='complete'||
    s.amount_total!==pack.cents||!/^cs_/.test(s.id)||!/^[a-f0-9]{64}$/.test(s.client_reference_id))return null
 return {receipt:s.id,device:s.client_reference_id,cents:pack.cents}
}
