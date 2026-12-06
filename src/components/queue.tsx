import Link from 'next/link';
import {z} from 'zod';
import {queueFilter} from '@/lib/queue-filter';
import {searchTickets,campusSettings,type QueueAssignee} from '@/lib/db/incidents';
import {categories,statuses,urgencies} from '@/lib/validation';
import {Badge} from './ui/badge';
import {OverviewCharts,StatCards} from './overview';
import {Plus,SlidersHorizontal,ArrowUpRight} from 'lucide-react';

export async function Queue({query,admin=false,own=false,summary=false}:{query:Record<string,string|string[]|undefined>;admin?:boolean;own?:boolean;summary?:boolean}) {
 const queueBase=own?'/lapor/dashboard':admin?'/admin/dashboard':'/it/dashboard';
 const base=summary?'/admin/statistik':queueBase;
 const heading=own?'Laporan Saya':summary?'Ringkasan Insiden':admin?'Dashboard Admin':'Dashboard Tim IT';
 const known=Object.fromEntries(Object.entries(query).filter(([key])=>['page','page_size','search','status','urgency','category','assignee','from','to','sort'].includes(key)));
 const parsed=queueFilter.safeParse({...known,status:query.status??(own||summary?'':'active'),sort:query.sort??(own?'newest':'priority')});
 if(!parsed.success)return <div className="space-y-4"><h1>{heading}</h1><div role="alert" className="surface">Parameter filter tidak valid. Periksa tanggal dan halaman. <Link className="underline" href={base}>Reset filter</Link></div></div>;
 const f=parsed.data,result=await searchTickets(f,own),campus=await campusSettings(),stats=result.stats;
 function url(updates:Partial<z.infer<typeof queueFilter>>,target=base){const params=new URLSearchParams();for(const [key,value]of Object.entries({...f,page:1,...updates}))if(value!==''||key==='status')params.set(key,String(value));return target+'?'+params.toString();}
 const activeStatus=f.status||'active';
 const cards:{label:string;value:number;update:Partial<z.infer<typeof queueFilter>>}[]=own?[
  {label:'Total laporan',value:stats.total,update:{}},{label:'Diterima',value:stats.received,update:{status:'Diterima'}},
  {label:'Diproses',value:stats.processing,update:{status:'Diproses'}},{label:'Selesai',value:stats.resolved,update:{status:'Selesai'}},
 ]:[
  {label:'Total tiket',value:stats.total,update:{}},{label:'Belum ditriase',value:stats.waiting,update:{status:activeStatus,urgency:'Belum Ditentukan'}},
  {label:'Diproses',value:stats.processing,update:{status:'Diproses'}},{label:'Kritis aktif',value:stats.critical,update:{status:activeStatus,urgency:'Kritis'}},
  {label:'Selesai',value:stats.resolved,update:{status:'Selesai'}},{label:'Belum ditugaskan',value:stats.unassigned,update:{status:activeStatus,assignee:'unassigned'}},
  {label:'Perlu pengalihan',value:stats.needs_reassignment??0,update:{status:activeStatus,assignee:f.assignee||'inactive'}},
 ];
 if(!own&&!admin)cards.push({label:'Penugasan saya aktif',value:stats.mine_active,update:{status:activeStatus,assignee:'me'}});
 function personLabel(p:QueueAssignee){return p.full_name+(own?'':!p.is_active?' (nonaktif)':!p.eligible?' (perlu pengalihan)':'');}
 const hasFilters=Boolean(f.search||f.status||f.urgency||f.category||f.assignee||f.from||f.to);
 const advancedOpen=Boolean(f.urgency||f.category||f.assignee||f.from||f.to||f.sort!=='newest'||f.page_size!==20);
 const advancedFields=<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
  <label>Urgensi<select name="urgency" defaultValue={f.urgency} className="block w-full"><option value="">Semua</option>{['Belum Ditentukan',...urgencies].map(v=><option key={v}>{v}</option>)}</select></label>
  <label>Kategori<select name="category" defaultValue={f.category} className="block w-full"><option value="">Semua</option>{categories.map(v=><option key={v}>{v}</option>)}</select></label>
  <label>Petugas<select name="assignee" defaultValue={f.assignee} className="block w-full"><option value="">Semua</option><option value="unassigned">Belum ditugaskan</option>{!own&&<><option value="me">Ditugaskan kepada saya</option><option value="inactive">Perlu pengalihan</option></>}{result.assignees.map(p=><option key={p.id} value={p.id}>{personLabel(p)}</option>)}</select></label>
  <label>Dari tanggal<input type="date" name="from" defaultValue={f.from} className="block w-full"/></label><label>Sampai tanggal<input type="date" name="to" defaultValue={f.to} className="block w-full"/></label>
  {!summary&&<><label>Urutan<select name="sort" defaultValue={f.sort} className="block w-full"><option value="priority">Prioritas, terlama</option><option value="oldest">Terlama</option><option value="newest">Terbaru</option></select></label><label>Tiket per halaman<select name="page_size" defaultValue={f.page_size} className="block w-full">{[...new Set([20,50,100,f.page_size])].sort((a,b)=>a-b).map(n=><option key={n} value={n}>{n}</option>)}</select></label></>}
 </div>;
 return <div className="mx-auto max-w-6xl space-y-7">
  <div className="page-heading"><div><p className="page-eyebrow">Overview / {own?'Pelapor':summary?'Ringkasan':'Antrean tiket'}</p><h1>{heading}</h1><p className="page-description">{own?'Lihat perkembangan laporan dan komunikasikan insiden dengan tim kampus.':'Pantau laporan dan prioritaskan penanganan insiden.'}</p></div><Link className="primary-link" href="/lapor/buat"><Plus size={16}/>{own?'Buat Laporan':'Buat laporan sebagai pelapor'}</Link></div>
  <p className="text-xs text-muted-foreground" data-testid="query-scope">Periode: {f.from||'awal data'} sampai {f.to||'saat ini'} · {campus.timezone}. Angka mengikuti seluruh hasil filter{own?' milik Anda':''}.</p>
  <StatCards compact={own} items={cards.map(card=>({...card,hint:'Sesuai cakupan filter',href:url(card.update,queueBase)}))}/>
  {!own&&<OverviewCharts stats={stats}/>}
  <section className="surface"><h2 className="mb-5 flex items-center gap-2 text-sm font-semibold"><SlidersHorizontal size={16}/>Filter {own?'laporan':'antrean'}</h2>
   {/* Remount uncontrolled fields when URL filters change through a Link. */}
   <form key={JSON.stringify(f)} className="grid gap-4 sm:grid-cols-2" method="get">
    <label>Cari nomor/judul<input name="search" maxLength={100} defaultValue={f.search} placeholder="Nomor tiket atau judul" className="block w-full"/></label>
    <label>Status<select name="status" defaultValue={f.status} className="block w-full"><option value="">Semua status</option><option value="active">Aktif (Diterima/Diproses)</option>{statuses.map(v=><option key={v}>{v}</option>)}</select></label>
    <div className="col-span-full">{own?<details open={advancedOpen}><summary className="cursor-pointer rounded-lg text-sm font-medium">Filter lanjutan</summary><div className="pt-4">{advancedFields}</div></details>:advancedFields}</div>
    <div className="col-span-full flex flex-wrap items-center gap-4"><button className="primary-link">Terapkan filter</button><Link href={base} className="p-2 underline">Reset filter</Link></div>
   </form>
  </section>
  {!own&&<div className="grid gap-5 lg:grid-cols-2">{[
   {title:'Tiket per urgensi',field:'urgency',values:['Belum Ditentukan',...urgencies],counts:stats.by_urgency},
   {title:'Tiket per kategori',field:'category',values:categories,counts:stats.by_category},
  ].map(group=><section className="surface" key={group.field}><h2 className="mb-4 text-sm font-semibold">{group.title}</h2><ul className="space-y-3">{group.values.map(value=>{const count=group.counts[value]||0;const label=<><span>{value}</span><strong>{count}</strong></>;return <li key={value}>{count>0?<Link className="flex justify-between gap-3 text-sm underline underline-offset-4" aria-label={`${group.field==='category'?'Kategori':'Urgensi'} ${value}`} href={url({[group.field]:value},queueBase)}>{label}</Link>:<span className="flex justify-between gap-3 text-sm">{label}</span>}</li>;})}</ul></section>)}</div>}
  {!summary&&<>
   {own?<><div className="flex justify-between gap-3"><h2 className="font-semibold">Daftar laporan</h2><p>Total laporan: <strong>{result.total}</strong></p></div><div className="space-y-3">{result.tickets.map(t=><Link className="group block rounded-3xl bg-muted p-5" key={t.id} href={'/lapor/tiket/'+t.id}><span className="flex justify-between gap-3 font-mono text-xs">{t.ticket_number}<ArrowUpRight size={17}/></span><h2 className="my-2 break-words font-semibold">{t.title}</h2><Badge value={t.status}>{t.status}</Badge> <Badge variant="urgency" value={t.urgency}>{t.urgency}</Badge></Link>)}</div></>:<section className="surface"><h2 className="mb-4 font-semibold">Daftar Tiket ({result.total})</h2><div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr>{['Nomor','Judul','Status','Urgensi','Petugas'].map(v=><th className="p-3 text-left" key={v} scope="col">{v}</th>)}</tr></thead><tbody>{result.tickets.map(t=>{const person=result.assignees.find(p=>p.id===t.assigned_to);return <tr className="border-t" key={t.id}><td className="whitespace-nowrap p-3"><Link className="underline" href={'/it/tiket/'+t.id}>{t.ticket_number}</Link></td><td className="min-w-48 break-words p-3">{t.title}</td><td className="p-3"><Badge value={t.status}>{t.status}</Badge></td><td className="p-3"><Badge variant="urgency" value={t.urgency}>{t.urgency}</Badge></td><td className="p-3">{person?personLabel(person):t.assigned_to?'Penugasan perlu diperbarui':'Belum ditugaskan'}</td></tr>;})}</tbody></table></div></section>}
   {!result.tickets.length&&<div className="surface">{result.total>0?<p>Halaman ini di luar rentang hasil. <Link className="underline" href={url({page:1})}>Buka halaman pertama</Link>.</p>:own&&!hasFilters?<p>Anda belum membuat laporan. <Link className="underline" href="/lapor/buat">Buat laporan pertama</Link>.</p>:<p>{own?'Tidak ada laporan yang cocok dengan filter.':'Tidak ada tiket yang cocok.'}</p>}</div>}
   <nav aria-label={own?'Halaman laporan':'Halaman antrean'} className="flex flex-wrap gap-4">{f.page>1&&<Link className="underline" href={url({page:f.page-1})}>Sebelumnya</Link>}<span>Halaman {f.page} / {Math.max(1,Math.ceil(result.total/f.page_size))}</span>{f.page*f.page_size<result.total&&<Link className="underline" href={url({page:f.page+1})}>Berikutnya</Link>}</nav>
  </>}
 </div>;
}
