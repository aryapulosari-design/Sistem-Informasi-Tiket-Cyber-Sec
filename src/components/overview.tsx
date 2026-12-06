import {ArrowUpRight,CheckCheck,Inbox,Ticket,Timer} from 'lucide-react';
import type {LucideIcon} from 'lucide-react';
import Link from 'next/link';

export type IncidentStats={total:number;waiting:number;processing:number;critical:number;resolved:number};
const tones=['bg-[#edecfe]','bg-[#e5f1ff]','bg-[#edecfe]','bg-[#e5f1ff]','bg-[#e3f5ef]'];

export function StatCards({items,compact=false}:{items:{label:string;value:number;hint:string;href?:string;icon?:LucideIcon}[];compact?:boolean}) {
  return <dl className={`grid grid-cols-2 gap-3 sm:gap-5 ${items.length===5?'xl:grid-cols-5':'xl:grid-cols-4'}`}>{items.map(({label,value,hint,href,icon:Icon=Ticket},i)=><div key={label} className={`min-w-0 rounded-3xl ${compact?'p-4':'p-4 sm:p-5'} ${tones[i%tones.length]}`}><dt className="flex items-center justify-between gap-2 text-xs sm:text-sm"><span>{label}</span><Icon aria-hidden size={16} strokeWidth={1.5} className="shrink-0"/></dt><dd className={`${compact?'mt-2 text-2xl':'mt-4 text-3xl sm:text-4xl'} font-semibold tracking-tight`}>{href&&value>0?<Link href={href} aria-label={`Lihat tiket ${label}`} className="underline decoration-1 underline-offset-4">{value.toLocaleString('id-ID')}</Link>:value.toLocaleString('id-ID')}</dd><p className={`${compact?'mt-1':'mt-3'} text-[11px] leading-relaxed text-[#5b5b69]`}>{hint}</p></div>)}</dl>;
}

export function OverviewCharts({stats,own=false}:{stats:IncidentStats;own?:boolean}) {
  const received=Math.max(0,stats.total-stats.processing-stats.resolved);
  const items=[{label:'Diterima',value:received,color:'#aaa2db',Icon:Inbox},{label:'Diproses',value:stats.processing,color:'#8db5e6',Icon:Timer},{label:'Selesai',value:stats.resolved,color:'#6ecfa7',Icon:CheckCheck}];
  const max=Math.max(1,...items.map(s=>s.value));
  const first=stats.total?received/stats.total*100:0;
  const second=stats.total?(received+stats.processing)/stats.total*100:0;
  const rate=stats.total?Math.round(stats.resolved/stats.total*100):0;
  return <div className="grid min-w-0 gap-5 xl:grid-cols-[1.3fr_1fr]">
    <section className="surface" aria-label="Diagram jumlah tiket per status"><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-sm font-semibold">{own?'Perkembangan laporan':'Gambaran insiden'}</h2><span className="text-[11px] text-muted-foreground">Seluruh status</span></div><div className="mt-6 flex h-40 items-end gap-4 sm:gap-8">{items.map(({label,value,color})=><div key={label} className="flex min-w-0 flex-1 flex-col items-center justify-end self-stretch"><span className="mb-2 text-xs font-medium">{value}</span><div aria-hidden className="w-full max-w-12 rounded-t-xl" style={{height:`${Math.max(value?5:0,value/max*100)}px`,background:color}}/><span className="mt-3 text-[11px] text-muted-foreground">{label}</span></div>)}</div><p className="mt-5 border-t border-white pt-4 text-[11px] leading-relaxed text-muted-foreground">{stats.total===0?'Belum ada tiket untuk ditampilkan.':'Jumlah tiket aktual untuk setiap status.'} {own?'Hanya laporan milik Anda.':'Mengikuti cakupan data dan filter halaman.'}</p></section>
    <section className="surface" aria-label="Distribusi status tiket"><h2 className="text-sm font-semibold">Distribusi status</h2><div className="mt-7 flex flex-wrap items-center justify-center gap-6 sm:justify-between"><div aria-hidden className="flex h-32 w-32 shrink-0 items-center justify-center rounded-full" style={{background:stats.total?`conic-gradient(#aaa2db 0% ${first}%, #8db5e6 ${first}% ${second}%, #6ecfa7 ${second}% 100%)`:'#e5e5eb'}}><div className="flex h-24 w-24 flex-col items-center justify-center rounded-full bg-muted"><span className="text-2xl font-semibold">{rate}%</span><span className="text-[10px] text-muted-foreground">selesai</span></div></div><dl className="min-w-28 flex-1 space-y-4">{items.map(({label,value,color})=><div key={label} className="flex items-center justify-between gap-3 text-xs"><dt className="flex items-center gap-2"><span aria-hidden className="h-2 w-2 rounded-full" style={{background:color}}/>{label}</dt><dd className="font-medium">{value} <span className="ml-1 text-[10px] font-normal text-muted-foreground">({stats.total?Math.round(value/stats.total*100):0}%)</span></dd></div>)}</dl></div><p className="mt-6 flex items-center gap-2 text-[11px] text-muted-foreground"><ArrowUpRight size={14}/>{stats.resolved} dari {stats.total} tiket telah selesai ({rate}%).</p></section>
  </div>;
}
