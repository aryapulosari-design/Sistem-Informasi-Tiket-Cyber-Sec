import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createClient} from '@supabase/supabase-js';
import {databaseClient,safeDatabaseError} from './database.mjs';

const db=databaseClient(),checks=[];
const ok=r=>{assert.equal(r.error,null,`Unexpected provider code ${r.error?.code}`);return r.data;};
try {
 const f=JSON.parse(readFileSync('.test-secrets/fixtures.json','utf8')),extra=JSON.parse(readFileSync('.test-secrets/reporter-dashboard.json','utf8'));
 assert.equal(f.project,new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname);assert.equal(extra.project,f.project);
 await db.connect();
 const rows=(await db.query('select id,reporter_id,assigned_to,title,ticket_number,status,urgency,category,created_at from public.tickets')).rows;
 const profiles=(await db.query('select id,role,is_active from public.profiles')).rows;
 const c=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
 for(const [name,a] of [['many',f.accounts.pelaporA],['other',f.accounts.pelaporB],['empty',extra.accounts.empty],['one',extra.accounts.one]]){
  assert(a.email.endsWith('@example.invalid'));ok(await c.auth.signInWithPassword(a));
  const owned=rows.filter(t=>t.reporter_id===a.id);
  if(name==='many')assert(owned.length>20);if(name==='empty')assert.equal(owned.length,0);if(name==='one')assert.equal(owned.length,1);
  for(const own of [false,true]){
   const r=ok(await c.rpc('search_incidents',{p_filter:{status:'',own}}));assert.equal(r.total,owned.length);assert.equal(r.stats.total,owned.length);
   for(const [key,status] of [['received','Diterima'],['processing','Diproses'],['resolved','Selesai']])assert.equal(r.stats[key],owned.filter(t=>t.status===status).length);
   assert(r.tickets.every(t=>t.reporter_id===a.id));assert(!Object.hasOwn(r.stats,'needs_reassignment'));
   const permitted=new Set(owned.map(t=>t.assigned_to).filter(Boolean));
   for(const person of [...r.assignees,...ok(await c.rpc('incident_assignees'))]){assert(permitted.has(person.id));assert.deepEqual(Object.keys(person).sort(),['full_name','id']);}
   for(const assignee of ['inactive','me'])assert.equal((await c.rpc('search_incidents',{p_filter:{own,assignee}})).error?.code,'42501');
  }
  const secretRows=ok(await c.from('profiles').select('id').neq('id',a.id));assert.equal(secretRows.length,0);
  assert.equal(ok(await c.from('audit_events').select('id')).length,0);
  const notifications=ok(await c.from('notifications').select('user_id,ticket_id'));assert(notifications.every(n=>n.user_id===a.id&&(!n.ticket_id||owned.some(t=>t.id===n.ticket_id))));
  checks.push(name+': owner totals, status metrics, own=false isolation, minimal assignees, operational filters denied, profiles/audit/notifications');
 }
 ok(await c.auth.signInWithPassword(f.accounts.pelaporA));
 const owned=rows.filter(t=>t.reporter_id===f.accounts.pelaporA.id);
 for(const size of [20,50,100]){
  const first=ok(await c.rpc('search_incidents',{p_filter:{own:true,status:'',page_size:size,sort:'newest'}}));assert.equal(first.tickets.length,Math.min(size,owned.length));assert.equal(first.total,owned.length);
  const next=ok(await c.rpc('search_incidents',{p_filter:{own:true,status:'',page_size:size,page:2,sort:'newest'}}));assert.equal(next.tickets.length,Math.min(size,Math.max(0,owned.length-size)));assert(!next.tickets.some(t=>first.tickets.some(x=>x.id===t.id)));
 }
 for(const filter of [{status:'Diterima'},{status:'Diproses'},{status:'Selesai'},{status:'active'},{category:'Lainnya'},{urgency:'Belum Ditentukan'},{assignee:'unassigned'},{assignee:f.accounts.petugasB.id},{search:'Pagination sintetis'},{from:'2026-10-01T00:00:00+07:00',to:'2026-11-01T00:00:00+07:00'}]){
  const expected=owned.filter(t=>(!filter.status||(filter.status==='active'?t.status!=='Selesai':t.status===filter.status))&&(!filter.category||t.category===filter.category)&&(!filter.urgency||t.urgency===filter.urgency)&&(!filter.assignee||(filter.assignee==='unassigned'?!t.assigned_to:t.assigned_to===filter.assignee))&&(!filter.search||(t.title+' '+t.ticket_number).toLowerCase().includes(filter.search.toLowerCase()))&&(!filter.from||Date.parse(t.created_at)>=Date.parse(filter.from))&&(!filter.to||Date.parse(t.created_at)<Date.parse(filter.to)));
  const r=ok(await c.rpc('search_incidents',{p_filter:{own:true,status:'',...filter}}));assert.equal(r.total,expected.length);assert.equal(r.stats.total,r.total);
 }
 assert.equal((await c.rpc('search_incidents',{p_filter:{page_size:101}})).error?.code,'22023');
 checks.push('20/50/100 pagination, disjoint pages, all required filters and full-result aggregates');
 ok(await c.auth.signInWithPassword(extra.accounts.one));
 const id=extra.ticket.id;
 assert.equal(ok(await c.from('ticket_messages').select('id').eq('ticket_id',id).eq('visibility','internal')).length,0);
 assert.equal(ok(await c.from('ticket_logs').select('id').eq('ticket_id',id).eq('visibility','internal')).length,0);
 assert(ok(await c.from('ticket_messages').select('body').eq('ticket_id',id)).some(m=>m.body==='Pesan publik sintetis 14A'));
 assert(Object.values(ok(await c.rpc('incident_people',{p_id:id}))).includes('QA 14A inactiveStaff'));
 const other=rows.find(t=>t.reporter_id===f.accounts.pelaporA.id);assert(other);
 assert.equal(ok(await c.from('tickets').select('id').eq('id',other.id)).length,0);
 assert.equal(ok(await c.rpc('search_incidents',{p_filter:{own:false,search:other.ticket_number}})).total,0);
 assert.equal((await c.rpc('incident_people',{p_id:other.id})).error?.code,'42501');
 checks.push('public message/people retained; internal messages/events and cross-owner tickets/people denied');
 for(const account of [f.accounts.petugasA,f.accounts.admin]){
  ok(await c.auth.signInWithPassword(account));
  const r=ok(await c.rpc('search_incidents',{p_filter:{assignee:'inactive',status:''}}));
  const expected=rows.filter(t=>t.assigned_to&&!profiles.some(p=>p.id===t.assigned_to&&p.is_active&&p.role==='tim_it'));
  assert.equal(r.total,expected.length);assert(r.tickets.some(t=>t.id===id));assert.equal(r.stats.needs_reassignment,expected.filter(t=>t.status!=='Selesai').length);
  for(const person of r.assignees)assert.deepEqual(Object.keys(person).sort(),['eligible','full_name','id','is_active']);
  const personal=ok(await c.rpc('search_incidents',{p_filter:{own:true,status:''}}));assert(personal.tickets.every(t=>t.reporter_id===account.id));assert.equal(typeof personal.stats.needs_reassignment,'number');
 }
 checks.push('TI/admin reassignment uses actual eligibility; personal-view parameter does not remove authorized operational access');
 console.log(JSON.stringify({ok:true,checks}));
}catch(e){console.error(JSON.stringify({failedAfter:checks.length,code:e.code||e.name}));safeDatabaseError(e);}finally{
 await db.end().catch(()=>{});mkdirSync('docs/evidence/fase-14a',{recursive:true});writeFileSync('docs/evidence/fase-14a/reporter-integration.json',JSON.stringify({executedAt:new Date().toISOString(),ok:!process.exitCode,ordinaryUserTokens:true,readOnly:true,checks},null,2));
}
