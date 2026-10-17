import { ActionForm } from '@/components/ui/action-form';
import { setPasswordAction } from '@/app/actions/auth';
import { requirePageActor } from '@/lib/authorization';
export default async function SetPasswordPage() {
  await requirePageActor();
  return <main tabIndex={-1} id="main" className="min-h-screen flex items-center justify-center p-5"><div className="w-full max-w-md rounded-xl border bg-white p-6 space-y-5">
    <h1 className="text-2xl font-bold">Tetapkan sandi</h1><p>Gunakan sandi unik minimal 12 karakter.</p>
    <ActionForm action={setPasswordAction} submitLabel="Simpan sandi">
      <label htmlFor="password" className="block text-sm font-medium">Sandi baru</label><input id="password" name="password" type="password" minLength={12} maxLength={128} required autoComplete="new-password" className="w-full rounded-lg border p-3"/>
      <label htmlFor="confirm_password" className="block text-sm font-medium">Konfirmasi sandi</label><input id="confirm_password" name="confirm_password" type="password" minLength={12} maxLength={128} required autoComplete="new-password" className="w-full rounded-lg border p-3"/>
    </ActionForm>
  </div></main>;
}
