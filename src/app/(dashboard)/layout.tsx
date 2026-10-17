import { redirect } from 'next/navigation';
import { Navbar } from '@/components/layout/navbar';
import { Sidebar } from '@/components/layout/sidebar';
import { getUnreadNotificationCount } from '@/lib/db/queries';
import { auth } from '@/lib/supabase/client';
import {ActiveRefresh} from '@/components/active-refresh';
import {campusSettings} from '@/lib/db/incidents';
import Link from 'next/link';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const profile = await auth.getProfile();
  if (!profile) redirect('/login');

  const unreadCount = await getUnreadNotificationCount(profile.id);
  const campus=await campusSettings();
  const home=profile.role==='pelapor'?'/lapor/dashboard':profile.role==='admin'?'/admin/dashboard':'/it/dashboard';

  return (
    <div className="flex min-h-screen w-full">
      <ActiveRefresh/>
      {(profile.role === 'tim_it' || profile.role === 'admin') && <Sidebar role={profile.role} appName={campus.app_name} campusName={campus.campus_name}/>}
      
      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar
          title={getNavbarTitle(profile.role)}
          role={profile.role}
          unreadCount={unreadCount}
          campus={campus}
        />
        <nav aria-label="Navigasi cepat" className="flex flex-wrap gap-3 border-b bg-white px-4 py-3 text-sm"><Link className="underline" href={home}>Dashboard</Link><Link className="underline" href="/lapor/dashboard">Laporan saya</Link><Link className="underline" href="/lapor/buat">Buat laporan</Link>{profile.role==='admin'&&<><Link className="underline" href="/admin/pengguna">Pengguna</Link><Link className="underline" href="/admin/pengaturan">Pengaturan</Link><Link className="underline" href="/admin/statistik">Ringkasan</Link><Link className="underline" href="/admin/audit-log">Audit</Link></>}</nav>
        <main tabIndex={-1} id="main" className="min-w-0 flex-1 p-4 sm:p-6">{children}</main>
        <footer className="border-t px-4 py-4 text-xs text-slate-600 break-words"><p>{campus.campus_name} · {campus.timezone}</p>{campus.support_contact&&<p>Bantuan: {campus.support_contact}</p>}{campus.service_hours&&<p>Jam layanan: {campus.service_hours}</p>}</footer>
      </div>
    </div>
  );
}

function getNavbarTitle(role: string) {
  switch (role) {
    case 'pelapor': return 'Dashboard Pelapor';
    case 'tim_it': return 'Dashboard Tim IT';
    case 'admin': return 'Dashboard Admin';
    default: return 'Dashboard';
  }
}
