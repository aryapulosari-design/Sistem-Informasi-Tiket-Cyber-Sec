import {notFound} from 'next/navigation';
import Link from 'next/link';
import {requirePageActor} from '@/lib/authorization';
import {readTicket,readHistory} from '@/lib/db/incidents';
import {Badge} from '@/components/ui/badge';
import {formatDate} from '@/lib/utils';
import {Evidence} from '@/components/evidence';

export default async function TicketDetail({params}:{params:Promise<{id:string}>}) {
  const actor=await requirePageActor();const {id}=await params;
  const ticket=await readTicket(id);
  if(!ticket || ticket.reporter_id!==actor.id)notFound();
  const history=await readHistory(id);
  return <div className="mx-auto max-w-3xl space-y-5">
    <Link className="underline text-emerald-700" href="/lapor/dashboard">Kembali ke laporan saya</Link>
    <p className="font-mono" data-testid="ticket-number">{ticket.ticket_number}</p><h1 className="text-2xl font-bold break-words">{ticket.title}</h1>
    <div><Badge value={ticket.status}>{ticket.status}</Badge> <Badge variant="urgency" value={ticket.urgency}>{ticket.urgency}</Badge></div>
    <section className="rounded-xl border bg-white p-5 space-y-3"><h2 className="font-semibold">Detail laporan</h2><p>{ticket.category}</p><p>Waktu kejadian: {formatDate(ticket.incident_time)}</p><p className="whitespace-pre-wrap break-words">{ticket.description}</p></section>
    <section className="rounded-xl border bg-white p-5 space-y-4"><h2 className="font-semibold">Riwayat Penanganan</h2>{history.map(e=><article key={e.id} className="border-l-2 border-emerald-500 pl-3"><h3 className="font-semibold">{e.action_type}</h3><time className="text-sm">{formatDate(e.created_at)}</time><p className="whitespace-pre-wrap break-words">{e.action_note}</p></article>)}</section>
    <Evidence id={id}/>
  </div>;
}
