// Pending uploads have a one-hour retry lease; cleanup rows are never reusable.
import {createClient} from '@supabase/supabase-js';
import {databaseClient,safeDatabaseError} from './database.mjs';
const db=databaseClient();
try {
  await db.connect();
  const apply=process.argv.includes('--apply');
  const inventory=await db.query("select state,count(*)::int from public.ticket_attachments group by state");
  const legacy=await db.query("select count(*)::int as count from storage.objects o where o.bucket_id='evidence' and not exists(select 1 from public.ticket_attachments a where a.storage_path=o.name)");
  console.log(JSON.stringify({inventory:inventory.rows,untrackedObjects:legacy.rows[0].count,apply}));
  if(apply) {
    const admin=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false}});
    await db.query("update public.ticket_attachments set state='cleanup' where state='pending' and created_at<now()-interval '1 hour'");
    const stale=await db.query("select id,storage_path from public.ticket_attachments where state='cleanup'");
    for(const a of stale.rows) {
      const {error}=await admin.storage.from('evidence').remove([a.storage_path]);
      if(error)throw Object.assign(new Error('Cleanup failed'),{code:'STORAGE_CLEANUP_FAILED'});
      await db.query("delete from public.ticket_attachments where id=$1 and state='cleanup'",[a.id]);
    }
    console.log(JSON.stringify({ok:true,cleaned:stale.rowCount,untrackedObjectsUnchanged:true}));
  }
}catch(error){safeDatabaseError(error);}finally{await db.end();}
