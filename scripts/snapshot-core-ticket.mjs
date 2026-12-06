import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {databaseClient,safeDatabaseError} from './database.mjs';
const db=databaseClient();
try {
 const t=JSON.parse(readFileSync('.test-secrets/core-ticket.json','utf8'));
 const f=JSON.parse(readFileSync('.test-secrets/fixtures.json','utf8'));
 assert.equal(f.project,new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname);
 await db.connect();
 const ticket=(await db.query('select to_jsonb(t) as data from public.tickets t where id=$1 and reporter_id=$2',[t.id,f.accounts.pelaporA.id])).rows[0]?.data;assert.ok(ticket);
 const data={ticket},counts={};
 for(const table of ['ticket_logs','ticket_messages','ticket_attachments','notifications']) {
  const rows=(await db.query(`select to_jsonb(t) as data from public.${table} t where ticket_id=$1 order by id`,[t.id])).rows.map(r=>r.data);
  data[table]=rows;counts[table]=rows.length;
 }
 const audit=(await db.query('select to_jsonb(e) as data from public.audit_events e where target_id=$1 order by id',[t.id])).rows.map(r=>r.data);
 data.audit_events=audit;counts.audit_events=audit.length;
 const snapshot={ticketId:t.id,number:t.number,status:ticket.status,version:ticket.version,counts,sha256:createHash('sha256').update(JSON.stringify(data)).digest('hex')};
 const compare=process.argv.includes('--compare');
 if(compare)assert.deepEqual(snapshot,JSON.parse(readFileSync('.test-secrets/restart-snapshot.json','utf8')));
 else writeFileSync('.test-secrets/restart-snapshot.json',JSON.stringify(snapshot));
 const phase=process.env.EVIDENCE_PHASE||'10';assert.match(phase,/^\d{2}[a-z]?$/);const directory='docs/evidence/fase-'+phase;
 mkdirSync(directory,{recursive:true});
 writeFileSync(directory+'/restart-db-'+(compare?'after':'before')+'.json',JSON.stringify({executedAt:new Date().toISOString(),...snapshot,...(compare?{identical:true}:{})},null,2));
 console.log(JSON.stringify({ok:true,compare,...snapshot}));
}catch(error){safeDatabaseError(error);}finally{await db.end();}
