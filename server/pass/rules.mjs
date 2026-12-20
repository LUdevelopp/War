const start=Date.UTC(2026,11,7),span=28*86400000
export function current(now=Date.now()){
 const season=Math.floor((now-start)/span)
 return {season,endsAt:(start+(season+1)*span)/1000}
}
export function quote(level,wanted){
 if(level===0&&wanted===1)return 499
 if(level===0&&wanted===2)return 999
 if(level===1&&wanted===2)return 500
 return null
}
// Only for a signature-verified Checkout Session or a server-side Stripe API response.
export function settlement(s,live){
 if(!s||s.livemode!==live||s.currency!=='eur'||s.mode!=='payment'||s.metadata?.game!=='shadow-pass'||
    !/^cs_\w+$/.test(s.id)||!/^\w{8}-(\w{4}-){3}\w{12}$/.test(s.metadata.order)||
    !/^[0-9a-f]{64}$/.test(s.client_reference_id)||!/^(-?\d+)$/.test(s.metadata.season)||
    ![499,500,999].includes(s.amount_total))return null
 const op=s.status==='complete'&&s.payment_status==='paid'?'paid':s.status==='expired'?'expired':null
 if(!op)return null
 return {op,device:s.client_reference_id,reality:live,season:Number(s.metadata.season),ticket:s.metadata.order,session_ref:s.id,cents:s.amount_total}
}
