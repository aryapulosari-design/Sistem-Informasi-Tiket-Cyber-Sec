// Trusted CLI: count-only dry-run, never delete historical data or objects.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {databaseClient,safeDatabaseError} from './database.mjs';
const days=Number(process.argv[2]);assert.ok(Number.isInteger(days)&&days>=1&&days<=36500,'Supply an age in days (1–36500); this is a review threshold, not an approved retention policy.');
const db=databaseClient();
try{
 await db.connect();await db.query('begin');
 const inventory=(await db.query("select $1::int review_age_days,(select count(*) from public.tickets)::int tickets,(select count(*) from public.tickets where status<>'Selesai')::int active_excluded,(select count(*) from public.tickets where status='Selesai' and created_at<now()-make_interval(days=>$1::int))::int completed_for_review,(select count(*) from public.ticket_attachments)::int attachment_metadata,(select count(*) from public.ticket_attachments where state='pending')::int pending,(select count(*) from storage.objects where bucket_id='evidence')::int storage_objects,(select count(*) from public.ticket_messages)::int messages,(select count(*) from public.audit_events)::int audit_events",[days])).rows[0];
 const correlationId=randomUUID();await db.query("select set_config('request.headers',$1,true)",[JSON.stringify({'x-correlation-id':correlationId})]);
 await db.query("insert into public.audit_events(actor_id,action,target_id,details) values(null,'Inventaris retensi dry-run','retention',$1)",[{...inventory,mode:'count-only',deletionEnabled:false,policyApproved:false,operator:'trusted-cli'}]);await db.query('commit');
 console.log(JSON.stringify({ok:true,mode:'dry-run',deletionEnabled:false,policyApproved:false,correlationId,inventory,reviewDependencies:'Messages, duplicate links, evidence objects and backups require review before any future approved destruction'}));
}catch(e){await db.query('rollback').catch(()=>{});safeDatabaseError(e);}finally{await db.end().catch(()=>{});}
