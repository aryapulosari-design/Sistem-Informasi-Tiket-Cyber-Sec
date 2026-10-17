import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createClient} from '@supabase/supabase-js';
import {databaseClient,safeDatabaseError} from './database.mjs';
const db=databaseClient(),f=JSON.parse(readFileSync('.test-secrets/fixtures.json','utf8'));
const c=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,{auth:{persistSession:false}});
const ok=r=>{assert.equal(r.error,null,'Provider code '+r.error?.code);return r.data;};
try{
 await db.connect();ok(await c.auth.signInWithPassword(f.accounts.petugasA));
 const all=ok(await c.rpc('search_incidents',{p_filter:{}}));const count=await db.query('select count(*)::int as n from public.tickets');assert.equal(all.total,count.rows[0].n);assert.equal(all.tickets.length,10);
 const expected=await db.query('select id from public.tickets order by queue_priority,created_at,id limit 10');assert.deepEqual(all.tickets.map(t=>t.id),expected.rows.map(r=>r.id));
 for(const filter of [{status:'Diterima'},{urgency:'Tinggi'},{assignee:f.accounts.petugasA.id},{assignee:'unassigned'},{category:'Lainnya'},{search:'phishing'},{from:'2026-10-17T00:00:00+07:00',to:'2026-10-19T00:00:00+07:00'}]){
  const r=ok(await c.rpc('search_incidents',{p_filter:filter}));const rows=await db.query('select * from public.tickets');
  const matching=rows.rows.filter(t=>(!filter.status||t.status===filter.status)&&(!filter.urgency||t.urgency===filter.urgency)&&(!filter.category||t.category===filter.category)&&(!filter.assignee||(filter.assignee==='unassigned'?!t.assigned_to:t.assigned_to===filter.assignee))&&(!filter.search||(t.title+' '+t.ticket_number).toLowerCase().includes(filter.search))&&(!filter.from||Date.parse(t.created_at)>=Date.parse(filter.from))&&(!filter.to||Date.parse(t.created_at)<Date.parse(filter.to)));
  assert.equal(r.total,matching.length);assert.equal(r.stats.total,r.total);
 }
 const second=ok(await c.rpc('search_incidents',{p_filter:{page:2}}));assert.equal(second.tickets.length,Math.min(10,all.total-10));assert.ok(!second.tickets.some(t=>all.tickets.some(a=>a.id===t.id)));
 assert.equal(ok(await c.rpc('search_incidents',{p_filter:{search:"x%,status.eq.Selesai"}})).total,0);
 assert.ok((await c.rpc('search_incidents',{p_filter:{page:-1}})).error);
 ok(await c.auth.signInWithPassword(f.accounts.pelaporB));const own=ok(await c.rpc('search_incidents',{p_filter:{}}));assert.ok(own.tickets.every(t=>t.reporter_id===f.accounts.pelaporB.id));
 console.log(JSON.stringify({ok:true,checks:['priority ordering','exact totals across pages','status urgency category assignee dates search','literal filter injection','invalid page','RLS reporter scope']}));
}catch(e){safeDatabaseError(e);}finally{await db.end();}
