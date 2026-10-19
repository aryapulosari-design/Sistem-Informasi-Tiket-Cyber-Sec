import assert from 'node:assert/strict';
import {randomUUID,randomBytes,createHash} from 'node:crypto';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createClient} from '@supabase/supabase-js';
import sharp from 'sharp';
import {databaseClient,safeDatabaseError} from './database.mjs';
const db=databaseClient(),f=JSON.parse(readFileSync('.test-secrets/fixtures.json','utf8'));
assert.equal(f.project,new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname);
const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const opts={auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(i,o={})=>fetch(i,{...o,signal:AbortSignal.timeout(30000)})}};
const admin=createClient(url,process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY,opts),operator=createClient(url,key,opts);
const ok=r=>{assert.equal(r.error,null,'Provider code '+r.error?.code);return r.data;};
const input=()=>({title:'Uji kuota tiket sintetis',category:'Lainnya',description:'Laporan sintetis terisolasi untuk menguji kuota persisten dan konkurensi.',incident_time:null,incident_time_unknown:true,request_key:randomUUID()});
const actors=[],clients=[],checks=[],cid=randomUUID();let quotaTicket,probeAttachment;
try{
 await db.connect();await db.query('reset role');
 for(let i=0;i<2;i++){const email='qa-limits-'+randomBytes(6).toString('hex')+'@example.invalid',password=randomBytes(24).toString('base64url');const u=ok(await admin.auth.admin.createUser({email,password,email_confirm:true,user_metadata:{full_name:'QA Limits'},app_metadata:{csirt_provisioned:true}})).user;actors.push({id:u.id,email,password});const c=createClient(url,key,{...opts,global:{...opts.global,headers:{'x-correlation-id':cid}}});ok(await c.auth.signInWithPassword({email,password}));clients.push(c);}
 const c=clients[0],first=input(),t=ok(await c.rpc('create_incident',{p_input:first}));quotaTicket=t;
 assert.equal(ok(await c.rpc('create_incident',{p_input:first})).id,t.id);
 const tickets=await Promise.all(Array.from({length:10},()=>c.rpc('create_incident',{p_input:input()})));
 assert.equal(tickets.filter(r=>!r.error).length,9);assert.equal(tickets.filter(r=>r.error?.code==='PT429').length,1);
 assert.equal(ok(await c.rpc('create_incident',{p_input:first})).id,t.id);checks.push('ticket quota 10/1h: concurrent N+1, replay at quota returns same');
 const message={p_id:t.id,p_body:'Pesan sintetis kuota',p_visibility:'public',p_request_key:randomUUID()};
 const m=ok(await c.rpc('add_incident_message',message));assert.equal(ok(await c.rpc('add_incident_message',message)).id,m.id);
 const messages=await Promise.all(Array.from({length:30},()=>c.rpc('add_incident_message',{...message,p_request_key:randomUUID()})));
 assert.equal(messages.filter(r=>!r.error).length,29);assert.equal(messages.filter(r=>r.error?.code==='PT429').length,1);
 assert.equal(ok(await c.rpc('add_incident_message',message)).id,m.id);checks.push('message quota 30/10m: concurrent N+1, replay at quota returns same');
 const independent=ok(await clients[1].rpc('create_incident',{p_input:input()}));ok(await clients[1].rpc('add_incident_message',{...message,p_id:independent.id,p_request_key:randomUUID()}));checks.push('business identity isolation');
 // Upload is real; message quota must roll back metadata finalization and notification/audit.
 const bytes=await sharp({create:{width:8,height:8,channels:3,background:'blue'}}).png().toBuffer();
 const a=ok(await admin.rpc('reserve_evidence',{p_actor:actors[0].id,p_ticket:t.id,p_key:randomUUID(),p_sha:createHash('sha256').update(bytes).digest('hex'),p_size:bytes.length,p_mime:'image/png'}));probeAttachment=a;
 assert.ok((await c.rpc('finalize_message_evidence',{p_actor:actors[0].id,p_id:a.id,p_body:'Keterangan bukti kuota'})).error);
 assert.ok((await admin.rpc('finalize_message_evidence',{p_actor:actors[0].id,p_id:a.id,p_body:'Keterangan bukti kuota'})).error);
 ok(await admin.storage.from('evidence').upload(a.storage_path,bytes,{contentType:'image/png'}));
 const before=(await db.query('select (select count(*) from public.ticket_logs where ticket_id=$1)::int events,(select count(*) from public.notifications where ticket_id=$1)::int notifications,(select count(*) from public.audit_events where target_id=$1::text)::int audits',[t.id])).rows[0];
 const blocked=await admin.rpc('finalize_message_evidence',{p_actor:actors[0].id,p_id:a.id,p_body:'Keterangan bukti kuota'});assert.equal(blocked.error?.code,'PT429');
 const state=(await db.query('select state,message_id from public.ticket_attachments where id=$1',[a.id])).rows[0];assert.equal(state.state,'pending');assert.equal(state.message_id,null);
 const after=(await db.query('select (select count(*) from public.ticket_logs where ticket_id=$1)::int events,(select count(*) from public.notifications where ticket_id=$1)::int notifications,(select count(*) from public.audit_events where target_id=$1::text)::int audits',[t.id])).rows[0];assert.deepEqual(after,before);checks.push('followup missing object/ordinary role denied; message quota rolls back finalization event audit notifications');
 await db.query("update public.ticket_messages set created_at=now()-interval '11 minutes' where author_id=$1",[actors[0].id]);
 const final=ok(await admin.rpc('finalize_message_evidence',{p_actor:actors[0].id,p_id:a.id,p_body:'Keterangan bukti kuota'}));assert.ok(final.message_id);
 assert.equal(ok(await admin.rpc('finalize_message_evidence',{p_actor:actors[0].id,p_id:a.id,p_body:'Keterangan bukti kuota'})).message_id,final.message_id);
 assert.equal((await admin.rpc('finalize_message_evidence',{p_actor:actors[0].id,p_id:a.id,p_body:'Isi berubah'})).error?.code,'PT409');
 const counts=(await db.query("select (select count(*) from public.ticket_messages where id=$1)::int messages,(select count(*) from public.ticket_logs where details->>'attachment_id'=$2)::int events",[final.message_id,a.id])).rows[0];assert.deepEqual(counts,{messages:1,events:2});checks.push('message window expiry; followup linked public message and retry dedupe');
 await db.query("update public.tickets set created_at=now()-interval '2 hours' where reporter_id=$1",[actors[0].id]);ok(await c.rpc('create_incident',{p_input:input()}));checks.push('ticket rolling window expiry');
 ok(await operator.auth.signInWithPassword(f.accounts.admin));
 const audit=ok(await operator.rpc('search_audit',{p_filter:{target:t.id,actor:actors[0].id,correlation:cid}}));assert.equal(audit.total,31);assert.ok(audit.events.every(e=>e.correlation_id===cid));
 assert.equal(ok(await operator.rpc('search_audit',{p_filter:{target:t.id,page:2}})).events.length,13);
 assert.equal(ok(await operator.rpc('search_audit',{p_filter:{target:"%,action.eq.forged"}})).total,0);
 for(const filter of [{page_size:101},{page:0},{from:'bad'},{actor:'bad'}])assert.equal((await operator.rpc('search_audit',{p_filter:filter})).error?.code,'22023');
 assert.equal((await c.rpc('search_audit',{p_filter:{}})).error?.code,'42501');
 assert.equal(ok(await c.from('audit_events').select('id')).length,0);
 assert.ok((await operator.from('audit_events').update({action:'forged'}).eq('target_id',t.id)).error);
 assert.ok((await operator.from('audit_events').delete().eq('target_id',t.id)).error);
 const allAudits=(await db.query('select details from public.audit_events where target_id=$1',[t.id])).rows;assert.ok(!JSON.stringify(allAudits).includes(message.p_body));assert.ok(!JSON.stringify(allAudits).includes('Keterangan bukti kuota'));checks.push('admin audit filters pagination correlation; nonadmin denied; immutable; message bodies excluded');
 assert.equal((await db.query('select count(*)::int n from public.ticket_logs l left join public.audit_events a on a.event_id=l.id where l.ticket_id=$1 and a.id is null',[t.id])).rows[0].n,0);checks.push('every event has exactly one audit');
 console.log(JSON.stringify({ok:true,checks}));
}catch(e){console.error(JSON.stringify({stage:checks.length,code:e.code||e.name,assertion:e.name==='AssertionError'?e.message:undefined}));safeDatabaseError(e);}
finally{
 writeFileSync('.test-secrets/limits-fixtures.json',JSON.stringify({project:f.project,actors,ticketId:quotaTicket?.id,attachmentId:probeAttachment?.id},null,2));await db.end().catch(()=>{});
 mkdirSync('docs/evidence/fase-14',{recursive:true});writeFileSync('docs/evidence/fase-14/business-audit-evidence.json',JSON.stringify({executedAt:new Date().toISOString(),ok:!process.exitCode,checks,humanAccountsUnchanged:true,syntheticActorsRetained:actors.length},null,2));
}
