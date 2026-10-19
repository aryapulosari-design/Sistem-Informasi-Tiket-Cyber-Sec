import Link from 'next/link';
import {requirePageActor} from '@/lib/authorization';
import {campusSettings} from '@/lib/db/incidents';
import {categories} from '@/lib/validation';
import {ActionForm,FieldError} from '@/components/ui/action-form';
import {createIncidentAction} from '@/app/actions/incidents';

export default async function CreateTicketPage() {
  await requirePageActor();const campus=await campusSettings();
  return <div className="mx-auto max-w-2xl space-y-6">
    <Link href="/lapor/dashboard" className="text-foreground underline">Kembali ke laporan saya</Link>
    <div><p className="page-eyebrow">Ruang kerja / Laporan baru</p><h1>Buat Laporan Insiden</h1><p className="page-description">Ceritakan kejadian yang Anda alami agar tim dapat menindaklanjutinya.</p></div>
    <div className="rounded-3xl border border-transparent bg-muted p-5">
      <ActionForm action={createIncidentAction} submitLabel="Kirim Laporan">
        <input type="hidden" name="request_key" value={crypto.randomUUID()}/>
        <label className="block" htmlFor="title">Judul laporan (10–150 karakter)</label>
        <input className="w-full rounded border p-3" id="title" name="title" aria-describedby="title-error" required minLength={10} maxLength={150}/><FieldError name="title"/>
        <label className="block" htmlFor="category">Kategori insiden</label>
        <select className="w-full rounded border p-3" id="category" name="category" required><option value="">Pilih kategori</option>{categories.map(c=><option key={c}>{c}</option>)}</select>
        <label className="block" htmlFor="incident_time">Waktu kejadian ({campus.timezone})</label>
        <input className="w-full rounded border p-3" id="incident_time" name="incident_time" type="datetime-local"/>
        <label className="flex items-center gap-2"><input type="checkbox" name="incident_time_unknown"/>Tidak diketahui</label>
        <label className="block" htmlFor="description">Deskripsi kejadian (20–5.000 karakter)</label>
        <textarea className="w-full rounded border p-3" id="description" name="description" aria-describedby="description-error" required minLength={20} maxLength={5000} rows={6}/><FieldError name="description"/>
        <label className="block" htmlFor="evidence">Lampiran screenshot (opsional)</label>
        <input className="block max-w-full" id="evidence" name="evidence" type="file" accept=".jpg,.jpeg,.png,.webp"/>
        <p className="text-sm text-muted-foreground">Gambar statis maksimal 5 MiB / 25 megapiksel. Jika unggah gagal setelah tiket tersimpan, ulangi dengan isian dan gambar yang sama.</p>
      </ActionForm>
    </div>
  </div>;
}
