import {ActionForm} from './ui/action-form';
import {handleIncidentAction} from '@/app/actions/handling';
import {urgencies} from '@/lib/validation';
import type {Ticket,Profile} from '@/types';
export function TicketOperations({ticket:t,actor,staff}:{ticket:Ticket;actor:Profile;staff:Profile[]}) {
 const canHandle=actor.role==='admin'||t.assigned_to===actor.id;
 const assignee=staff.find(p=>p.id===t.assigned_to);
 const assigneeLabel=assignee?assignee.full_name+(assignee.is_active?'':' (nonaktif)'):t.assigned_to?'Penugasan perlu diperbarui':'Belum ditugaskan';
 const hidden=<><input type="hidden" name="ticket_id" value={t.id}/><input type="hidden" name="version" value={t.version}/></>;
 return <section className="rounded-3xl border border-transparent bg-muted p-5 space-y-6"><h2 className="font-semibold">Triase dan penugasan</h2><p>Petugas: {assigneeLabel}</p>
  {actor.role==='tim_it'&&!t.assigned_to&&t.status!=='Selesai'&&<ActionForm action={handleIncidentAction} submitLabel="Ambil tiket">{hidden}<input type="hidden" name="operation" value="claim"/><label htmlFor="claim-note">Alasan mengambil tiket</label><textarea id="claim-note" name="note" required minLength={10} maxLength={3000} className="w-full rounded border p-2"/></ActionForm>}
  {actor.role==='admin'&&<ActionForm action={handleIncidentAction} submitLabel="Tetapkan petugas">{hidden}<input type="hidden" name="operation" value="assign"/><label htmlFor="assignee">Petugas tujuan</label><select id="assignee" name="assignee" required className="w-full rounded border p-2" defaultValue={t.assigned_to||''}><option value="">Pilih petugas aktif</option>{staff.filter(p=>p.is_active).map(p=><option key={p.id} value={p.id}>{p.full_name}</option>)}</select><label htmlFor="assign-note">Alasan penugasan/pengalihan</label><textarea id="assign-note" name="note" required minLength={10} maxLength={3000} className="w-full rounded border p-2"/></ActionForm>}
  {canHandle&&t.status!=='Selesai'&&<ActionForm action={handleIncidentAction} submitLabel="Simpan triase">{hidden}<input type="hidden" name="operation" value="triage"/><label htmlFor="urgency">Urgensi resmi</label><select id="urgency" name="urgency" required defaultValue={t.urgency==='Belum Ditentukan'?'':t.urgency} className="w-full rounded border p-2"><option value="">Pilih urgensi</option>{urgencies.map(v=><option key={v}>{v}</option>)}</select><p className="text-sm">Belum Ditentukan berarti belum ditriase. Kritis: layanan utama/data sensitif terdampak luas. Tinggi: dampak besar. Sedang: dampak terbatas. Rendah: dampak kecil.</p><label htmlFor="triage-note">Alasan urgensi</label><textarea id="triage-note" name="note" required minLength={10} maxLength={3000} className="w-full rounded border p-2"/></ActionForm>}
  {!canHandle&&t.assigned_to&&<p>Penanganan hanya dapat diubah petugas yang ditugaskan atau admin.</p>}
 </section>;
}
