'use client';

import { LayoutDashboard, AlertCircle, BarChart3, FileText, Clock } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '../../lib/utils';

interface SidebarProps {
  role: 'tim_it' | 'admin';
}

const sidebarItems = {
  tim_it: [
    { name: 'Dashboard', icon: LayoutDashboard, href: '/it/dashboard' },
    { name: 'Semua Tiket', icon: FileText, href: '/it/dashboard' },
    { name: 'Belum Ditangani', icon: AlertCircle, href: '/it/dashboard?filter=waiting' },
  ],
  admin: [
    { name: 'Dashboard', icon: LayoutDashboard, href: '/admin/dashboard' },
    { name: 'Statistik', icon: BarChart3, href: '/admin/statistik' },
    { name: 'Audit Log', icon: Clock, href: '/admin/audit-log' },
    { name: 'Pengguna', icon: FileText, href: '/admin/pengguna' },
  ]
};

export function Sidebar({ role }: SidebarProps) {
  const pathname = usePathname();
  const items = sidebarItems[role];

  return (
    <aside className="hidden w-64 flex-col border-r border-slate-200 bg-white lg:flex">
      <div className="flex items-center gap-3 border-b border-slate-200 px-6 py-5">
        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-emerald-600 text-white text-xs font-bold flex-shrink-0">
          UIN
        </div>
        <div>
          <p className="text-sm font-bold text-slate-900">CSIRT Ticketing</p>
          <p className="text-xs text-slate-500">{role === 'tim_it' ? 'Tim Keamanan Siber' : 'Pimpinan Unit IT'}</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 p-3">
        {items.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              )}
            >
              <item.icon size={18} />
              {item.name}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
