import {getServerSupabase} from '@/lib/supabase/server';
import {databaseFailure,campusSettings,incidentPeople} from '@/lib/db/incidents';
import {ActionForm} from './ui/action-form';
import {addMessageAction} from '@/app/actions/messages';
import {formatDate} from '@/lib/utils';
export async function Messages({id,internal=false,canPost=true}:{id:string;internal?:boolean;canPost?:boolean}) {
 const campus=await campusSettings(),people=await incidentPeople(id);
 const {data,error}=await (await getServerSupabase()).from('ticket_messages').select('id,body,visibility,created_at,author_id').eq('ticket_id',id).order('created_at').order('id');databaseFailure(error);
 const attachments=await (await getServerSupabase()).from('ticket_attachments').select('id,message_id').eq('ticket_id',id).eq('state','finalized').not('message_id','is',null);databaseFailure(attachments.error);
 return <section className="rounded-3xl border border-transparent bg-muted p-5 space-y-5"><h2 className="font-semibold">Percakapan tiket</h2>{!data?.length&&<p>Belum ada pesan.</p>}
 {data?.map(m=><article key={m.id} className={`rounded border p-3 ${m.visibility==='internal'?'bg-amber-50':'bg-slate-50'}`}><p className="text-xs">{m.visibility==='internal'?'Internal tim TI':'Publik untuk pihak tiket'} · {formatDate(m.created_at,campus.timezone)} · {people[m.author_id]||'Pengguna'}</p><p className="whitespace-pre-wrap break-words">{m.body}</p>{attachments.data?.filter(a=>a.message_id===m.id).map(a=><a key={a.id} className="block underline text-sm" href={'/api/evidence/'+a.id} target="_blank" rel="noreferrer">Buka gambar pesan</a>)}</article>)}
 {canPost&&<p className="text-sm">Periksa isi dan visibilitas sebelum mengirim; pesan terkirim menjadi riwayat. Pesan publik terlihat oleh pelapor dan tim tiket. Setelah Selesai, pelapor dapat meminta peninjauan lewat pesan; status berubah hanya ketika admin membuka kembali.</p>}
 {canPost&&<ActionForm action={addMessageAction} submitLabel="Kirim pesan" resetAfterSuccess><input type="hidden" name="ticket_id" value={id}/><input type="hidden" name="request_key" value={crypto.randomUUID()}/><label htmlFor="body">Pesan tambahan</label><textarea id="body" name="body" required maxLength={3000} rows={4} className="w-full rounded border p-2"/>{internal?<><label htmlFor="visibility">Visibilitas pesan</label><select id="visibility" name="visibility" className="w-full rounded border p-2"><option value="public">Publik (terlihat pelapor)</option><option value="internal">Internal tim TI</option></select></>:<input type="hidden" name="visibility" value="public"/>}</ActionForm>}
 </section>;
}
