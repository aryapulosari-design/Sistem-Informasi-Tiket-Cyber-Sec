import {notFound} from 'next/navigation';
import Link from 'next/link';
import {requirePageActor} from '@/lib/authorization';
import {readTicket,readHistory,campusSettings} from '@/lib/db/incidents';
import {Badge} from '@/components/ui/badge';
import {formatDate} from '@/lib/utils';
import {Evidence} from '@/components/evidence';
import {Messages} from '@/components/messages';
import {Resolution} from '@/components/resolution';
import {TicketHistory} from '@/components/ticket-history';

export default async function TicketDetail({params}:{params:Promise<{id:string}>}) {
  const actor=await requirePageActor();const {id}=await params;
  const ticket=await readTicket(id);
  if(!ticket || ticket.reporter_id!==actor.id)notFound();
  const history=await readHistory(id);
  const campus=await campusSettings();
  return <div className="mx-auto max-w-3xl space-y-5">
    <Link className="underline text-foreground" href="/lapor/dashboard">Kembali ke laporan saya</Link>
    <p className="font-mono" data-testid="ticket-number">{ticket.ticket_number}</p><h1 className="text-2xl font-bold break-words">{ticket.title}</h1>
    <div><Badge value={ticket.status}>{ticket.status}</Badge> <Badge variant="urgency" value={ticket.urgency}>{ticket.urgency}</Badge></div>
    <section className="rounded-3xl border border-transparent bg-muted p-5 space-y-3"><h2 className="font-semibold">Detail laporan</h2><p>{ticket.category}</p><p>Waktu kejadian ({campus.timezone}): {formatDate(ticket.incident_time,campus.timezone)}</p><p className="whitespace-pre-wrap break-words">{ticket.description}</p></section>
    <TicketHistory events={history}/>
    <Evidence id={id}/>
    <Resolution ticket={ticket}/>
    <Messages id={id}/>
  </div>;
}
