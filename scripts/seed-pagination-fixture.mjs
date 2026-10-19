// Backdated synthetic rows prepare pagination without treating fixture setup as live user traffic.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import {databaseClient,safeDatabaseError} from './database.mjs';
const db=databaseClient();
try {
 const f=JSON.parse(readFileSync('.test-secrets/fixtures.json','utf8')),a=f.accounts.pelaporA;
 assert.equal(f.project,new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname);assert.ok(a.email.endsWith('@example.invalid'));
 await db.connect();const profile=(await db.query('select email from public.profiles where id=$1',[a.id])).rows[0];assert.equal(profile?.email,a.email);
 await db.query('begin');
 for(let n=0;n<20;n++) {
  const t=(await db.query("insert into public.tickets(reporter_id,title,category,description,incident_time,incident_time_unknown,created_at) values($1,$2,'Lainnya','Fixture sintetis untuk pagination; waktu dibuat sengaja dua jam sebelumnya.',null,true,now()-interval '2 hours') returning id,created_at",[a.id,'Pagination sintetis '+randomUUID().slice(0,8)])).rows[0];
  await db.query("insert into public.ticket_logs(ticket_id,changed_by,action_type,action_note,visibility,new_status,new_urgency,created_at,details) values($1,$2,'Tiket dibuat','Seed pagination sintetis, bukan laporan pengguna nyata.','public','Diterima','Belum Ditentukan',$3,'{\"source\":\"pagination fixture\"}')",[t.id,a.id,t.created_at]);
 }
 await db.query('commit');console.log(JSON.stringify({ok:true,seeded:20,ageHours:2,humanAccountsUnchanged:true}));
}catch(e){await db.query('rollback').catch(()=>{});safeDatabaseError(e);}finally{await db.end();}
