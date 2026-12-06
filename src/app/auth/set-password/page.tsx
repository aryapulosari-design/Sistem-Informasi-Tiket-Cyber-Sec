import { ActionForm } from '@/components/ui/action-form';
import { setPasswordAction } from '@/app/actions/auth';
import { requirePageActor } from '@/lib/authorization';
import {AuthShell} from '@/components/auth-shell';
export default async function SetPasswordPage() {
  await requirePageActor();
  return <AuthShell>
    <h1 className="text-3xl font-bold tracking-tight">Tetapkan sandi</h1>
    <p className="text-sm leading-relaxed text-muted-foreground">Gunakan sandi unik minimal 12 karakter.</p>
    <ActionForm action={setPasswordAction} submitLabel="Simpan sandi" className="auth-form">
      <label htmlFor="password" className="block">Sandi baru</label><input id="password" name="password" type="password" minLength={12} maxLength={128} required autoComplete="new-password" className="block w-full"/>
      <label htmlFor="confirm_password" className="block">Konfirmasi sandi</label><input id="confirm_password" name="confirm_password" type="password" minLength={12} maxLength={128} required autoComplete="new-password" className="block w-full"/>
    </ActionForm>
  </AuthShell>;
}
