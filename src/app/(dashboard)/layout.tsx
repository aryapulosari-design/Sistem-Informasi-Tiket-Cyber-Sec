import { redirect } from 'next/navigation';
import { Navbar } from '@/components/layout/navbar';
import { Sidebar } from '@/components/layout/sidebar';
import { getUnreadNotificationCount } from '@/lib/db/queries';
import { auth } from '@/lib/supabase/client';
import {ActiveRefresh} from '@/components/active-refresh';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const profile = await auth.getProfile();
  if (!profile) redirect('/login');

  const unreadCount = await getUnreadNotificationCount(profile.id);

  return (
    <div className="flex min-h-screen w-full">
      <ActiveRefresh/>
      {(profile.role === 'tim_it' || profile.role === 'admin') && <Sidebar role={profile.role} />}
      
      <div className="flex flex-1 flex-col">
        <Navbar
          title={getNavbarTitle(profile.role)}
          role={profile.role}
          unreadCount={unreadCount}
        />
        <main className="flex-1 p-6">{children}</main>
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
