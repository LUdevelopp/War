import { PGlite } from '@electric-sql/pglite'
import fs from 'node:fs'
import {createInterface} from 'node:readline'

const db=new PGlite()
await db.exec('create role anon; create role authenticated;')
await db.exec(fs.readFileSync('server/front.sql','utf8'))
await db.exec(fs.readFileSync('server/air.sql','utf8'))
await db.exec(fs.readFileSync('server/clans.sql','utf8'))
console.log('ready')
for await (const line of createInterface({input:process.stdin})) {
 const {secret,op,args,clan}=JSON.parse(line)
 if(op==="clock"){await db.query("update front.matches set started=now()-$1 * interval '1 millisecond' where code=$2",[args.ms,args.code]);console.log("{}");continue}
 try {
  const {rows}=await db.query(clan?'select public.front_clan($1,$2,$3) as data':'select public.front_v2($1,$2,$3) as data',[secret,op,JSON.stringify(args)])
  console.log(JSON.stringify(rows[0].data))
 }catch(err){
  console.error(err.message)
  console.log('{"error":"db"}')
 }
}
await db.close()
