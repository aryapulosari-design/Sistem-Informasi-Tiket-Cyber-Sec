import {requirePageActor} from '@/lib/authorization';
import {campusSettings} from '@/lib/db/incidents';
import {ActionForm} from '@/components/ui/action-form';
import {updateCampusAction} from '@/app/actions/settings';
export default async function Settings(){
 await requirePageActor('admin');const c=await campusSettings();
 return <div className="mx-auto max-w-2xl space-y-5"><div><p className="page-eyebrow">Administrasi / Pengaturan</p><h1>Pengaturan kampus</h1><p className="page-description">Identitas dan kontak berikut ditampilkan pada aplikasi serta email akun.</p></div><div className="rounded-3xl border border-transparent bg-muted p-5"><ActionForm action={updateCampusAction} submitLabel="Simpan pengaturan">
 <label htmlFor="campus_name" className="block">Nama kampus</label><input id="campus_name" name="campus_name" defaultValue={c.campus_name} required minLength={3} maxLength={150} className="w-full rounded border p-2"/>
 <label htmlFor="app_name" className="block">Nama aplikasi</label><input id="app_name" name="app_name" defaultValue={c.app_name} required minLength={3} maxLength={100} className="w-full rounded border p-2"/>
 <label htmlFor="timezone" className="block">Zona waktu kampus</label><input id="timezone" name="timezone" defaultValue={c.timezone} required list="timezones" className="w-full rounded border p-2"/><datalist id="timezones">{['Asia/Jakarta','Asia/Makassar','Asia/Jayapura'].map(v=><option key={v}>{v}</option>)}</datalist>
 <label htmlFor="support_contact" className="block">Kontak bantuan</label><input id="support_contact" name="support_contact" defaultValue={c.support_contact} maxLength={300} className="w-full rounded border p-2"/>
 <label htmlFor="service_hours" className="block">Jam layanan</label><input id="service_hours" name="service_hours" defaultValue={c.service_hours} maxLength={300} className="w-full rounded border p-2"/>
 </ActionForm></div></div>;
}
