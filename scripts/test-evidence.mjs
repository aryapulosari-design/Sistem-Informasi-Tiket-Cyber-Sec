import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {randomUUID,createHash} from 'node:crypto';
import {createClient} from '@supabase/supabase-js';
import sharp from 'sharp';
import {databaseClient,safeDatabaseError} from './database.mjs';
const f=JSON.parse(readFileSync('.test-secrets/fixtures.json','utf8'));
const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const opts={auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(i,o={})=>fetch(i,{...o,signal:AbortSignal.timeout(20000)})}};
const admin=createClient(url,process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY,opts),owner=createClient(url,key,opts);
const db=databaseClient();let fault=false;const reservedIds=[];
const ok=r=>{assert.equal(r.error,null,'Provider code '+r.error?.code);return r.data;};
try {
 await db.connect();ok(await owner.auth.signInWithPassword(f.accounts.pelaporA));
 const t=ok(await owner.rpc('create_incident',{p_input:{title:'Lampiran fault injection sintetis',category:'Lainnya',description:'Tiket sintetis untuk menguji batas dan rollback finalisasi lampiran.',incident_time:null,incident_time_unknown:true,request_key:randomUUID()}}));
 const bytes=await sharp({create:{width:16,height:16,channels:3,background:'green'}}).png().toBuffer();const sha=createHash('sha256').update(bytes).digest('hex');
 const input={p_actor:f.accounts.pelaporA.id,p_ticket:t.id,p_key:randomUUID(),p_sha:sha,p_size:bytes.length,p_mime:'image/png'};
 assert.ok((await owner.rpc('reserve_evidence',input)).error);
 const a=ok(await admin.rpc('reserve_evidence',input));reservedIds.push(a.id);
 assert.equal(ok(await admin.rpc('reserve_evidence',input)).id,a.id);
 assert.ok((await admin.rpc('reserve_evidence',{...input,p_sha:'0'.repeat(64)})).error);
 assert.ok((await admin.rpc('finalize_evidence',{p_actor:input.p_actor,p_id:a.id})).error);
 // Simulate an upload outage: missing object keeps a retryable reservation.
 assert.equal((await db.query('select state from public.ticket_attachments where id=$1',[a.id])).rows[0].state,'pending');
 ok(await admin.storage.from('evidence').upload(a.storage_path,bytes,{contentType:'image/png'}));
 await db.query(`create function csirt_private.test_evidence_fault() returns trigger language plpgsql as $$ begin if new.ticket_id='${t.id}'::uuid and new.action_type='Lampiran ditambahkan' then raise exception 'TEST_FAULT'; end if; return new; end; $$`);
 await db.query('create trigger test_evidence_fault before insert on public.ticket_logs for each row execute function csirt_private.test_evidence_fault()');fault=true;
 assert.ok((await admin.rpc('finalize_evidence',{p_actor:input.p_actor,p_id:a.id})).error);
 assert.equal((await db.query('select state from public.ticket_attachments where id=$1',[a.id])).rows[0].state,'pending');
 await db.query('drop trigger test_evidence_fault on public.ticket_logs');await db.query('drop function csirt_private.test_evidence_fault()');fault=false;
 assert.equal(ok(await admin.rpc('finalize_evidence',{p_actor:input.p_actor,p_id:a.id})).state,'finalized');
 assert.equal(ok(await admin.rpc('finalize_evidence',{p_actor:input.p_actor,p_id:a.id})).id,a.id);
 assert.equal((await db.query("select count(*)::int as n from public.ticket_logs where ticket_id=$1 and action_type='Lampiran ditambahkan'",[t.id])).rows[0].n,1);
 // Quota reservations count pending objects, so racing uploads cannot overbook.
 const quota=ok(await owner.rpc('create_incident',{p_input:{title:'Batas lampiran sintetis',category:'Lainnya',description:'Tiket sintetis untuk menguji kuota file pending dan aktif.',incident_time:null,incident_time_unknown:true,request_key:randomUUID()}}));
 const many=await Promise.all(Array.from({length:11},()=>admin.rpc('reserve_evidence',{...input,p_ticket:quota.id,p_key:randomUUID(),p_size:5242880})));
 const good=many.filter(r=>!r.error);assert.equal(good.length,10);assert.equal(many.filter(r=>r.error).length,1);
 reservedIds.push(...good.map(r=>r.data.id));
 const sum=await db.query('select sum(size_bytes)::bigint as n from public.ticket_attachments where ticket_id=$1',[quota.id]);assert.equal(Number(sum.rows[0].n),52428800);
 const bucket=await db.query("select public from storage.buckets where id='evidence'");assert.equal(bucket.rows[0].public,false);
 console.log(JSON.stringify({ok:true,checks:['validator RPC denied to regular users','retry and payload conflict','missing upload rejected','event failure rolls back finalization','finalize retry emits once','11 concurrent reservations: 10 allowed, total 50MiB','private bucket']}));
 // Only pending reservations from this run are removed; finalized evidence is retained.
 await db.query("delete from public.ticket_attachments where id=any($1::uuid[]) and state='pending'",[reservedIds]);
}catch(e){safeDatabaseError(e);}
finally {if(fault){await db.query('drop trigger if exists test_evidence_fault on public.ticket_logs').catch(()=>{});await db.query('drop function if exists csirt_private.test_evidence_fault()').catch(()=>{});}await db.end();}
