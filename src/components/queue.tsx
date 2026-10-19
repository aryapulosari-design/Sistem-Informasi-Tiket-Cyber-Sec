import Link from 'next/link';
import {queueFilter} from '@/lib/queue-filter';
import {searchTickets,staffMembers,campusSettings} from '@/lib/db/incidents';
import {categories,statuses,urgencies} from '@/lib/validation';
import {Badge} from './ui/badge';
import {OverviewCharts,StatCards} from './overview';
import {Plus,SlidersHorizontal} from 'lucide-react';
export async function Queue({query,admin=false}:{query:Record<string,string|string[]|undefined>;admin?:boolean}) {
 const parsed=queueFilter.safeParse(Object.fromEntries(Object.entries(query).filter(([k])=>['page','search','status','urgency','category','assignee','from','to','sort'].includes(k))));
 if(!parsed.success)return <div role="alert" className="p-6 rounded-3xl border border-transparent bg-muted">Parameter filter tidak valid. <Link className="underline" href={admin?'/admin/dashboard':'/it/dashboard'}>Reset filter</Link></div>;
 const f=parsed.data;const result=await searchTickets(f);const staff=await staffMembers(false);const campus=await campusSettings();
 function next(page:number){const url=new URLSearchParams();for(const [k,v]of Object.entries(f))if(v)url.set(k,String(v));url.set('page',String(page));return '?'+url.toString();}
 const choices=[['status','Status',['',...statuses]],['urgency','Urgensi',['','Belum Ditentukan',...urgencies]],['category','Kategori',['',...categories]],['sort','Urutan',['priority','oldest','newest']]] as const;
 return <div className="space-y-7"><div className="page-heading"><div><p className="page-eyebrow">Overview / Antrean tiket</p><h1>{admin?'Dashboard Admin':'Dashboard Tim IT'}</h1><p className="page-description">Pantau laporan masuk dan prioritaskan penanganan insiden.</p></div><Link className="primary-link" href="/lapor/buat"><Plus size={16}/>Buat laporan sebagai pelapor</Link></div>
 <StatCards items={[{label:'Total tiket',value:result.stats.total,hint:'Dalam cakupan filter'},{label:'Belum ditriase',value:result.stats.waiting,hint:'Menunggu peninjauan awal'},{label:'Diproses',value:result.stats.processing,hint:'Sedang dalam penanganan'},{label:'Kritis aktif',value:result.stats.critical,hint:'Memerlukan perhatian segera'}]}/>
 <OverviewCharts stats={result.stats}/>
 <section className="surface"><h2 className="mb-5 flex items-center gap-2 text-sm font-semibold"><SlidersHorizontal size={16}/>Filter antrean</h2><form className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" method="get">
 <label>Cari nomor/judul<input className="block w-full rounded border p-2" name="search" placeholder="Nomor tiket atau judul" maxLength={100} defaultValue={f.search}/></label>
 {choices.map(([key,label,options])=><label key={key}>{label}<select className="block w-full rounded border p-2" name={key} defaultValue={f[key]}>{options.map(v=><option key={v} value={v}>{v===''?'Semua':v==='priority'?'Prioritas, terlama':v==='oldest'?'Terlama':v==='newest'?'Terbaru':v}</option>)}</select></label>)}
 <label>Petugas<select name="assignee" defaultValue={f.assignee} className="block w-full rounded border p-2"><option value="">Semua</option><option value="unassigned">Belum ditugaskan</option>{staff.map(p=><option key={p.id} value={p.id}>{p.full_name}{p.is_active?'':' (nonaktif)'}</option>)}</select></label>
 <label>Dari tanggal<input className="block w-full rounded border p-2" type="date" name="from" defaultValue={f.from}/></label><label>Sampai tanggal<input className="block w-full rounded border p-2" type="date" name="to" defaultValue={f.to}/></label>
 <p className="text-xs leading-relaxed text-muted-foreground sm:col-span-2">Tanggal mengikuti {campus.timezone}. Total dan kartu mengikuti filter.</p><button className="primary-link">Terapkan filter</button><Link className="underline p-2" href={admin?'/admin/dashboard':'/it/dashboard'}>Reset filter</Link>
 </form></section>
 <section className="rounded-3xl border border-transparent bg-muted p-4"><h2 className="font-semibold mb-4">Daftar Tiket ({result.total})</h2><div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr>{['Nomor','Judul','Status','Urgensi','Petugas'].map(v=><th className="text-left p-3" key={v} scope="col">{v}</th>)}</tr></thead><tbody>{result.tickets.map(t=><tr className="border-t" key={t.id}><td className="p-3 whitespace-nowrap"><Link className="text-foreground underline" href={'/it/tiket/'+t.id}>{t.ticket_number}</Link></td><td className="p-3 min-w-48 break-words">{t.title}</td><td className="p-3"><Badge value={t.status}>{t.status}</Badge></td><td className="p-3"><Badge variant="urgency" value={t.urgency}>{t.urgency}</Badge></td><td className="p-3">{staff.find(p=>p.id===t.assigned_to)?.full_name||(t.assigned_to?'Penugasan perlu diperbarui':'Belum ditugaskan')}</td></tr>)}</tbody></table></div>{!result.tickets.length&&<p className="py-5">Tidak ada tiket yang cocok.</p>}</section>
 <nav aria-label="Halaman antrean" className="flex flex-wrap gap-4">{f.page>1&&<Link href={next(f.page-1)} className="underline">Sebelumnya</Link>}<span>Halaman {f.page} / {Math.max(1,Math.ceil(result.total/10))}</span>{f.page*10<result.total&&<Link href={next(f.page+1)} className="underline">Berikutnya</Link>}</nav></div>;
}
