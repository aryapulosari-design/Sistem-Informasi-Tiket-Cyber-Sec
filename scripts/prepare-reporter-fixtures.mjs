// Explicit development setup only; retain existing users and every historical ticket.
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {existsSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createClient} from '@supabase/supabase-js';
import {databaseClient,safeDatabaseError} from './database.mjs';

const db=databaseClient(),file='.test-secrets/reporter-dashboard.json';
try {
 assert(process.argv.includes('--development'),'Use --development only on the verified fixture project');
 const f=JSON.parse(readFileSync('.test-secrets/fixtures.json','utf8'));
 assert.equal(f.project,new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname);
 await db.connect();
 for(const name of ['pelaporA','petugasA','admin']){
  const a=f.accounts[name];assert(a.email.endsWith('@example.invalid'));
  assert.equal((await db.query('select email from public.profiles where id=$1',[a.id])).rows[0]?.email,a.email);
 }
 const multi=(await db.query('select count(*)::int n from public.tickets where reporter_id=$1',[f.accounts.pelaporA.id])).rows[0].n;
 assert(multi>20,'Prepare pagination first: run the create E2E stage on an empty fixture project');
 const stored=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{project:f.project,accounts:{}};
 assert.equal(stored.project,f.project);
 const admin=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
 for(const name of ['empty','one','inactiveStaff']){
  if(!stored.accounts[name]){
   const email=`qa-14a-${name.toLowerCase()}-${randomBytes(5).toString('hex')}@example.invalid`,password=randomBytes(24).toString('base64url');
   const result=await admin.auth.admin.createUser({email,password,email_confirm:true,user_metadata:{full_name:`QA 14A ${name}`},app_metadata:{csirt_provisioned:true}});
   assert.equal(result.error,null,'Synthetic account creation failed');assert(result.data.user);
   stored.accounts[name]={id:result.data.user.id,email,password};writeFileSync(file,JSON.stringify(stored,null,2));
  }
  const a=stored.accounts[name];assert(a.email.startsWith('qa-14a-')&&a.email.endsWith('@example.invalid'));
  const profile=(await db.query('select email,role,is_active from public.profiles where id=$1',[a.id])).rows[0];assert.equal(profile?.email,a.email);
  if(name==='inactiveStaff')await db.query("update public.profiles set role='tim_it',is_active=false where id=$1",[a.id]);
  else {assert.equal(profile.role,'pelapor');assert.equal(profile.is_active,true);}
 }
 await db.query('begin');
 const a=stored.accounts.one;
 const existing=(await db.query('select id,ticket_number from public.tickets where reporter_id=$1',[a.id])).rows;
 assert(existing.length<=1,'Do not reset a used synthetic account');
 if(!existing.length){
  const t=(await db.query("insert into public.tickets(reporter_id,assigned_to,title,category,description,incident_time,incident_time_unknown,created_at) values($1,$2,'Laporan tunggal sintetis Fase 14A','Lainnya','Fixture dashboard pribadi; bukan insiden kampus nyata.',null,true,now()-interval '2 hours') returning id,ticket_number",[a.id,stored.accounts.inactiveStaff.id])).rows[0];
  await db.query("insert into public.ticket_logs(ticket_id,changed_by,action_type,action_note,visibility,new_status,new_urgency,details) values($1,$2,'Tiket dibuat','Laporan sintetis untuk uji dashboard.','public','Diterima','Belum Ditentukan','{\"source\":\"phase14a fixture\"}'),($1,$3,'Catatan internal','INTERNAL_EVENT_14A','internal',null,null,'{\"source\":\"phase14a fixture\"}')",[t.id,a.id,f.accounts.petugasA.id]);
  await db.query("insert into public.ticket_messages(ticket_id,author_id,body,visibility) values($1,$2,'Pesan publik sintetis 14A','public'),($1,$3,'INTERNAL_MESSAGE_14A','internal')",[t.id,a.id,f.accounts.petugasA.id]);
  stored.ticket=t;
 }else {
  assert.equal(existing[0].id,stored.ticket?.id,'Unexpected ticket; preserve and investigate');
 }
 const emptyCount=(await db.query('select count(*)::int n from public.tickets where reporter_id=$1',[stored.accounts.empty.id])).rows[0].n;
 assert.equal(emptyCount,0,'Do not delete tickets to restore an empty fixture');
 await db.query('commit');writeFileSync(file,JSON.stringify(stored,null,2));
 const result={executedAt:new Date().toISOString(),ok:true,setup:'explicit --development; fixture project and synthetic profile ownership verified',accountsRetained:3,reporterCases:{empty:0,one:1,multi},inactiveStaff:true,publicAndInternalFixtures:true,existingAccountsAndTicketsPreserved:true,credentials:'private ignored file; not printed'};
 mkdirSync('docs/evidence/fase-14a',{recursive:true});writeFileSync('docs/evidence/fase-14a/fixtures.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
}catch(e){await db.query('rollback').catch(()=>{});safeDatabaseError(e);}finally{await db.end().catch(()=>{});}
