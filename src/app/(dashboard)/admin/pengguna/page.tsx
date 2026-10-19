import { requirePageActor } from '@/lib/authorization';
import { getServerSupabase } from '@/lib/supabase/server';
import { ActionForm } from '@/components/ui/action-form';
import { inviteAction,manageAccountAction,resendAccountAction } from '@/app/actions/auth';
import { roles } from '@/lib/validation';
export default async function AccountsPage() {
  await requirePageActor('admin');
  const {data:accounts,error}=await (await getServerSupabase()).from('profiles').select('id,full_name,email,role,is_active').order('created_at',{ascending:false});
  if(error) throw new Error('Daftar akun gagal dimuat.');
  return <div className="mx-auto max-w-4xl space-y-6"><div><p className="page-eyebrow">Administrasi / Pengguna</p><h1>Kelola pengguna</h1><p className="page-description">Undang sivitas akademika dan kelola akses ke portal insiden.</p></div>
    <section className="rounded-3xl border border-transparent bg-muted p-5"><h2 className="text-lg font-semibold mb-4">Undang pengguna</h2>
      <ActionForm action={inviteAction} submitLabel="Kirim undangan">
        <label htmlFor="full_name" className="block">Nama lengkap</label><input id="full_name" name="full_name" required minLength={3} maxLength={150} className="w-full rounded-lg border p-2"/>
        <label htmlFor="email" className="block">Email</label><input id="email" name="email" type="email" required className="w-full rounded-lg border p-2"/>
        <label htmlFor="nim_nip" className="block">NIM/NIP (opsional)</label><input id="nim_nip" name="nim_nip" maxLength={50} className="w-full rounded-lg border p-2"/>
        <label htmlFor="role" className="block">Role awal</label><select id="role" name="role" className="w-full rounded-lg border p-2">{roles.map(r=><option key={r}>{r}</option>)}</select>
      </ActionForm>
    </section>
    <section className="grid items-start gap-5 xl:grid-cols-2" aria-label="Daftar pengguna">{accounts?.map(account=><article key={account.id} className="rounded-3xl border border-transparent bg-muted p-5 space-y-4">
      <h2 className="font-semibold break-words">{account.full_name} — {account.is_active?'Aktif':'Nonaktif'}</h2><p className="break-all text-sm text-muted-foreground">{account.email}</p>
      <ActionForm action={manageAccountAction} submitLabel="Perbarui akun">
        <input name="user_id" type="hidden" value={account.id}/>
        <label htmlFor={`role-${account.id}`} className="block">Role</label><select id={`role-${account.id}`} name="role" defaultValue={account.role} className="rounded-lg border p-2">{roles.map(r=><option key={r}>{r}</option>)}</select>
        <label htmlFor={`active-${account.id}`} className="block">Status akun</label><select id={`active-${account.id}`} name="active" defaultValue={String(account.is_active)} className="rounded-lg border p-2"><option value="true">Aktif</option><option value="false">Nonaktif</option></select>
        <label htmlFor={`reason-${account.id}`} className="block">Alasan perubahan</label><textarea id={`reason-${account.id}`} name="reason" required minLength={10} maxLength={3000} className="w-full rounded-lg border p-2"/>
      </ActionForm>
      {account.is_active && <ActionForm action={resendAccountAction} submitLabel="Kirim ulang tautan"><input type="hidden" name="user_id" value={account.id}/></ActionForm>}
    </article>)}</section>
  </div>;
}
