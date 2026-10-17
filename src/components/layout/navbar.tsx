import { Bell, LogOut } from 'lucide-react';
import { getInitials } from '../../lib/utils';
import { auth } from '../../lib/supabase/client';
import { redirect } from 'next/navigation';
import Link from 'next/link';

interface NavbarProps {
  title: string;
  role: 'pelapor' | 'tim_it' | 'admin';
  unreadCount?: number;
}

export async function Navbar({ title, role, unreadCount = 0 }: NavbarProps) {
  const profile = await auth.getProfile();

  const handleLogout = async () => {
    'use server';
    await auth.signOut();
    redirect('/login');
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white">
      <div className="flex h-16 items-center justify-between px-6">
        {/* Left: logo (only shown when no sidebar) */}
        <div className="flex items-center gap-3">
          {role === 'pelapor' && (
            <>
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-emerald-600 text-white text-xs font-bold">
                UIN
              </div>
              <span className="hidden text-sm font-semibold text-slate-900 md:inline-block">CSIRT Ticketing</span>
            </>
          )}
          <h1 className="text-base font-semibold text-slate-900">{title}</h1>
        </div>

        <div className="flex items-center gap-3">
          {/* Notification bell for pelapor */}
          {(
            <Link href="/notifikasi" aria-label={`Notifikasi, ${unreadCount} belum dibaca`} className="relative p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors">
              <Bell size={20} />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Link>
          )}

          {/* User info */}
          <div className="flex items-center gap-3">
            <div className="hidden text-right md:block">
              <div className="text-sm font-medium text-slate-900">{profile?.full_name}</div>
              <div className="text-xs text-slate-500">
                {role === 'pelapor' ? 'Pelapor' : role === 'tim_it' ? 'Tim IT' : 'Admin'}
              </div>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-700">
              {profile ? getInitials(profile.full_name) : '?'}
            </div>

            <form action={handleLogout}>
              <button
                type="submit"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors"
              >
                <LogOut size={14} />
                Keluar
              </button>
            </form>
          </div>
        </div>
      </div>
    </header>
  );
}
