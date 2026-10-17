import Link from 'next/link';
import {requirePageActor} from '@/lib/authorization';
import {searchTickets,pageNumber} from '@/lib/db/incidents';
import {queueFilter} from '@/lib/queue-filter';
import {Badge} from '@/components/ui/badge';

export default async function Reports({searchParams}:{searchParams:Promise<{page?:string}>}) {
  await requirePageActor();const page=pageNumber((await searchParams).page);
  const {tickets,total,stats}=await searchTickets(queueFilter.parse({page,sort:'newest'}),true);
  return <div className="mx-auto max-w-4xl space-y-6">
    <h1 className="text-2xl font-bold">Laporan Saya</h1>
    <Link className="inline-block rounded bg-emerald-700 p-3 text-white" href="/lapor/buat">Buat Laporan</Link>
    <p>Total laporan: <strong>{total}</strong></p>
    <div className="grid grid-cols-3 gap-3">{Object.entries({Diterima:total-stats.processing-stats.resolved,Diproses:stats.processing,Selesai:stats.resolved}).map(([label,value])=><div className="rounded border bg-white p-4" key={label}><p>{label}</p><strong className="text-2xl">{value}</strong></div>)}</div>
    {tickets.length===0?<p className="rounded border bg-white p-6">Tidak ada laporan pada halaman ini.</p>:<div className="space-y-3">{tickets.map(t=><Link className="block rounded-xl border bg-white p-4 focus-visible:outline-emerald-700" key={t.id} href={`/lapor/tiket/${t.id}`}><span className="font-mono text-sm">{t.ticket_number}</span><h2 className="my-2 font-semibold break-words">{t.title}</h2><Badge value={t.status}>{t.status}</Badge> <Badge variant="urgency" value={t.urgency}>{t.urgency}</Badge></Link>)}</div>}
    <nav aria-label="Halaman laporan" className="flex flex-wrap gap-4">{page>1&&<Link className="underline" href={`?page=${page-1}`}>Sebelumnya</Link>}<span>Halaman {page} / {Math.max(1,Math.ceil(total/10))}</span>{page*10<total&&<Link className="underline" href={`?page=${page+1}`}>Berikutnya</Link>}</nav>
  </div>;
}
