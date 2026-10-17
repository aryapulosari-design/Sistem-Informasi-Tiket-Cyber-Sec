import {requirePageActor} from '@/lib/authorization';
import {getServerSupabase} from '@/lib/supabase/server';
import {databaseFailure,pageNumber,campusSettings} from '@/lib/db/incidents';
import {formatDate} from '@/lib/utils';
import Link from 'next/link';
export default async function Audit({searchParams}:{searchParams:Promise<{page?:string}>}) {
 await requirePageActor('admin');const campus=await campusSettings();const page=pageNumber((await searchParams).page);const client=await getServerSupabase();
 const [accounts,tickets]=await Promise.all([client.from('audit_events').select('id,actor_id,action,target_id,details,created_at',{count:'exact'}).order('created_at',{ascending:false}).order('id').range((page-1)*20,page*20-1),client.from('ticket_logs').select('id,ticket_id,changed_by,action_type,action_note,visibility,created_at').order('created_at',{ascending:false}).limit(20)]);
 databaseFailure(accounts.error);databaseFailure(tickets.error);
 return <div className="space-y-6"><h1 className="text-2xl font-bold">Jejak Audit</h1><section className="space-y-3"><h2 className="font-semibold">Akun dan konfigurasi</h2>{accounts.data?.map(e=><article className="rounded border bg-white p-4 break-words" key={e.id}><h3>{e.action}</h3><p className="text-sm">{formatDate(e.created_at,campus.timezone)} · Aktor {e.actor_id?.slice(0,8)} · Target {e.target_id}</p><pre className="whitespace-pre-wrap break-all text-xs">{JSON.stringify(e.details)}</pre></article>)}{!accounts.data?.length&&<p>Belum ada audit pada halaman ini.</p>}<nav className="flex gap-4">{page>1&&<Link className="underline" href={`?page=${page-1}`}>Sebelumnya</Link>}{page*20<(accounts.count||0)&&<Link className="underline" href={`?page=${page+1}`}>Berikutnya</Link>}</nav></section>
 <section className="space-y-3"><h2 className="font-semibold">20 event tiket terbaru</h2>{tickets.data?.map(e=><article className="rounded border bg-white p-4" key={e.id}><Link className="underline" href={'/it/tiket/'+e.ticket_id}>{e.action_type} {e.visibility==='internal'?'(Internal)':''}</Link><p>{formatDate(e.created_at,campus.timezone)} · Aktor {e.changed_by.slice(0,8)}</p><p className="whitespace-pre-wrap break-words">{e.action_note}</p></article>)}</section></div>;
}
