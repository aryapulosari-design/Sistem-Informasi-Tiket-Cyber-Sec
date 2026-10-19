import Link from 'next/link';
import { ActionForm } from '@/components/ui/action-form';
import { requestResetAction } from '@/app/actions/auth';
import {AuthShell} from '@/components/auth-shell';
export default function ForgotPasswordPage() {
  return <AuthShell>
    <h1 className="text-2xl font-bold">Pulihkan sandi</h1><p>Masukkan email akun yang diundang administrator.</p>
    <ActionForm action={requestResetAction} submitLabel="Kirim instruksi pemulihan"><label htmlFor="email" className="block text-sm font-medium">Email</label><input id="email" name="email" type="email" required autoComplete="email" className="w-full rounded-lg border p-3"/></ActionForm>
    <Link href="/login" className="block text-foreground underline">Kembali masuk</Link>
  </AuthShell>;
}
