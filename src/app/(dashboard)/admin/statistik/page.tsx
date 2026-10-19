import {requirePageActor} from '@/lib/authorization';
import {searchTickets} from '@/lib/db/incidents';
import {queueFilter} from '@/lib/queue-filter';
import {OverviewCharts,StatCards} from '@/components/overview';
export default async function Statistics() {
 await requirePageActor('admin');const all=await searchTickets(queueFilter.parse({}));
 return <div className="space-y-7"><div><p className="page-eyebrow">Overview / Ringkasan</p><h1>Ringkasan Insiden</h1><p className="page-description">Seluruh tiket yang dapat diakses admin. Angka dihitung dari database.</p></div><StatCards items={[{label:'Total tiket',value:all.stats.total,hint:'Seluruh tiket yang tersedia'},{label:'Belum ditriase',value:all.stats.waiting,hint:'Menunggu peninjauan awal'},{label:'Diproses',value:all.stats.processing,hint:'Dalam penanganan tim'},{label:'Kritis aktif',value:all.stats.critical,hint:'Memerlukan perhatian segera'},{label:'Selesai',value:all.stats.resolved,hint:'Penanganan telah selesai'}]}/><OverviewCharts stats={all.stats}/></div>;
}
