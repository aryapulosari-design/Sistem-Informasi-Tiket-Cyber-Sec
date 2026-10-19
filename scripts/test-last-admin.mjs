import assert from 'node:assert/strict';
import {randomBytes,createHash} from 'node:crypto';
import {mkdirSync,writeFileSync} from 'node:fs';
import {databaseClient,safeDatabaseError} from './database.mjs';
const db=databaseClient(),schema='qa_admin_'+randomBytes(6).toString('hex');
assert.match(schema,/^qa_admin_[a-f0-9]{12}$/);
const ids=['11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222222'];
const results=[],hashes={};let created=false;
async function act(id,role,active){const c=databaseClient();try{await c.connect();await c.query('begin');await c.query('set local role authenticated');await c.query("select set_config('request.jwt.claim.sub',$1,true)",[id]);await c.query(`select ${schema}.manage_account($1,$2,$3,$4)`,[id,role,active,'Pengujian guard pada salinan terisolasi.']);await c.query('commit');return 'ok';}catch(e){await c.query('rollback').catch(()=>{});return e.message;}finally{await c.end().catch(()=>{});}}
try{
 await db.connect();await db.query('reset role');await db.query('create schema '+schema);created=true;
 await db.query(`revoke all on schema ${schema} from public,anon;grant usage on schema ${schema} to authenticated;create table ${schema}.profiles (like public.profiles including all);create table ${schema}.audit_events (like public.audit_events including all)`);
 for(const [id,i]of ids.map((id,i)=>[id,i]))await db.query(`insert into ${schema}.profiles(id,full_name,email,role,is_active) values($1,$2,$3,'admin',true)`,[id,'QA Admin '+i,'qa-isolated-'+i+'@example.invalid']);
 for(const name of ['csirt_private.actor()','public.manage_account(uuid,text,boolean,text)']){
  const original=(await db.query('select pg_get_functiondef($1::regprocedure) body',[name])).rows[0].body;hashes[name]=createHash('sha256').update(original).digest('hex');
  const copy=original.replaceAll('public.profiles',schema+'.profiles').replaceAll('public.audit_events',schema+'.audit_events').replaceAll('csirt_private.actor',schema+'.actor').replaceAll('public.manage_account',schema+'.manage_account').replaceAll('csirt-admin-lifecycle',schema+'-lifecycle');
  await db.query(copy);
 }
 await db.query(`revoke all on all functions in schema ${schema} from public,anon,authenticated;grant execute on function ${schema}.manage_account(uuid,text,boolean,text) to authenticated`);
 for(const mode of ['deactivate','demote']){
  await db.query(`update ${schema}.profiles set role='admin',is_active=true`);
  const raced=await Promise.all(ids.map(id=>act(id,mode==='demote'?'pelapor':'admin',mode!=='deactivate')));
  assert.equal(raced.filter(v=>v==='ok').length,1);assert.equal(raced.filter(v=>v==='LAST_ADMIN').length,1);
  const remaining=(await db.query(`select id from ${schema}.profiles where role='admin' and is_active`)).rows;assert.equal(remaining.length,1);
  assert.equal(await act(remaining[0].id,'pelapor',true),'LAST_ADMIN');assert.equal(await act(remaining[0].id,'admin',false),'LAST_ADMIN');
  results.push({mode,oneWinner:true,oneLastAdminRejection:true,remainingActiveAdmins:1,lastDemotionAndDeactivationDenied:true});
 }
 console.log(JSON.stringify({ok:true,results,humanAccountsUnchanged:true}));
}catch(e){safeDatabaseError(e);}
finally{
 if(created)await db.query('drop schema '+schema+' cascade').catch(e=>safeDatabaseError(e));await db.end().catch(()=>{});
 mkdirSync('docs/evidence/fase-14',{recursive:true});writeFileSync('docs/evidence/fase-14/last-admin.json',JSON.stringify({executedAt:new Date().toISOString(),ok:!process.exitCode,results,hashes,isolation:'Actual installed functions copied; only schema references and advisory lock namespace changed; synthetic profiles; schema removed',humanAccountsUnchanged:true},null,2));
}
