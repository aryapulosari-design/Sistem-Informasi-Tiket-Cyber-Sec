import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {createClient} from '@supabase/supabase-js';
import {databaseClient,safeDatabaseError} from './database.mjs';
const f=JSON.parse(readFileSync('.test-secrets/fixtures.json','utf8')),db=databaseClient(),clients={};
const ok=r=>{if(r.error)throw Object.assign(new Error('Provider rejected operation'),{code:r.error.code||r.error.status||'PROVIDER_ERROR'});return r.data;};
try{
 await db.connect();for(const name of ['pelaporA','pelaporB','petugasA','petugasB','admin']){const c=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,{auth:{persistSession:false,autoRefreshToken:false}});ok(await c.auth.signInWithPassword(f.accounts[name]));clients[name]=c;}
 const a=clients.pelaporA,admin=clients.admin;
 let t=ok(await a.rpc('create_incident',{p_input:{title:'Notifikasi transaksi sintetis',category:'Lainnya',description:'Data sintetis untuk memeriksa penerima dan replay notifikasi.',incident_time:null,incident_time_unknown:true,request_key:randomUUID()}}));
 t=ok(await admin.rpc('handle_incident',{p_id:t.id,p_version:t.version,p_operation:'assign',p_input:{note:'Menugaskan fixture untuk pemeriksaan notifikasi.',assignee:f.accounts.petugasA.id}}));
 const message=ok(await a.rpc('add_incident_message',{p_id:t.id,p_body:'Keterangan publik pelapor untuk petugas pemilik.',p_visibility:'public',p_request_key:randomUUID()}));
 const event=(await db.query("select id from public.ticket_logs where details->>'message_id'=$1",[message.id])).rows[0].id;
 let recipients=(await db.query('select user_id from public.notifications where event_id=$1',[event])).rows.map(r=>r.user_id);
 assert.deepEqual(recipients,[f.accounts.petugasA.id]);
 t=ok(await admin.rpc('handle_incident',{p_id:t.id,p_version:t.version,p_operation:'assign',p_input:{note:'Mengalihkan fixture sebelum replay event lama.',assignee:f.accounts.petugasB.id}}));
 await db.query('select csirt_private.notify_event($1)',[event]);await db.query('select csirt_private.notify_event($1)',[event]);
 assert.deepEqual((await db.query('select user_id from public.notifications where event_id=$1',[event])).rows.map(r=>r.user_id),recipients);
 const internal='NOTIF_INTERNAL_'+randomUUID();
 ok(await admin.rpc('add_incident_message',{p_id:t.id,p_body:internal,p_visibility:'internal',p_request_key:randomUUID()}));
 const all=(await db.query('select n.*,e.visibility from public.notifications n join public.ticket_logs e on e.id=n.event_id where n.ticket_id=$1',[t.id])).rows;
 assert.ok(!JSON.stringify(all).includes(internal));assert.ok(!all.some(n=>n.visibility==='internal'&&n.user_id===f.accounts.pelaporA.id));assert.ok(all.every(n=>n.user_id!==null));
 const mine=ok(await a.from('notifications').select('*').eq('ticket_id',t.id));assert.ok(mine.length);
 ok(await clients.pelaporB.from('notifications').update({is_read:true}).eq('id',mine[0].id));assert.equal(ok(await a.from('notifications').select('is_read').eq('id',mine[0].id).single()).is_read,false);
 ok(await a.from('notifications').update({is_read:true}).eq('id',mine[0].id));assert.equal(ok(await a.from('notifications').select('is_read').eq('id',mine[0].id).single()).is_read,true);
 assert.ok(all.every(n=>n.user_id!==((n.title==='Pesan publik')?f.accounts.pelaporA.id:'none')));
 console.log(JSON.stringify({ok:true,checks:['reporter message notifies assignee','replay preserves original targets after reassignment','no internal payload or reporter recipient','read isolation','own mark read']}));
}catch(e){console.error(JSON.stringify({at:e.stack?.split('\n').filter(line=>line.includes('test-notifications.mjs')).slice(0,2).map(s=>s.trim())}));safeDatabaseError(e);}finally{await db.end();}
