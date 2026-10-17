import {requirePageActor} from '@/lib/authorization';
import {searchTickets} from '@/lib/db/incidents';
import {queueFilter} from '@/lib/queue-filter';
export default async function Statistics() {
 await requirePageActor('admin');const all=await searchTickets(queueFilter.parse({}));
 return <div className="space-y-5"><h1 className="text-2xl font-bold">Ringkasan Insiden</h1><p>Seluruh tiket yang dapat diakses admin. Angka dihitung dari database.</p><dl className="grid grid-cols-2 gap-4">{Object.entries({Total:all.stats.total,'Belum ditriase':all.stats.waiting,Diproses:all.stats.processing,Selesai:all.stats.resolved,'Kritis aktif':all.stats.critical}).map(([k,v])=><div className="rounded border bg-white p-5" key={k}><dt>{k}</dt><dd className="text-3xl font-bold">{v}</dd></div>)}</dl><p>Grafik interaktif dan ekspor merupakan pengembangan lanjutan.</p></div>;
}
