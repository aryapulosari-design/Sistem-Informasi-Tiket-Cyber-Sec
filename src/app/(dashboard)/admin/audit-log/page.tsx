import {z} from 'zod';
import Link from 'next/link';
import {requirePageActor} from '@/lib/authorization';
import {getServerSupabase} from '@/lib/supabase/server';
import {databaseFailure,campusSettings} from '@/lib/db/incidents';
import {formatDate} from '@/lib/utils';
import {localDateTimeToUtc} from '@/lib/time';
const filter=z.object({page:z.coerce.number().int().min(1).max(100000).default(1),page_size:z.coerce.number().int().min(1).max(100).default(20),actor:z.union([z.literal(''),z.uuid()]).default(''),target:z.string().trim().max(100).default(''),action:z.string().trim().max(150).default(''),from:z.union([z.literal(''),z.iso.date()]).default(''),to:z.union([z.literal(''),z.iso.date()]).default(''),correlation:z.union([z.literal(''),z.uuid()]).default('')}).refine(f=>!f.from||!f.to||f.from<=f.to);
type Event={id:string;actor_id:string|null;action:string;target_id:string;details:Record<string,unknown>;created_at:string;correlation_id:string|null;event_id:string|null};
export default async function Audit({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}) {
 await requirePageActor('admin');const campus=await campusSettings();const parsed=filter.safeParse(await searchParams);
 if(!parsed.success)return <div role="alert" className="surface">Parameter audit tidak valid. <Link href="/admin/audit-log">Reset filter</Link></div>;
 const f=parsed.data,client=await getServerSupabase();
 const next=f.to?new Date(Date.parse(f.to+'T00:00Z')+86400000).toISOString().slice(0,10):'';
 const {data,error}=await client.rpc('search_audit',{p_filter:{...f,from:f.from?localDateTimeToUtc(f.from+'T00:00',campus.timezone):'',to:next?localDateTimeToUtc(next+'T00:00',campus.timezone):''}});databaseFailure(error);
 function url(page:number){const p=new URLSearchParams();for(const [key,value]of Object.entries({...f,page}))if(value!=='')p.set(key,String(value));return '?'+p.toString();}
 return <div className="space-y-6"><div><p className="page-eyebrow">Administrasi / Audit</p><h1>Jejak Audit</h1><p className="page-description">Akun, konfigurasi, tiket dan kegiatan retensi. Riwayat hanya dapat dibaca.</p></div>
 <p className="text-sm">Periode: {f.from||'awal data'} sampai {f.to||'saat ini'} ({campus.timezone}). Total audit: {data.total}. ID korelasi historis yang tidak tersedia tetap kosong.</p>
 <form method="get" className="surface grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
 {([['actor','ID pelaku'],['target','Objek / ID tiket'],['action','Tindakan'],['correlation','ID korelasi']] as const).map(([key,label])=><label key={key}>{label}<input className="block w-full" name={key} defaultValue={f[key]} maxLength={key==='action'?150:100}/></label>)}
 <label>Dari tanggal<input className="block w-full" type="date" name="from" defaultValue={f.from}/></label><label>Sampai tanggal<input className="block w-full" type="date" name="to" defaultValue={f.to}/></label>
 <label>Audit per halaman<select className="block w-full" name="page_size" defaultValue={f.page_size}>{[...new Set([20,50,100,f.page_size])].map(n=><option key={n} value={n}>{n}</option>)}</select></label><button className="primary-link">Terapkan filter audit</button><Link className="underline p-2" href="/admin/audit-log">Reset filter</Link></form>
 <section aria-label="Hasil audit" className="space-y-3">{(data.events as Event[]).map(e=><article className="surface break-words" key={e.id}><h2 className="font-semibold">{e.action}</h2><p className="text-sm">{formatDate(e.created_at,campus.timezone)} · Pelaku {e.actor_id||'Operator sistem'} · Objek {e.target_id}</p><p className="text-xs">Korelasi: {e.correlation_id||'Tidak tersedia (historis)'}</p>{e.event_id&&<Link className="underline text-sm" href={'/it/tiket/'+e.target_id}>Buka tiket terkait</Link>}<pre className="mt-3 whitespace-pre-wrap break-all text-xs">{JSON.stringify(e.details,null,2)}</pre></article>)}{!data.events.length&&<p>Belum ada audit yang sesuai filter.</p>}</section>
 <nav aria-label="Halaman audit" className="flex gap-4">{f.page>1&&<Link className="underline" href={url(f.page-1)}>Sebelumnya</Link>}<span>Halaman {f.page} / {Math.max(1,Math.ceil(data.total/f.page_size))}</span>{f.page*f.page_size<data.total&&<Link className="underline" href={url(f.page+1)}>Berikutnya</Link>}</nav></div>;
}
