import { redirect } from 'next/navigation';
import { Navbar } from '@/components/layout/navbar';
import { Sidebar } from '@/components/layout/sidebar';
import { getUnreadNotificationCount } from '@/lib/db/queries';
import { auth } from '@/lib/supabase/client';
import {ActiveRefresh} from '@/components/active-refresh';
import {campusSettings} from '@/lib/db/incidents';
import {ActivityPanel} from '@/components/layout/activity-panel';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const profile = await auth.getProfile();
  if (!profile) redirect('/login');

  const unreadCount = await getUnreadNotificationCount(profile.id);
  const campus=await campusSettings();

  return (
    <div className="flex min-h-screen w-full bg-white">
      <ActiveRefresh/>
      <Sidebar role={profile.role} appName={campus.app_name} campusName={campus.campus_name}/>
      
      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar
          title={getNavbarTitle(profile.role)}
          role={profile.role}
          unreadCount={unreadCount}
          campus={campus}
        />
        <div className="flex min-w-0 flex-1 flex-col 2xl:flex-row">
          <main tabIndex={-1} id="main" className="workspace-content min-w-0 flex-1 px-4 py-7 sm:px-7 sm:py-8 xl:px-9">{children}</main>
          <ActivityPanel userId={profile.id} role={profile.role} campus={campus}/>
        </div>
        <footer className="border-t px-4 py-4 text-xs text-muted-foreground break-words"><p>{campus.campus_name} · {campus.timezone}</p>{campus.support_contact&&<p>Bantuan: {campus.support_contact}</p>}{campus.service_hours&&<p>Jam layanan: {campus.service_hours}</p>}</footer>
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
