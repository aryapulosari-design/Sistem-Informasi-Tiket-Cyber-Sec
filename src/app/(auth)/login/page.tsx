import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { DEMO_COOKIE, isDemoMode } from '@/lib/supabase/client';
import type { UserRole } from '@/types';
import { ActionForm } from '@/components/ui/action-form';
import { loginAction } from '@/app/actions/auth';
import Link from 'next/link';
import {publicCampus,campusMark} from '@/lib/campus';

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const query=await searchParams;
  const campus=await publicCampus();

  const handleDemoLogin = async (formData: FormData) => {
    'use server';
    if (!isDemoMode) throw new Error('Demo login tidak tersedia.');
    const role = formData.get('role') as UserRole;
    if (!['pelapor', 'tim_it', 'admin'].includes(role)) throw new Error('Role demo tidak valid.');
    (await cookies()).set(DEMO_COOKIE, role, { path: '/', maxAge: 60 * 60 * 24 * 7 });
    if (role === 'pelapor') redirect('/lapor/dashboard');
    else if (role === 'tim_it') redirect('/it/dashboard');
    else if (role === 'admin') redirect('/admin/dashboard');
  };

  return (
    <div className="flex min-h-screen w-full">
      <div className="hidden w-1/2 flex-col bg-[#064E3B] p-12 text-white lg:flex">
        <div className="mb-8">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/20 backdrop-blur-sm">
            <span className="text-3xl font-bold">{campusMark(campus.campus_name)}</span>
          </div>
        </div>
        <h1 className="mb-4 text-4xl font-bold leading-tight">
          Portal Pelaporan & Respons Insiden Keamanan Siber Kampus
        </h1>
        <p className="text-lg text-emerald-100">{campus.app_name} untuk sivitas akademika {campus.campus_name}</p>
        <div className="mt-12 rounded-xl bg-emerald-900/30 p-6">
          <h3 className="mb-2 text-sm font-semibold uppercase tracking-wider text-emerald-300">Fitur Utama</h3>
          <ul className="space-y-2 text-sm text-emerald-100">
            <li className="flex items-center gap-2">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
              Laporan insiden siber secara mudah
            </li>
            <li className="flex items-center gap-2">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
              Pantau status dan riwayat tiket
            </li>
            <li className="flex items-center gap-2">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
              Dashboard untuk Tim IT dan Admin
            </li>
          </ul>
        </div>
        <div className="mt-auto text-sm text-emerald-100">{campus.campus_name}</div>
      </div>
      
      <main tabIndex={-1} id="main" className="flex min-w-0 flex-1 items-center justify-center bg-[#F8FAFC] p-5 sm:p-8">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-emerald-600 text-white">
              <span className="font-bold">{campusMark(campus.campus_name)}</span>
            </div>
            <span className="text-lg font-semibold text-slate-900">{campus.app_name}</span>
          </div>
          
          <div className="mb-8 text-center lg:text-left">
            <h2 className="text-3xl font-bold text-slate-900">Masuk ke Akun Anda</h2>
            <p className="mt-2 text-slate-600">Masuk menggunakan email akun yang diundang administrator</p>
          </div>
          
          {query.reason === 'invalid-link' && <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-900">Tautan tidak valid, kedaluwarsa, atau sudah dipakai. Minta tautan baru melalui pemulihan sandi atau administrator.</p>}
          {!isDemoMode && <ActionForm action={loginAction} submitLabel="Masuk" className="mb-6">
            <label htmlFor="email" className="block text-sm font-medium text-slate-700">Email</label>
            <input id="email" name="email" type="email" required autoComplete="username" className="w-full rounded-lg border p-3"/>
            <label htmlFor="password" className="block text-sm font-medium text-slate-700">Sandi</label>
            <input id="password" name="password" type="password" required autoComplete="current-password" className="w-full rounded-lg border p-3"/>
            <Link href="/lupa-sandi" className="block text-sm text-emerald-700 underline">Lupa sandi?</Link>
          </ActionForm>}
          {isDemoMode && <div className="mb-6 grid gap-3">
            <p className="text-xs font-medium text-slate-500">Demo Login (Untuk Presentasi)</p>
            <form action={handleDemoLogin}>
              <input type="hidden" name="role" value="pelapor" />
              <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
                <div className="h-2 w-2 rounded-full bg-green-500" />
                Masuk sebagai Pelapor
              </button>
            </form>
            <form action={handleDemoLogin}>
              <input type="hidden" name="role" value="tim_it" />
              <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
                <div className="h-2 w-2 rounded-full bg-blue-500" />
                Masuk sebagai Tim IT
              </button>
            </form>
            <form action={handleDemoLogin}>
              <input type="hidden" name="role" value="admin" />
              <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
                <div className="h-2 w-2 rounded-full bg-red-500" />
                Masuk sebagai Admin
              </button>
            </form>
          </div>}
          
          <p className="text-center text-sm text-slate-600">
            Belum punya akun? <span className="font-medium text-emerald-600">Hubungi administrator kampus</span>
          </p>
          <p className="mt-4 text-center text-sm text-slate-600">{campus.campus_name}</p>
          {campus.support_contact&&<p className="mt-2 text-center text-sm">Bantuan: {campus.support_contact}</p>}
        </div>
      </main>
    </div>
  );
}
