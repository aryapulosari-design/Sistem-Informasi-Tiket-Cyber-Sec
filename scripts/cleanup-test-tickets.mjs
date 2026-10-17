// Explicit cleanup only for tickets reported by identities in the local fixture manifest.
import { readFileSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';
import { databaseClient, safeDatabaseError } from './database.mjs';
const client=databaseClient();
let connected=false;
try {
  if(!process.argv.includes('--confirm-fixture-tickets')) throw Object.assign(new Error('Explicit fixture cleanup flag required'),{code:'CONFIRM_FIXTURE_CLEANUP'});
  const fixture=JSON.parse(readFileSync('.test-secrets/fixtures.json','utf8'));
  if(fixture.project!==new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname) throw Object.assign(new Error('Project mismatch'),{code:'FIXTURE_PROJECT_MISMATCH'});
  const actors=Object.values(fixture.accounts).map(a=>a.id);
  await client.connect(); connected=true;
  const ids=(await client.query('select id from public.tickets where reporter_id=any($1::uuid[])',[actors])).rows.map(r=>r.id);
  if(!ids.length) { console.log(JSON.stringify({ok:true,ticketsRemoved:0})); }
  else {
    const external=(await client.query('select count(*)::int n from public.tickets where duplicate_of=any($1::uuid[]) and not(id=any($1::uuid[]))',[ids])).rows[0].n;
    if(external) throw Object.assign(new Error('External ticket references fixture'),{code:'EXTERNAL_REFERENCE'});
    const paths=(await client.query('select storage_path from public.ticket_attachments where ticket_id=any($1::uuid[])',[ids])).rows.map(r=>r.storage_path);
    if(paths.length) {
      const admin=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
      const {error}=await admin.storage.from('evidence').remove(paths); if(error) throw Object.assign(new Error('Storage cleanup failed'),{code:'STORAGE_CLEANUP'});
    }
    await client.query('begin');
    await client.query('delete from csirt_private.requests where result_id=any($1::uuid[]) or result_id in(select id from public.ticket_messages where ticket_id=any($1::uuid[]))',[ids]);
    for(const table of ['notifications','ticket_attachments','ticket_messages','ticket_logs']) await client.query(`delete from public.${table} where ticket_id=any($1::uuid[])`,[ids]);
    await client.query('update public.tickets set duplicate_of=null where id=any($1::uuid[])',[ids]);
    await client.query('delete from public.tickets where id=any($1::uuid[]) and reporter_id=any($2::uuid[])',[ids,actors]);
    await client.query('commit');
    console.log(JSON.stringify({ok:true,ticketsRemoved:ids.length,accountsPreserved:true}));
  }
} catch(error) {if(connected) await client.query('rollback').catch(()=>{});safeDatabaseError(error);}
finally {await client.end().catch(()=>{});}
