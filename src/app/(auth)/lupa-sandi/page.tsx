import Link from 'next/link';
import { ActionForm } from '@/components/ui/action-form';
import { requestResetAction } from '@/app/actions/auth';
export default function ForgotPasswordPage() {
  return <main tabIndex={-1} id="main" className="min-h-screen flex items-center justify-center p-5"><div className="w-full max-w-md rounded-xl border bg-white p-6 space-y-5">
    <h1 className="text-2xl font-bold">Pulihkan sandi</h1><p>Masukkan email akun yang diundang administrator.</p>
    <ActionForm action={requestResetAction} submitLabel="Kirim instruksi pemulihan"><label htmlFor="email" className="block text-sm font-medium">Email</label><input id="email" name="email" type="email" required autoComplete="email" className="w-full rounded-lg border p-3"/></ActionForm>
    <Link href="/login" className="block text-emerald-700 underline">Kembali masuk</Link>
  </div></main>;
}
