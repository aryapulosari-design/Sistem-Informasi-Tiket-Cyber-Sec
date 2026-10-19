import assert from 'node:assert/strict';
import {createClient} from '@supabase/supabase-js';
import {randomBytes} from 'node:crypto';
import {mkdirSync,writeFileSync} from 'node:fs';
import {databaseClient,safeDatabaseError} from './database.mjs';
const db=databaseClient(),subjects=Array.from({length:8},()=>randomBytes(32).toString('hex'));
const admin=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false}});
const anon=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,{auth:{persistSession:false}});
const ok=r=>{assert.equal(r.error,null,'Provider code '+r.error?.code);return r.data;},checks=[];
const reserve=(email,ip)=>admin.rpc('reserve_login_attempt',{p_email:email,p_ip:ip}).then(ok);
const finish=(id,failed)=>admin.rpc('finish_login_attempt',{p_id:id,p_failed:failed}).then(ok);
try{
 await db.connect();await db.query('reset role');
 const race=await Promise.all(Array.from({length:6},()=>reserve(subjects[0],subjects[1])));assert.equal(race.filter(Boolean).length,5);assert.equal(race.filter(v=>v===null).length,1);await Promise.all(race.filter(Boolean).map(id=>finish(id,true)));
 assert.equal(await reserve(subjects[0],subjects[2]),null);assert.equal(await reserve(subjects[3],subjects[1]),null);checks.push('five concurrent pending/failures; sixth blocked per email and per IP');
 for(let i=0;i<7;i++){const id=await reserve(subjects[4],subjects[5]);assert.ok(id);await finish(id,false);await finish(id,true);}
 assert.equal((await db.query('select count(*)::int n from csirt_private.login_attempts where subjects @> array[$1] and failed',[subjects[4]])).rows[0].n,0);checks.push('success does not consume failed quota; finish is idempotent');
 assert.ok(await reserve(subjects[6],subjects[7]));checks.push('identity isolation');
 await db.query("update csirt_private.login_attempts set attempted_at=now()-interval '16 minutes' where subjects && $1::text[]",[subjects]);
 assert.ok(await reserve(subjects[0],subjects[1]));checks.push('rolling window expiry');
 assert.ok((await anon.rpc('reserve_login_attempt',{p_email:subjects[0],p_ip:subjects[1]})).error);assert.ok((await anon.rpc('finish_login_attempt',{p_id:race.find(Boolean),p_failed:false})).error);checks.push('anonymous reserve/finish denied');
 console.log(JSON.stringify({ok:true,checks,limit:5,windowMinutes:15}));
}catch(e){safeDatabaseError(e);}
finally{
 await db.query('delete from csirt_private.login_attempts where subjects && $1::text[]',[subjects]).catch(e=>safeDatabaseError(e));await db.end().catch(()=>{});
 mkdirSync('docs/evidence/fase-14',{recursive:true});writeFileSync('docs/evidence/fase-14/login-budget.json',JSON.stringify({executedAt:new Date().toISOString(),ok:!process.exitCode,checks},null,2));
}
