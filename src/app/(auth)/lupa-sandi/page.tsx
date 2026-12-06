import Link from 'next/link';
import { ActionForm } from '@/components/ui/action-form';
import { requestResetAction } from '@/app/actions/auth';
import {AuthShell} from '@/components/auth-shell';
export default function ForgotPasswordPage() {
  return <AuthShell>
    <h1 className="text-3xl font-bold tracking-tight">Pulihkan sandi</h1>
    <p className="text-sm leading-relaxed text-muted-foreground">Masukkan email akun yang diundang administrator.</p>
    <ActionForm action={requestResetAction} submitLabel="Kirim instruksi pemulihan" className="auth-form">
      <label htmlFor="email" className="block">Email</label><input id="email" name="email" type="email" required autoComplete="email" className="block w-full"/>
    </ActionForm>
    <Link href="/login" className="text-link flex min-h-10 w-fit items-center text-sm">Kembali masuk</Link>
  </AuthShell>;
}
