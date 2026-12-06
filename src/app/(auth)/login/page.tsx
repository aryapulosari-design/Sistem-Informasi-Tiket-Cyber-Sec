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
    <div className="flex min-h-screen min-h-svh w-full bg-[#f8f8fb]">
      <section className="auth-hero relative m-4 hidden w-[46%] shrink-0 flex-col overflow-hidden rounded-[28px] border border-[#ded8f5] p-9 text-foreground lg:flex xl:p-12">
        <div className="flex items-center gap-3"><span className="auth-mark size-11 bg-white/80"><ShieldCheck aria-hidden size={24} strokeWidth={1.75}/></span><span className="text-sm font-bold">{campus.app_name}</span></div>
        <div className="my-auto py-12"><p className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-[#50437b]">Bersama menjaga ruang digital</p><h1 className="max-w-xl text-pretty text-4xl font-bold leading-[1.13] tracking-tight xl:text-5xl">Portal Pelaporan & Respons Insiden Keamanan Siber Kampus</h1><p className="mt-5 max-w-md text-base leading-relaxed text-[#565068]">{campus.app_name} untuk sivitas akademika {campus.campus_name}</p>
        <div className="mt-9 max-w-md rounded-2xl border border-white/80 bg-white/75 p-5 shadow-sm xl:p-6"><div className="flex items-center justify-between gap-3"><span className="text-sm font-bold">Satu portal, penanganan terarah.</span><ArrowUpRight aria-hidden size={18} className="shrink-0 text-[#50437b]"/></div><ul className="mt-5 space-y-3.5 text-sm text-[#535063]">{['Laporan insiden siber secara mudah','Pantau status dan riwayat tiket','Dashboard untuk Tim IT dan Admin'].map(text=><li key={text} className="flex items-center gap-3"><CheckCheck aria-hidden size={17} className="shrink-0 text-[#50437b]"/>{text}</li>)}</ul></div></div>
        <p className="border-t border-[#d8d1ef] pt-4 text-xs font-medium text-[#565068]">{campus.campus_name}</p>
      </section>

      <main tabIndex={-1} id="main" className="flex min-w-0 flex-1 items-center justify-center p-4 sm:p-8">
        <div className="surface w-full max-w-[29rem] px-5 py-7 sm:p-9">
          <div className="mb-7 flex items-center gap-3 lg:hidden">
            <div className="auth-mark size-10">
              <span className="text-xs font-bold">{campusMark(campus.campus_name)}</span>
            </div>
            <span className="break-words text-sm font-bold text-foreground">{campus.app_name}</span>
          </div>
          
          <div className="mb-6">
            <h2 className="text-pretty text-[1.75rem] font-bold leading-tight tracking-tight text-foreground sm:text-3xl">Masuk ke Akun Anda</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Masuk menggunakan email akun yang diundang administrator</p>
          </div>
          
          {query.reason === 'invalid-link' && <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm leading-relaxed text-red-900">Tautan tidak valid, kedaluwarsa, atau sudah dipakai. Minta tautan baru melalui pemulihan sandi atau administrator.</p>}
          {!isDemoMode && <ActionForm action={loginAction} submitLabel="Masuk" className="auth-form">
            <label htmlFor="email" className="block">Email</label>
            <input id="email" name="email" type="email" required autoComplete="username" className="block w-full"/>
            <label htmlFor="password" className="block">Sandi</label>
            <input id="password" name="password" type="password" required autoComplete="current-password" className="block w-full"/>
            <Link href="/lupa-sandi" className="text-link ml-auto flex min-h-8 w-fit items-center text-sm">Lupa sandi?</Link>
          </ActionForm>}
          {isDemoMode && <div className="mb-6 grid gap-3">
            <p className="text-xs font-medium text-muted-foreground">Demo Login (Untuk Presentasi)</p>
            <form action={handleDemoLogin}>
              <input type="hidden" name="role" value="pelapor" />
              <button type="submit" className="secondary-link w-full">
                <div className="h-2 w-2 rounded-full bg-green-500" />
                Masuk sebagai Pelapor
              </button>
            </form>
            <form action={handleDemoLogin}>
              <input type="hidden" name="role" value="tim_it" />
              <button type="submit" className="secondary-link w-full">
                <div className="h-2 w-2 rounded-full bg-blue-500" />
                Masuk sebagai Tim IT
              </button>
            </form>
            <form action={handleDemoLogin}>
              <input type="hidden" name="role" value="admin" />
              <button type="submit" className="secondary-link w-full">
                <div className="h-2 w-2 rounded-full bg-red-500" />
                Masuk sebagai Admin
              </button>
            </form>
          </div>}
          
          <div className="mt-6 border-t pt-5 text-center">
            <p className="text-sm leading-relaxed text-muted-foreground">
              Belum punya akun? <span className="font-semibold text-foreground">Hubungi administrator kampus</span>
            </p>
            <p className="mt-3 text-xs text-muted-foreground">{campus.campus_name}</p>
            {campus.support_contact&&<p className="mt-2 break-words text-sm">Bantuan: {campus.support_contact}</p>}
          </div>
        </div>
      </main>
    </div>
  );
}
