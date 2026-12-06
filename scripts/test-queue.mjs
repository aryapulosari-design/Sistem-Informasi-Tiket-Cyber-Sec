import assert from 'node:assert/strict';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import {createClient} from '@supabase/supabase-js';
import {databaseClient,safeDatabaseError} from './database.mjs';
const db=databaseClient(),f=JSON.parse(readFileSync('.test-secrets/fixtures.json','utf8'));
assert.equal(f.project,new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname);
const client=()=>createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
const c=client(),operator=client(),checks=[];let deactivated=false;
const ok=r=>{assert.equal(r.error,null,'Provider code '+r.error?.code);return r.data;};
try{
 await db.connect();ok(await c.auth.signInWithPassword(f.accounts.petugasA));
 const rows=(await db.query('select * from public.tickets')).rows;
 const active=ok(await c.rpc('search_incidents',{p_filter:{}}));assert.equal(active.total,rows.filter(t=>t.status!=='Selesai').length);assert.ok(active.tickets.every(t=>t.status!=='Selesai'));checks.push('active default excludes completed');
 const all=ok(await c.rpc('search_incidents',{p_filter:{status:''}}));assert.equal(all.total,rows.length);assert.equal(all.page_size,20);assert.equal(all.tickets.length,Math.min(20,rows.length));
 const expected=await db.query('select id from public.tickets order by queue_priority,created_at,id limit 20');assert.deepEqual(all.tickets.map(t=>t.id),expected.rows.map(r=>r.id));
 const second=ok(await c.rpc('search_incidents',{p_filter:{status:'',page:2}}));assert.equal(second.tickets.length,Math.min(20,Math.max(0,all.total-20)));assert.ok(!second.tickets.some(t=>all.tickets.some(a=>a.id===t.id)));
 assert.equal(ok(await c.rpc('search_incidents',{p_filter:{status:'',page_size:100}})).tickets.length,Math.min(100,rows.length));checks.push('twenty default hundred cap stable pagination');
 for(const input of [{status:'Diterima'},{status:'active'},{urgency:'Tinggi'},{assignee:f.accounts.petugasA.id},{assignee:'me'},{assignee:'unassigned'},{category:'Lainnya'},{search:'phishing'},{from:'2026-10-17T00:00:00+07:00',to:'2026-10-19T00:00:00+07:00'}]){
  const filter={status:'',...input},r=ok(await c.rpc('search_incidents',{p_filter:filter}));
  const matching=rows.filter(t=>(!filter.status||(filter.status==='active'?t.status!=='Selesai':t.status===filter.status))&&(!filter.urgency||t.urgency===filter.urgency)&&(!filter.category||t.category===filter.category)&&(!filter.assignee||(filter.assignee==='unassigned'?!t.assigned_to:filter.assignee==='me'?t.assigned_to===f.accounts.petugasA.id:t.assigned_to===filter.assignee))&&(!filter.search||(t.title+' '+t.ticket_number).toLowerCase().includes(filter.search))&&(!filter.from||Date.parse(t.created_at)>=Date.parse(filter.from))&&(!filter.to||Date.parse(t.created_at)<Date.parse(filter.to)));
  assert.equal(r.total,matching.length);assert.equal(r.stats.total,r.total);
  assert.equal(r.stats.received,matching.filter(t=>t.status==='Diterima').length);
  assert.equal(r.stats.unassigned,matching.filter(t=>t.status!=='Selesai'&&!t.assigned_to).length);
  assert.equal(r.stats.mine_active,matching.filter(t=>t.status!=='Selesai'&&t.assigned_to===f.accounts.petugasA.id).length);
  for(const field of ['urgency','category']){const counted={};for(const t of matching)counted[t[field]]=(counted[t[field]]||0)+1;assert.deepEqual(r.stats['by_'+field],counted);}
 }
 checks.push('status urgency category assignee dates exact aggregates');
 assert.equal(ok(await c.rpc('search_incidents',{p_filter:{search:"x%,status.eq.Selesai"}})).total,0);checks.push('literal filter injection');
 for(const filter of [{page:-1},{page_size:101},{page_size:0},{page_size:1.5},{category:'injected'},{assignee:'invalid'},{own:'false'},{from:'invalid'}])assert.ok((await c.rpc('search_incidents',{p_filter:filter})).error);
 checks.push('database filter validation');
 for(const person of all.assignees)assert.deepEqual(Object.keys(person).sort(),['eligible','full_name','id','is_active']);
 ok(await c.auth.signInWithPassword(f.accounts.pelaporB));const own=ok(await c.rpc('search_incidents',{p_filter:{status:''}}));assert.ok(own.tickets.every(t=>t.reporter_id===f.accounts.pelaporB.id));assert.equal(own.total,rows.filter(t=>t.reporter_id===f.accounts.pelaporB.id).length);
 const permitted=new Set(rows.filter(t=>t.reporter_id===f.accounts.pelaporB.id&&t.assigned_to).map(t=>t.assigned_to));assert.ok(own.assignees.every(p=>permitted.has(p.id)));checks.push('RLS reporter and assignee metadata isolation');
 ok(await operator.auth.signInWithPassword(f.accounts.admin));assert.ok(f.accounts.petugasB.email.endsWith('@example.invalid'));
 const t=ok(await operator.rpc('create_incident',{p_input:{title:'Pengalihan akun nonaktif sintetis',category:'Lainnya',description:'Data sintetis untuk memeriksa antrean pengalihan admin.',incident_time:null,incident_time_unknown:true,request_key:randomUUID()}}));
 ok(await operator.rpc('handle_incident',{p_id:t.id,p_version:t.version,p_operation:'assign',p_input:{assignee:f.accounts.petugasB.id,note:'Penugasan sintetis sebelum verifikasi akun nonaktif.'}}));
 ok(await operator.rpc('manage_account',{p_id:f.accounts.petugasB.id,p_role:'tim_it',p_active:false,p_reason:'Menonaktifkan fixture untuk verifikasi antrean pengalihan.'}));deactivated=true;
 ok(await c.auth.signInWithPassword(f.accounts.petugasA));const reassign=ok(await c.rpc('search_incidents',{p_filter:{assignee:'inactive',search:t.ticket_number}}));assert.ok(reassign.tickets.some(row=>row.id===t.id));assert.equal(reassign.stats.needs_reassignment,reassign.total);checks.push('inactive assignment automatically enters reassignment filter');
 console.log(JSON.stringify({ok:true,checks}));
}catch(e){safeDatabaseError(e);}
finally{
 if(deactivated){const restored=await operator.rpc('manage_account',{p_id:f.accounts.petugasB.id,p_role:'tim_it',p_active:true,p_reason:'Memulihkan fixture setelah uji antrean pengalihan.'});if(restored.error)safeDatabaseError(restored.error);}
 await db.end();
 const phase=process.env.EVIDENCE_PHASE||'13';assert.match(phase,/^\d{2}[a-z]?$/);const dir='docs/evidence/fase-'+phase;mkdirSync(dir,{recursive:true});writeFileSync(dir+'/queue-integration.json',JSON.stringify({executedAt:new Date().toISOString(),checks,ok:!process.exitCode},null,2));
}
