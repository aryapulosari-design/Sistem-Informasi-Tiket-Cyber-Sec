import Link from 'next/link';
import {requirePageActor} from '@/lib/authorization';
import {searchTickets,pageNumber} from '@/lib/db/incidents';
import {queueFilter} from '@/lib/queue-filter';
import {Badge} from '@/components/ui/badge';
import {OverviewCharts,StatCards} from '@/components/overview';
import {ArrowUpRight,Plus,Ticket} from 'lucide-react';

export default async function Reports({searchParams}:{searchParams:Promise<{page?:string}>}) {
  await requirePageActor();const page=pageNumber((await searchParams).page);
  const {tickets,total,stats}=await searchTickets(queueFilter.parse({page,sort:'newest'}),true);
  return <div className="mx-auto max-w-6xl space-y-7">
    <div className="page-heading"><div><p className="page-eyebrow">Overview / Pelapor</p><h1>Laporan Saya</h1><p className="page-description">Lihat perkembangan laporan dan komunikasikan insiden dengan tim kampus.</p></div><Link className="primary-link" href="/lapor/buat"><Plus size={16}/>Buat Laporan</Link></div>
    <StatCards items={[{label:'Total laporan',value:total,hint:'Seluruh laporan Anda'},{label:'Diterima',value:total-stats.processing-stats.resolved,hint:'Laporan telah tercatat'},{label:'Diproses',value:stats.processing,hint:'Sedang ditangani tim'},{label:'Selesai',value:stats.resolved,hint:'Hasil penanganan tersedia'}]}/>
    <OverviewCharts stats={stats} own/>
    <div className="flex items-center justify-between gap-3"><h2 className="text-sm font-semibold">Daftar laporan</h2><p className="text-xs text-muted-foreground">Total laporan: <strong>{total}</strong></p></div>
    {tickets.length===0?<div className="surface py-10 text-center"><Ticket aria-hidden className="mx-auto mb-4 text-muted-foreground" size={28} strokeWidth={1.4}/><p className="text-sm">Tidak ada laporan pada halaman ini.</p><Link href="/lapor/buat" className="mt-3 inline-block text-xs underline">Buat laporan insiden</Link></div>:<div className="space-y-3">{tickets.map(t=><Link className="group block rounded-3xl border border-transparent bg-muted p-5 transition-colors hover:border-[#d9d4ef] focus-visible:outline-foreground" key={t.id} href={`/lapor/tiket/${t.id}`}><span className="flex items-center justify-between gap-3"><span className="font-mono text-xs text-muted-foreground">{t.ticket_number}</span><ArrowUpRight size={17} className="text-muted-foreground group-hover:text-foreground"/></span><h2 className="my-2 font-semibold break-words">{t.title}</h2><Badge value={t.status}>{t.status}</Badge> <Badge variant="urgency" value={t.urgency}>{t.urgency}</Badge></Link>)}</div>}
    <nav aria-label="Halaman laporan" className="flex flex-wrap gap-4">{page>1&&<Link className="underline" href={`?page=${page-1}`}>Sebelumnya</Link>}<span>Halaman {page} / {Math.max(1,Math.ceil(total/10))}</span>{page*10<total&&<Link className="underline" href={`?page=${page+1}`}>Berikutnya</Link>}</nav>
  </div>;
}
