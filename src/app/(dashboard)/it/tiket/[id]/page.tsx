import {notFound,redirect} from 'next/navigation';
import Link from 'next/link';
import {requirePageActor} from '@/lib/authorization';
import {readTicket,readHistory,staffMembers,campusSettings} from '@/lib/db/incidents';
import {TicketOperations} from '@/components/ticket-operations';
import {Evidence} from '@/components/evidence';
import {Badge} from '@/components/ui/badge';
import {formatDate} from '@/lib/utils';
import {Handling} from '@/components/handling';
import {Messages} from '@/components/messages';
import {Resolution} from '@/components/resolution';
import {TicketHistory} from '@/components/ticket-history';
export default async function StaffTicket({params}:{params:Promise<{id:string}>}) {
 const actor=await requirePageActor();if(actor.role==='pelapor')redirect('/lapor/dashboard');const {id}=await params;const ticket=await readTicket(id);if(!ticket)notFound();
 const history=await readHistory(id),staff=await staffMembers(false);
 const campus=await campusSettings();
 return <div className="mx-auto max-w-4xl space-y-5"><Link className="underline" href={actor.role==='admin'?'/admin/dashboard':'/it/dashboard'}>Kembali ke antrean</Link>
 <p className="font-mono" data-testid="ticket-number">{ticket.ticket_number}</p><h1 className="text-2xl font-bold break-words">{ticket.title}</h1><div><Badge value={ticket.status}>{ticket.status}</Badge> <Badge variant="urgency" value={ticket.urgency}>{ticket.urgency}</Badge></div>
 <section className="rounded-3xl border border-transparent bg-muted p-5"><h2 className="font-semibold">Laporan</h2><p>{ticket.category}</p><p>{formatDate(ticket.incident_time,campus.timezone)} ({campus.timezone})</p><p className="whitespace-pre-wrap break-words">{ticket.description}</p></section>
 <TicketOperations ticket={ticket} actor={actor} staff={staff}/>
 <Handling ticket={ticket} actor={actor} staff={staff}/>
 <Resolution ticket={ticket}/>
 <Messages id={id} internal canPost={actor.role==='admin'||ticket.assigned_to===actor.id||ticket.reporter_id===actor.id}/>
 <Evidence id={id} canUpload={actor.role==='admin'||ticket.assigned_to===actor.id||ticket.reporter_id===actor.id}/>
 <TicketHistory events={history}/>
 </div>;
}
