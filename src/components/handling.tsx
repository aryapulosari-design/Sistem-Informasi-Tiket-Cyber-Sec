import {ActionForm} from './ui/action-form';
import {handleIncidentAction} from '@/app/actions/handling';
import type {Ticket,Profile} from '@/types';
export function Handling({ticket:t,actor,staff}:{ticket:Ticket;actor:Profile;staff:Profile[]}) {
 const can=actor.role==='admin'||t.assigned_to===actor.id;
 const hidden=<><input type="hidden" name="ticket_id" value={t.id}/><input type="hidden" name="version" value={t.version}/></>;
 const active=staff.some(p=>p.id===t.assigned_to&&p.is_active);
 if(!can)return null;
 return <section className="rounded-3xl border border-transparent bg-muted p-5 space-y-5"><h2 className="font-semibold">Penanganan</h2>
 {t.status==='Diterima'&&active&&t.urgency!=='Belum Ditentukan'&&<ActionForm action={handleIncidentAction} submitLabel="Mulai penanganan">{hidden}<input type="hidden" name="operation" value="start"/><label htmlFor="start-note">Catatan tindakan awal</label><textarea id="start-note" name="note" required minLength={10} maxLength={3000} className="w-full rounded border p-2"/></ActionForm>}
 {t.status==='Diterima'&&(!active||t.urgency==='Belum Ditentukan')&&<p>Tetapkan petugas aktif dan urgensi sebelum mulai menangani.</p>}
 {t.status==='Diproses'&&<ActionForm action={handleIncidentAction} submitLabel="Selesaikan tiket" confirmMessage="Selesaikan tiket dengan hasil dan ringkasan ini?">{hidden}<input type="hidden" name="operation" value="resolve"/><label htmlFor="resolution_type">Jenis hasil</label><select id="resolution_type" name="resolution_type" className="w-full rounded border p-2">{['Ditangani','Duplikat','Tidak Valid','Di Luar Cakupan'].map(v=><option key={v}>{v}</option>)}</select><label htmlFor="duplicate_number">Nomor tiket acuan (wajib untuk Duplikat)</label><input id="duplicate_number" name="duplicate_number" maxLength={40} placeholder="INC-2026-0001" className="w-full rounded border p-2"/><label htmlFor="summary">Ringkasan penyelesaian</label><textarea id="summary" name="summary" required minLength={10} maxLength={3000} className="w-full rounded border p-2"/><label htmlFor="resolve-note">Catatan tindakan penyelesaian</label><textarea id="resolve-note" name="note" required minLength={10} maxLength={3000} className="w-full rounded border p-2"/></ActionForm>}
 {t.status==='Selesai'&&actor.role==='admin'&&active&&<ActionForm action={handleIncidentAction} submitLabel="Buka kembali">{hidden}<input type="hidden" name="operation" value="reopen"/><label htmlFor="reopen-note">Alasan pembukaan kembali</label><textarea id="reopen-note" name="note" required minLength={10} maxLength={3000} className="w-full rounded border p-2"/></ActionForm>}
 </section>;
}
