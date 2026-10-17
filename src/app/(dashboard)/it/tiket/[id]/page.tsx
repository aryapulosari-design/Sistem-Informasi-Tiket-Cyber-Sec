import {notFound,redirect} from 'next/navigation';
import Link from 'next/link';
import {requirePageActor} from '@/lib/authorization';
import {readTicket,readHistory,staffMembers} from '@/lib/db/incidents';
import {TicketOperations} from '@/components/ticket-operations';
import {Evidence} from '@/components/evidence';
import {Badge} from '@/components/ui/badge';
import {formatDate} from '@/lib/utils';
export default async function StaffTicket({params}:{params:Promise<{id:string}>}) {
 const actor=await requirePageActor();if(actor.role==='pelapor')redirect('/lapor/dashboard');const {id}=await params;const ticket=await readTicket(id);if(!ticket)notFound();
 const history=await readHistory(id),staff=await staffMembers();
 return <div className="mx-auto max-w-4xl space-y-5"><Link className="underline" href={actor.role==='admin'?'/admin/dashboard':'/it/dashboard'}>Kembali ke antrean</Link>
 <p className="font-mono" data-testid="ticket-number">{ticket.ticket_number}</p><h1 className="text-2xl font-bold break-words">{ticket.title}</h1><div><Badge value={ticket.status}>{ticket.status}</Badge> <Badge variant="urgency" value={ticket.urgency}>{ticket.urgency}</Badge></div>
 <section className="rounded-xl border bg-white p-5"><h2 className="font-semibold">Laporan</h2><p>{ticket.category}</p><p>{formatDate(ticket.incident_time)}</p><p className="whitespace-pre-wrap break-words">{ticket.description}</p></section>
 <TicketOperations ticket={ticket} actor={actor} staff={staff}/>
 <Evidence id={id} canUpload={actor.role==='admin'||ticket.assigned_to===actor.id||ticket.reporter_id===actor.id}/>
 <section className="rounded-xl border bg-white p-5 space-y-4"><h2 className="font-semibold">Riwayat Penanganan</h2>{history.map(e=><article key={e.id} className="border-l-2 border-emerald-500 pl-3"><h3 className="font-semibold">{e.action_type} {e.visibility==='internal'?'(Internal)':''}</h3><time>{formatDate(e.created_at)}</time><p className="whitespace-pre-wrap break-words">{e.action_note}</p></article>)}</section>
 </div>;
}
