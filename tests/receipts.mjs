import { PGlite } from '@electric-sql/pglite'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {packs,receipt} from '../server/checkout/validate.mjs'
const db=new PGlite()
await db.exec('create role anon; create role authenticated; create role service_role; create schema front;')
await db.exec(fs.readFileSync('server/checkout/ledger.sql','utf8'))
const device='a'.repeat(64)
const event={type:'checkout.session.completed',livemode:false,data:{object:{
 id:'cs_test_fake',metadata:{game:'front-acier',gems:'100'},client_reference_id:device,
 currency:'eur',amount_total:99,status:'complete',payment_status:'paid',mode:'payment',livemode:false
}}}
assert.equal(receipt(event,true),null)
for(const patch of [{payment_status:'unpaid'},{amount_total:1},{currency:'usd'},{metadata:{}},{status:'open'}]){
 const copy=structuredClone(event)
 Object.assign(copy.data.object,patch)
 assert.equal(receipt(copy,false),null)
}
await db.exec('set role anon')
await assert.rejects(db.query('select public.front_receipts($1)',[device]),/permission denied/)
await db.exec('set role service_role')
let total=0
for(const pack of packs){
 const obj=event.data.object
 obj.metadata.gems=String(pack.gems);obj.amount_total=pack.cents;obj.id='cs_test_'+pack.gems
 const r=receipt(event,false)
 total+=pack.gems
 for(let n=0;n<2;n++){
  const result=await db.query('select public.front_receipts($1,$2,$3) as total',[r.device,r.receipt,r.cents])
  assert.equal(Number(result.rows[0].total),total)
 }
}
await db.close()
console.log('Receipt validation, permissions and deduplication OK')
