import Link from 'next/link';
import {requirePageActor} from '@/lib/authorization';
import {getServerSupabase} from '@/lib/supabase/server';
import {databaseFailure,pageNumber,campusSettings} from '@/lib/db/incidents';
import {ActionForm} from '@/components/ui/action-form';
import {markNotificationsAction} from '@/app/actions/notifications';
import {formatDate} from '@/lib/utils';
export default async function Notifications({searchParams}:{searchParams:Promise<{page?:string}>}) {
 const actor=await requirePageActor(),page=pageNumber((await searchParams).page);
 const campus=await campusSettings();
 const {data,error,count}=await (await getServerSupabase()).from('notifications').select('id,title,message,ticket_id,is_read,created_at',{count:'exact'}).eq('user_id',actor.id).order('created_at',{ascending:false}).order('id').range((page-1)*20,page*20-1);databaseFailure(error);
 return <div className="mx-auto max-w-3xl space-y-5"><div><p className="page-eyebrow">Ruang kerja / Pembaruan</p><h1>Notifikasi</h1><p className="page-description">Ikuti pembaruan laporan dan aktivitas yang berkaitan dengan Anda.</p></div><ActionForm action={markNotificationsAction} submitLabel="Tandai semua dibaca"><input type="hidden" name="all" value="true"/></ActionForm>
 {!data?.length&&<p className="rounded-3xl border border-transparent bg-muted p-5">Tidak ada notifikasi pada halaman ini.</p>}
 {data?.map(n=><article key={n.id} className={`rounded-3xl border border-transparent p-5 space-y-3 ${n.is_read?'bg-muted':'bg-[#edecfe]'}`}><h2 className="font-semibold">{n.title} <span className="ml-2 rounded-full bg-white/70 px-2 py-1 text-[10px] font-normal">{n.is_read?'Dibaca':'Belum dibaca'}</span></h2><p className="text-sm leading-relaxed">{n.message}</p><time className="block text-xs text-muted-foreground">{formatDate(n.created_at,campus.timezone)}</time>{n.ticket_id&&<Link className="block text-sm text-foreground underline" href={`/${actor.role==='pelapor'?'lapor':'it'}/tiket/${n.ticket_id}`}>Buka tiket</Link>}{!n.is_read&&<ActionForm action={markNotificationsAction} submitLabel="Tandai dibaca"><input type="hidden" name="id" value={n.id}/></ActionForm>}</article>)}
 <nav aria-label="Halaman notifikasi" className="flex gap-4">{page>1&&<Link className="underline" href={`?page=${page-1}`}>Sebelumnya</Link>}<span>Halaman {page} / {Math.max(1,Math.ceil((count||0)/20))}</span>{page*20<(count||0)&&<Link className="underline" href={`?page=${page+1}`}>Berikutnya</Link>}</nav></div>;
}
