import {PGlite} from '@electric-sql/pglite'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {current,quote,settlement} from '../server/pass/rules.mjs'
const db=new PGlite()
await db.exec('create role anon; create role authenticated; create role service_role; create schema front;')
await db.exec(fs.readFileSync('server/pass/ledger.sql','utf8'))
const {season,endsAt}=current()
assert.equal(current(endsAt*1000).season,season+1)
assert.equal(quote(0,1),499);assert.equal(quote(0,2),999);assert.equal(quote(1,2),500)
assert.equal(quote(2,2),null);assert.equal(quote(1,1),null)
const owner={device:'a'.repeat(64),season,reality:false}
async function rpc(values={}){
 const {device,season,reality,op='status',cents,ticket,session_ref}={...owner,...values}
 return (await db.query('select public.shadow_pass_order($1,$2,$3,$4,$5,$6,$7) as o',[device,season,reality,op,cents,ticket,session_ref])).rows[0].o
}
for(const role of ['anon','authenticated']){
 await db.exec('set role '+role)
 await assert.rejects(rpc(),/permission denied/)
}
await db.exec('set role service_role')
const reserve=cents=>rpc({op:'reserve',cents})
assert.equal((await rpc()).level,0)
await assert.rejects(reserve(500),/not eligible/)
const first=await reserve(499)
assert.equal((await reserve(499)).orderId,first.orderId)
await assert.rejects(reserve(999),/in progress/)
function session(ticket,price){
 return {status:'complete',payment_status:'paid',currency:'eur',mode:'payment',id:'cs_test_'+price,
  metadata:{season:String(season),order:ticket,game:'shadow-pass'},client_reference_id:owner.device,amount_total:price,livemode:false}
}
const silver=session(first.orderId,499)
for(const patch of [{payment_status:'unpaid'},{amount_total:1},{currency:'usd'},{metadata:{}},{status:'open'},{livemode:true}]){
 assert.equal(settlement({...silver,...patch},false),null)
}
const receipt=settlement(silver,false)
await assert.rejects(rpc({...receipt,cents:999}),/mismatch/)
await assert.rejects(rpc({...receipt,device:'b'.repeat(64)}),/mismatch/)
await assert.rejects(rpc({...receipt,reality:true}),/mismatch/)
await rpc({...receipt,op:'bind'})
assert.equal((await rpc(receipt)).level,1)
assert.equal((await rpc(receipt)).level,1)
assert.equal((await rpc({season:season+1})).level,0)
assert.equal((await rpc({reality:true})).level,0)
await assert.rejects(reserve(999),/not eligible/)
const up=session((await reserve(500)).orderId,500)
assert.equal((await rpc(settlement(up,false))).level,2)
assert.equal((await rpc({...settlement(up,false),op:'refunded'})).level,1)
assert.equal((await rpc(settlement(up,false))).level,1)
await rpc({...receipt,op:'refunded'})
const abandoned=session((await reserve(999)).orderId,999)
abandoned.status='expired';abandoned.payment_status='unpaid';abandoned.id='cs_test_cancel'
assert.equal((await rpc(settlement(abandoned,false))).level,0)
const gold=session((await reserve(999)).orderId,999)
assert.equal((await rpc(settlement(gold,false))).level,2)
await assert.rejects(reserve(500),/not eligible/)
await db.close()
console.log('Pass prices, order isolation, roles, duplicate events, expiry, upgrade and refund OK')
