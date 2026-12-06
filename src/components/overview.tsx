import {ArrowUpRight,CheckCheck,Inbox,Timer} from 'lucide-react';
import type {LucideIcon} from 'lucide-react';
import Link from 'next/link';

export type IncidentStats={total:number;waiting:number;processing:number;critical:number;resolved:number};
const tones={lavender:'bg-[#edecfe]',blue:'bg-[#e5f1ff]',mint:'bg-[#e3f5ef]'};
export type StatCardItem={label:string;value:number;hint:string;href?:string;icon:LucideIcon;tone:keyof typeof tones};

export function StatCards({items,compact=false}:{items:StatCardItem[];compact?:boolean}) {
  return <dl className={`grid grid-cols-2 gap-3 sm:gap-4 ${items.length===5?'xl:grid-cols-5':'xl:grid-cols-4'}`}>
    {items.map(({label,value,hint,href,icon:Icon,tone})=><div key={label} className={`min-w-0 rounded-2xl border border-black/[0.07] bg-gradient-to-br from-white/35 to-transparent shadow-sm ${compact?'p-3.5 sm:p-4':'p-4 sm:p-5'} ${tones[tone]}`}>
      <dt className="flex min-h-8 items-center justify-between gap-2 text-xs font-semibold leading-tight text-[#3e3b4c] sm:text-sm">
        <span>{label}</span>
        <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-white/70 bg-white/70 text-[#50437b]"><Icon aria-hidden size={16} strokeWidth={1.75}/></span>
      </dt>
      <dd className={`${compact?'mt-2 text-2xl sm:text-3xl':'mt-3 text-3xl sm:text-4xl'} font-bold leading-none tracking-tight tabular-nums`}>
        {href&&value>0?<Link href={href} aria-label={`Lihat tiket ${label}`} className="inline-flex min-h-8 items-center gap-1.5 rounded-sm hover:text-[#50437b]">
          <span className="underline decoration-[#8175a7] decoration-1 underline-offset-4">{value.toLocaleString('id-ID')}</span><ArrowUpRight aria-hidden size={15} className="shrink-0 text-[#50437b]"/>
        </Link>:<span className="inline-flex min-h-8 items-center">{value.toLocaleString('id-ID')}</span>}
        <span className="mt-2 block text-xs font-normal leading-snug tracking-normal text-[#555264]">{hint}</span>
      </dd>
    </div>)}
  </dl>;
}

export function OverviewCharts({stats,own=false}:{stats:IncidentStats;own?:boolean}) {
  const received=Math.max(0,stats.total-stats.processing-stats.resolved);
  const items=[{label:'Diterima',value:received,color:'#aaa2db',Icon:Inbox},{label:'Diproses',value:stats.processing,color:'#8db5e6',Icon:Timer},{label:'Selesai',value:stats.resolved,color:'#6ecfa7',Icon:CheckCheck}];
  const max=Math.max(1,...items.map(s=>s.value));
  const first=stats.total?received/stats.total*100:0;
  const second=stats.total?(received+stats.processing)/stats.total*100:0;
  const rate=stats.total?Math.round(stats.resolved/stats.total*100):0;
  return <div className="grid min-w-0 gap-5 xl:grid-cols-[1.3fr_1fr]">
    <section className="surface" aria-label="Diagram jumlah tiket per status"><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-semibold">{own?'Perkembangan laporan':'Gambaran insiden'}</h2><span className="text-xs text-muted-foreground">Seluruh status</span></div><div className="mt-5 flex h-40 items-end gap-4 rounded-xl bg-muted/70 px-3 pb-3 sm:gap-8">{items.map(({label,value,color})=><div key={label} className="flex min-w-0 flex-1 flex-col items-center justify-end self-stretch"><span className="mb-2 text-xs font-semibold tabular-nums">{value}</span><div aria-hidden className="w-full max-w-14 rounded-t-lg" style={{height:`${Math.max(value?5:0,value/max*100)}px`,background:color}}/><span className="mt-2 text-xs text-muted-foreground">{label}</span></div>)}</div><p className="mt-4 text-xs leading-relaxed text-muted-foreground">{stats.total===0?'Belum ada tiket untuk ditampilkan.':'Jumlah tiket aktual untuk setiap status.'} {own?'Hanya laporan milik Anda.':'Mengikuti cakupan data dan filter halaman.'}</p></section>
    <section className="surface" aria-label="Distribusi status tiket"><h2 className="font-semibold">Distribusi status</h2><div className="mt-6 flex flex-wrap items-center justify-center gap-5 sm:justify-between"><div aria-hidden className="flex h-32 w-32 shrink-0 items-center justify-center rounded-full" style={{background:stats.total?`conic-gradient(#aaa2db 0% ${first}%, #8db5e6 ${first}% ${second}%, #6ecfa7 ${second}% 100%)`:'#e5e5eb'}}><div className="flex h-24 w-24 flex-col items-center justify-center rounded-full bg-white"><span className="text-2xl font-bold tabular-nums">{rate}%</span><span className="text-xs text-muted-foreground">selesai</span></div></div><dl className="min-w-28 flex-1 divide-y">{items.map(({label,value,color})=><div key={label} className="flex items-center justify-between gap-3 py-2 text-xs"><dt className="flex items-center gap-2"><span aria-hidden className="h-2 w-2 rounded-full" style={{background:color}}/>{label}</dt><dd className="font-semibold tabular-nums">{value} <span className="ml-1 font-normal text-muted-foreground">({stats.total?Math.round(value/stats.total*100):0}%)</span></dd></div>)}</dl></div><p className="mt-4 flex items-center gap-2 border-t pt-3 text-xs text-muted-foreground"><ArrowUpRight aria-hidden size={14} className="shrink-0"/>{stats.resolved} dari {stats.total} tiket telah selesai ({rate}%).</p></section>
  </div>;
}
