import type {TicketLog} from '@/types';
import {formatDate} from '@/lib/utils';
import {campusSettings,incidentPeople} from '@/lib/db/incidents';
export async function TicketHistory({events}:{events:TicketLog[]}) {
  const campus=await campusSettings(),people=events.length?await incidentPeople(events[0].ticket_id):{};
  return <section className="rounded-3xl border border-transparent bg-muted p-5 space-y-4"><h2 className="font-semibold">Riwayat Penanganan</h2>{events.map(e=><article key={e.id} className="border-l-2 border-[#c2b9ee] pl-3 space-y-1"><h3 className="font-semibold">{e.action_type} {e.visibility==='internal'?'(Internal)':''}</h3><p className="text-sm"><time>{formatDate(e.created_at,campus.timezone)}</time> · {people[e.changed_by]||'Pengguna'}</p><p className="whitespace-pre-wrap break-words">{e.action_note}</p>{typeof e.details?.summary==='string'&&<p className="whitespace-pre-wrap break-words">Ringkasan ({String(e.details.resolution_type)}): {e.details.summary}</p>}{typeof e.details?.previous_resolution==='string'&&<p className="whitespace-pre-wrap break-words">Hasil siklus sebelumnya: {e.details.previous_resolution}</p>}</article>)}</section>;
}
