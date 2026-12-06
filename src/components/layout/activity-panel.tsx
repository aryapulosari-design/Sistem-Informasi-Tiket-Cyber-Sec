import Link from 'next/link';
import {Bell,ArrowUpRight,Clock3,LifeBuoy} from 'lucide-react';
import {getServerSupabase} from '@/lib/supabase/server';
import {formatDate} from '@/lib/utils';
import type {CampusSettings,UserRole} from '@/types';

export async function ActivityPanel({userId,role,campus}:{userId:string;role:UserRole;campus:CampusSettings}) {
  const {data,error}=await (await getServerSupabase()).from('notifications').select('id,title,created_at,ticket_id,is_read').eq('user_id',userId).order('created_at',{ascending:false}).limit(5);
  return <aside aria-label="Pembaruan dan bantuan" className="min-w-0 border-t p-5 sm:p-7 2xl:sticky 2xl:top-20 2xl:max-h-[calc(100vh-5rem)] 2xl:w-72 2xl:shrink-0 2xl:self-start 2xl:overflow-y-auto 2xl:border-l 2xl:border-t-0">
    <details open><summary className="disclosure -mx-1.5 border bg-muted">Notifikasi & aktivitas</summary><div className="pt-5">
      {error?<p className="text-xs leading-relaxed text-muted-foreground">Notifikasi belum dapat dimuat. <Link href="/notifikasi" className="underline">Coba buka notifikasi</Link>.</p>:!data?.length?<div className="rounded-2xl bg-muted p-4"><Bell size={20} strokeWidth={1.5}/><p className="mt-3 text-xs leading-relaxed text-muted-foreground">Belum ada notifikasi. Pembaruan tiket Anda akan muncul di sini.</p></div>:<ul className="space-y-5">{data.map((n,i)=><li key={n.id} className="flex gap-3"><span aria-hidden className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${i%2?'bg-[#e5f1ff]':'bg-[#edecfe]'}`}><Bell size={15} strokeWidth={1.5}/></span><div className="min-w-0"><Link href={n.ticket_id?`/${role==='pelapor'?'lapor':'it'}/tiket/${n.ticket_id}`:'/notifikasi'} className={`block break-words text-xs leading-relaxed hover:underline ${!n.is_read?'font-semibold':''}`}>{n.title}</Link><time className="mt-1 block text-[11px] text-muted-foreground">{formatDate(n.created_at,campus.timezone)}</time></div></li>)}</ul>}
      <Link href="/notifikasi" className="text-link mt-3 inline-flex min-h-10 items-center gap-2 text-xs">Semua notifikasi <ArrowUpRight aria-hidden size={14}/></Link>
      <div className="mt-10"><h2 className="text-sm font-semibold">Pusat bantuan</h2><div className="mt-5 flex gap-3"><LifeBuoy size={18} className="shrink-0"/><div className="min-w-0"><p className="text-xs font-medium">Kontak kampus</p><p className="mt-1 break-words text-xs leading-relaxed text-muted-foreground">{campus.support_contact||'Kontak bantuan belum ditetapkan.'}</p></div></div><div className="mt-5 flex gap-3"><Clock3 size={18} className="shrink-0"/><div><p className="text-xs font-medium">Jam layanan</p><p className="mt-1 text-xs leading-relaxed text-muted-foreground">{campus.service_hours||'Jam layanan belum ditetapkan.'}</p><p className="mt-1 text-[11px] text-muted-foreground">{campus.timezone}</p></div></div></div>
      <div className="mt-7 rounded-2xl border border-[#dcd5f4] bg-[#edecfe] p-4"><p className="text-xs font-semibold text-[#50437b]">Tetap waspada, tetap aman.</p><p className="mt-2 text-xs leading-relaxed text-[#555264]">Laporkan aktivitas mencurigakan dan pantau perkembangannya melalui tiket.</p></div>
    </div></details>
  </aside>;
}
