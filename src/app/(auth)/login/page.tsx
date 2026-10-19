import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { DEMO_COOKIE, isDemoMode } from '@/lib/supabase/client';
import type { UserRole } from '@/types';
import { ActionForm } from '@/components/ui/action-form';
import { loginAction } from '@/app/actions/auth';
import Link from 'next/link';
import {publicCampus,campusMark} from '@/lib/campus';
import {ShieldCheck,CheckCheck,ArrowUpRight} from 'lucide-react';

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
      <section className="relative m-5 hidden w-[46%] flex-col overflow-hidden rounded-[32px] bg-[#edecfe] p-10 text-foreground lg:flex xl:p-14">
        <div className="flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/70"><ShieldCheck size={26} strokeWidth={1.5}/></span><span className="text-sm font-semibold">{campus.app_name}</span></div>
        <div className="my-auto py-12"><p className="mb-5 text-xs font-medium uppercase tracking-[0.2em] text-[#656078]">Bersama menjaga ruang digital</p><h1 className="max-w-xl text-4xl font-semibold leading-tight tracking-tight xl:text-5xl">Portal Pelaporan & Respons Insiden Keamanan Siber Kampus</h1><p className="mt-6 max-w-md text-sm leading-relaxed text-[#656078]">{campus.app_name} untuk sivitas akademika {campus.campus_name}</p>
        <div className="mt-10 rounded-3xl bg-white/70 p-6"><div className="flex items-center justify-between"><span className="text-sm font-semibold">Satu portal, penanganan terarah.</span><ArrowUpRight size={18}/></div><ul className="mt-6 space-y-4 text-sm text-[#535063]">{['Laporan insiden siber secara mudah','Pantau status dan riwayat tiket','Dashboard untuk Tim IT dan Admin'].map(text=><li key={text} className="flex items-center gap-3"><CheckCheck size={17} className="shrink-0"/>{text}</li>)}</ul></div></div>
        <p className="text-xs text-[#656078]">{campus.campus_name}</p>
      </section>

      <main tabIndex={-1} id="main" className="flex min-w-0 flex-1 items-center justify-center bg-white p-5 sm:p-8">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#edecfe] text-foreground">
              <span className="font-bold">{campusMark(campus.campus_name)}</span>
            </div>
            <span className="text-lg font-semibold text-foreground">{campus.app_name}</span>
          </div>
          
          <div className="mb-8 text-center lg:text-left">
            <h2 className="text-3xl font-semibold tracking-tight text-foreground">Masuk ke Akun Anda</h2>
            <p className="mt-2 text-muted-foreground">Masuk menggunakan email akun yang diundang administrator</p>
          </div>
          
          {query.reason === 'invalid-link' && <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-900">Tautan tidak valid, kedaluwarsa, atau sudah dipakai. Minta tautan baru melalui pemulihan sandi atau administrator.</p>}
          {!isDemoMode && <ActionForm action={loginAction} submitLabel="Masuk" className="mb-6">
            <label htmlFor="email" className="block text-sm font-medium text-[#474750]">Email</label>
            <input id="email" name="email" type="email" required autoComplete="username" className="w-full rounded-lg border p-3"/>
            <label htmlFor="password" className="block text-sm font-medium text-[#474750]">Sandi</label>
            <input id="password" name="password" type="password" required autoComplete="current-password" className="w-full rounded-lg border p-3"/>
            <Link href="/lupa-sandi" className="block text-sm text-foreground underline">Lupa sandi?</Link>
          </ActionForm>}
          {isDemoMode && <div className="mb-6 grid gap-3">
            <p className="text-xs font-medium text-muted-foreground">Demo Login (Untuk Presentasi)</p>
            <form action={handleDemoLogin}>
              <input type="hidden" name="role" value="pelapor" />
              <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-[#474750] hover:bg-slate-50">
                <div className="h-2 w-2 rounded-full bg-green-500" />
                Masuk sebagai Pelapor
              </button>
            </form>
            <form action={handleDemoLogin}>
              <input type="hidden" name="role" value="tim_it" />
              <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-[#474750] hover:bg-slate-50">
                <div className="h-2 w-2 rounded-full bg-blue-500" />
                Masuk sebagai Tim IT
              </button>
            </form>
            <form action={handleDemoLogin}>
              <input type="hidden" name="role" value="admin" />
              <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-[#474750] hover:bg-slate-50">
                <div className="h-2 w-2 rounded-full bg-red-500" />
                Masuk sebagai Admin
              </button>
            </form>
          </div>}
          
          <p className="text-center text-sm text-muted-foreground">
            Belum punya akun? <span className="font-medium text-foreground">Hubungi administrator kampus</span>
          </p>
          <p className="mt-4 text-center text-sm text-muted-foreground">{campus.campus_name}</p>
          {campus.support_contact&&<p className="mt-2 text-center text-sm">Bantuan: {campus.support_contact}</p>}
        </div>
      </main>
    </div>
  );
}
