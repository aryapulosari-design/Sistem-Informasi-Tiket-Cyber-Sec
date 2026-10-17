import assert from 'node:assert/strict';
import { createClient } from '@supabase/supabase-js';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { randomUUID, randomBytes } from 'node:crypto';
import { databaseClient, safeDatabaseError } from './database.mjs';

const fixture = JSON.parse(readFileSync('.test-secrets/fixtures.json','utf8'));
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const options = { auth: { persistSession:false,autoRefreshToken:false,detectSessionInUrl:false }, global: {
  fetch: (input, init={}) => fetch(input,{...init,signal:AbortSignal.timeout(20000)}),
} };
const admin = createClient(url,process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY,options);
const db = databaseClient();
const clients = {};
const results = [];
let current = 'setup'; let fault = false; let probe;
const one = data => Array.isArray(data) ? data[0] : data;
function ok(response) { assert.equal(response.error,null,`Unexpected provider code ${response.error?.code}`); return one(response.data); }
function rejected(response) { assert.ok(response.error,'Expected database rejection'); }
function pass(name) { results.push({test:name,ok:true}); console.log(JSON.stringify(results.at(-1))); }
const createInput = { title:'Dugaan phishing pengujian sintetis',category:'Lainnya',description:'Data sintetis untuk pengujian integrasi akses database.',incident_time:null,incident_time_unknown:true,request_key:randomUUID() };
try {
  await db.connect();
  for(const [name,account] of Object.entries(fixture.accounts)) {
    const client=createClient(url,key,options);
    const login=await client.auth.signInWithPassword({email:account.email,password:account.password});
    assert.equal(login.error,null,'Fixture login failed'); clients[name]=client;
  }
  current='anonymous and active account boundaries';
  rejected(await createClient(url,key,options).from('tickets').select('id'));
  rejected(await clients.inactive.rpc('create_incident',{p_input:createInput}));
  const inactiveRead=await clients.inactive.from('profiles').select('id'); assert.equal(inactiveRead.data?.length,0);
  pass(current);

  current='safe profile trigger and metadata role';
  const created=await admin.auth.admin.createUser({email:`qa-role-probe-${randomBytes(5).toString('hex')}@example.invalid`,password:randomBytes(24).toString('base64url'),email_confirm:true,user_metadata:{role:'admin',full_name:'QA Role Probe'},app_metadata:{csirt_provisioned:true}});
  assert.equal(created.error,null); probe=created.data.user.id;
  assert.equal((await db.query('select role from public.profiles where id=$1',[probe])).rows[0].role,'pelapor');
  ok(await clients.pelaporA.auth.updateUser({data:{role:'admin'}}));
  const profile=ok(await clients.pelaporA.from('profiles').select('role').eq('id',fixture.accounts.pelaporA.id).single()); assert.equal(profile.role,'pelapor');
  rejected(await clients.pelaporA.from('profiles').update({role:'admin'}).eq('id',fixture.accounts.pelaporA.id));
  assert.equal((await clients.pelaporA.from('profiles').select('id').eq('id',fixture.accounts.pelaporB.id)).data.length,0);
  pass(current);

  current='create validation and concurrent idempotency';
  console.log(JSON.stringify({running:current}));
  rejected(await clients.pelaporA.rpc('create_incident',{p_input:{...createInput,role:'admin'}}));
  rejected(await clients.pelaporA.rpc('create_incident',{p_input:{...createInput,title:'   '}}));
  const concurrent=await Promise.all([1,2].map(()=>clients.pelaporA.rpc('create_incident',{p_input:createInput})));
  const t=ok(concurrent[0]); assert.equal(ok(concurrent[1]).id,t.id);
  fixture.lastTicket=t.id; writeFileSync('.test-secrets/fixtures.json',JSON.stringify(fixture,null,2));
  rejected(await clients.pelaporA.rpc('create_incident',{p_input:{...createInput,title:'Payload berbeda untuk kunci sama'}}));
  assert.equal((await clients.pelaporA.from('ticket_logs').select('id').eq('ticket_id',t.id)).data.length,1);
  pass(current);

  current='reporter ownership and direct write restrictions';
  assert.equal((await clients.pelaporB.from('tickets').select('*').eq('id',t.id)).data.length,0);
  rejected(await clients.pelaporB.rpc('add_incident_message',{p_id:t.id,p_body:'Tidak boleh masuk',p_visibility:'public',p_request_key:randomUUID()}));
  rejected(await clients.pelaporA.from('tickets').update({status:'Selesai'}).eq('id',t.id));
  rejected(await clients.pelaporA.from('ticket_logs').insert({ticket_id:t.id,changed_by:fixture.accounts.pelaporA.id,action_type:'forged',action_note:'forged'}));
  pass(current);

  current='concurrent claim, owner and version guards';
  const claim=await Promise.all(['petugasA','petugasB'].map(name=>clients[name].rpc('handle_incident',{p_id:t.id,p_version:1,p_operation:'claim',p_input:{note:'Mengambil tiket untuk pengujian.'}})));
  assert.equal(claim.filter(x=>!x.error).length,1); assert.equal(claim.filter(x=>!!x.error).length,1);
  const winnerIndex=claim.findIndex(x=>!x.error); const ownerName=['petugasA','petugasB'][winnerIndex]; const otherName=['petugasA','petugasB'][1-winnerIndex]; const owner=clients[ownerName]; let ticket=ok(claim[winnerIndex]);
  rejected(await clients[otherName].rpc('handle_incident',{p_id:t.id,p_version:ticket.version,p_operation:'triage',p_input:{note:'Mencoba triase tiket orang lain.',urgency:'Kritis'}}));
  rejected(await owner.rpc('handle_incident',{p_id:t.id,p_version:ticket.version,p_operation:'start',p_input:{note:'Belum ada urgensi resmi dipilih.'}}));
  ticket=ok(await owner.rpc('handle_incident',{p_id:t.id,p_version:ticket.version,p_operation:'triage',p_input:{note:'Dampak terbatas pada akun uji.',urgency:'Sedang'}}));
  rejected(await owner.rpc('handle_incident',{p_id:t.id,p_version:1,p_operation:'start',p_input:{note:'Versi yang sudah kedaluwarsa.'}}));
  pass(current);

  current='event failure rolls back ticket mutation';
  await db.query(`create or replace function csirt_private.qa_fail_event() returns trigger language plpgsql set search_path='' as $$ begin if new.ticket_id='${t.id}'::uuid and new.action_type='Triase' then raise exception 'QA_EVENT_FAILURE'; end if; return new; end; $$`);
  await db.query('create trigger qa_event_failure before insert on public.ticket_logs for each row execute function csirt_private.qa_fail_event()'); fault=true;
  rejected(await owner.rpc('handle_incident',{p_id:t.id,p_version:ticket.version,p_operation:'triage',p_input:{note:'Transaksi harus dibatalkan seluruhnya.',urgency:'Kritis'}}));
  const after=ok(await owner.from('tickets').select('*').eq('id',t.id).single()); assert.equal(after.version,ticket.version); assert.equal(after.urgency,'Sedang');
  await db.query('drop trigger qa_event_failure on public.ticket_logs'); await db.query('drop function csirt_private.qa_fail_event()'); fault=false;
  pass(current);

  current='internal visibility, append-only messages and dedupe';
  const internalBody=`Catatan internal sintetis ${randomUUID()}`;
  ok(await owner.rpc('add_incident_message',{p_id:t.id,p_body:internalBody,p_visibility:'internal',p_request_key:randomUUID()}));
  const messageKey=randomUUID();
  const messages=await Promise.all([1,2].map(()=>clients.pelaporA.rpc('add_incident_message',{p_id:t.id,p_body:'Keterangan tambahan sintetis.',p_visibility:'public',p_request_key:messageKey})));
  assert.equal(ok(messages[0]).id,ok(messages[1]).id);
  const publicMessages=await clients.pelaporA.from('ticket_messages').select('*').eq('ticket_id',t.id);
  assert.ok(!JSON.stringify(publicMessages.data).includes(internalBody));
  const publicEvents=await clients.pelaporA.from('ticket_logs').select('*').eq('ticket_id',t.id); assert.ok(!JSON.stringify(publicEvents.data).includes(internalBody));
  const notifications=await clients.pelaporA.from('notifications').select('*').eq('ticket_id',t.id); assert.ok(!JSON.stringify(notifications.data).includes(internalBody));
  rejected(await clients.pelaporA.rpc('add_incident_message',{p_id:t.id,p_body:'Percobaan catatan internal.',p_visibility:'internal',p_request_key:randomUUID()}));
  rejected(await owner.from('ticket_messages').update({body:'changed'}).eq('ticket_id',t.id));
  pass(current);

  current='legal transitions, resolution and retained reopen history';
  ticket=ok(await owner.rpc('handle_incident',{p_id:t.id,p_version:ticket.version,p_operation:'start',p_input:{note:'Memulai penanganan akun uji.'}}));
  rejected(await owner.rpc('handle_incident',{p_id:t.id,p_version:ticket.version,p_operation:'resolve',p_input:{note:'Tanpa ringkasan wajib ditolak.'}}));
  ticket=ok(await owner.rpc('handle_incident',{p_id:t.id,p_version:ticket.version,p_operation:'resolve',p_input:{note:'Menutup penanganan sintetis.',resolution_type:'Ditangani',summary:'Pengujian selesai dan akses akun uji sudah dipulihkan.'}}));
  assert.equal(ticket.status,'Selesai'); assert.ok(ticket.resolved_at);
  rejected(await owner.rpc('handle_incident',{p_id:t.id,p_version:ticket.version,p_operation:'reopen',p_input:{note:'Petugas tidak boleh buka kembali.'}}));
  ticket=ok(await clients.admin.rpc('handle_incident',{p_id:t.id,p_version:ticket.version,p_operation:'reopen',p_input:{note:'Admin membuka kembali untuk uji.'}}));
  assert.equal(ticket.status,'Diproses');
  const history=await clients.admin.from('ticket_logs').select('*').eq('ticket_id',t.id).eq('action_type','Dibuka kembali'); assert.ok(history.data[0].details.previous_resolution);
  const reference=ok(await clients.pelaporB.rpc('create_incident',{p_input:{...createInput,request_key:randomUUID()}}));
  rejected(await owner.rpc('handle_incident',{p_id:t.id,p_version:ticket.version,p_operation:'resolve',p_input:{note:'Acuan diri sendiri wajib ditolak.',resolution_type:'Duplikat',summary:'Pengujian validasi referensi duplikat.',duplicate_of:t.id}}));
  ticket=ok(await owner.rpc('handle_incident',{p_id:t.id,p_version:ticket.version,p_operation:'resolve',p_input:{note:'Menutup sebagai duplikat tiket sintetis.',resolution_type:'Duplikat',summary:'Duplikat sudah dikaitkan dengan tiket referensi sintetis.',duplicate_of:reference.id}}));
  const closed=ok(await clients.admin.from('ticket_logs').select('details').eq('ticket_id',t.id).eq('action_type','Tiket selesai').order('created_at',{ascending:false}).limit(1).single());assert.equal(closed.details.duplicate_of,reference.id);
  ticket=ok(await clients.admin.rpc('handle_incident',{p_id:t.id,p_version:ticket.version,p_operation:'reopen',p_input:{note:'Membuka kembali duplikat untuk memeriksa riwayat lengkap.'}}));
  const reopened=ok(await clients.admin.from('ticket_logs').select('details').eq('ticket_id',t.id).eq('action_type','Dibuka kembali').order('created_at',{ascending:false}).limit(1).single());assert.equal(reopened.details.previous_duplicate_of,reference.id);assert.equal(reopened.details.previous_resolution_type,'Duplikat');
  pass(current);

  current='admin account lifecycle, active session revocation and last admin';
  rejected(await clients.pelaporA.rpc('manage_account',{p_id:fixture.accounts.pelaporA.id,p_role:'admin',p_active:true,p_reason:'Percobaan eskalasi oleh pelapor.'}));
  const activeAdmins=await db.query("select count(*)::int n from public.profiles where role='admin' and is_active");
  if(activeAdmins.rows[0].n===1) rejected(await clients.admin.rpc('manage_account',{p_id:fixture.accounts.admin.id,p_role:'pelapor',p_active:false,p_reason:'Admin terakhir harus dilindungi.'}));
  ok(await clients.admin.rpc('manage_account',{p_id:fixture.accounts[otherName].id,p_role:'tim_it',p_active:false,p_reason:'Menonaktifkan fixture untuk uji sesi.'}));
  rejected(await clients[otherName].rpc('create_incident',{p_input:{...createInput,request_key:randomUUID()}}));
  assert.equal((await clients[otherName].from('tickets').select('id')).data.length,0);
  ok(await clients.admin.rpc('manage_account',{p_id:fixture.accounts[otherName].id,p_role:'tim_it',p_active:true,p_reason:'Mengaktifkan fixture setelah pengujian.'}));
  pass(current);

  current='notification recipient isolation and private bucket';
  const noteRows=(await clients.pelaporA.from('notifications').select('*').eq('ticket_id',t.id)).data;
  assert.equal(new Set(noteRows.map(x=>x.event_id)).size,noteRows.length);
  if(noteRows.length) {
    const before=noteRows[0].is_read;
    ok(await clients.pelaporB.from('notifications').update({is_read:true}).eq('id',noteRows[0].id));
    assert.equal(ok(await clients.pelaporA.from('notifications').select('*').eq('id',noteRows[0].id).single()).is_read,before);
  }
  const bucket=await admin.storage.getBucket('evidence'); assert.equal(bucket.error,null); assert.equal(bucket.data.public,false);
  pass(current);
} catch(error) { results.push({test:current,ok:false,code:error.code||error.name}); safeDatabaseError(error); }
finally {
  if(fault) { await db.query('drop trigger if exists qa_event_failure on public.ticket_logs').catch(()=>{}); await db.query('drop function if exists csirt_private.qa_fail_event()').catch(()=>{}); }
  if(probe) await admin.auth.admin.deleteUser(probe);
  for(const name of ['petugasA','petugasB']) await db.query('update public.profiles set is_active=true where id=$1',[fixture.accounts[name].id]).catch(()=>{});
  await db.end().catch(()=>{});
  mkdirSync('docs/evidence/fase-02',{recursive:true});
  writeFileSync('docs/evidence/fase-02/database-tests.json',JSON.stringify({date:new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Jakarta'}).format(new Date()),executedAt:new Date().toISOString(),environment:'development Supabase; ordinary user tokens except fixture setup and scoped fault injection',results},null,2));
}
