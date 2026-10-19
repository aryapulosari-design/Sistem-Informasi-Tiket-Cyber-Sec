'use client';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {BarChart3, Bell, ClipboardList, FilePlus2, History, LayoutDashboard, Menu, Settings2, ShieldCheck, Users} from 'lucide-react';
import {cn} from '@/lib/utils';
import type {UserRole} from '@/types';

function NavigationLinks({role}:{role:UserRole}) {
  const path=usePathname();
  const home=role==='admin'?'/admin/dashboard':role==='tim_it'?'/it/dashboard':'/lapor/dashboard';
  const groups=[
    {label:'Ruang kerja',items:[
      {label:role==='pelapor'?'Laporan saya':'Antrean tiket',href:home,icon:LayoutDashboard},
      ...(role==='pelapor'?[]:[{label:'Laporan saya',href:'/lapor/dashboard',icon:ClipboardList}]),
      {label:'Buat laporan',href:'/lapor/buat',icon:FilePlus2},
      {label:'Notifikasi',href:'/notifikasi',icon:Bell},
    ]},
    ...(role==='admin'?[{label:'Administrasi',items:[
      {label:'Ringkasan',href:'/admin/statistik',icon:BarChart3},
      {label:'Pengguna',href:'/admin/pengguna',icon:Users},
      {label:'Audit',href:'/admin/audit-log',icon:History},
      {label:'Pengaturan',href:'/admin/pengaturan',icon:Settings2},
    ]}]:[]),
  ];
  return <>{groups.map(group=><div key={group.label} className="mb-7"><p className="mb-3 px-3 text-xs text-muted-foreground">{group.label}</p><div className="space-y-1">{group.items.map(({label,href,icon:Icon})=><Link key={href} href={href} aria-current={path===href?'page':undefined} onClick={e=>e.currentTarget.closest('details')?.removeAttribute('open')} className={cn('flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors',path===href?'bg-[#f0f0f3] font-semibold text-foreground':'text-[#60606b] hover:bg-[#f7f7f9] hover:text-foreground')}><Icon size={18} strokeWidth={1.6}/>{label}</Link>)}</div></div>)}</>;
}

export function MobileNavigation({role}:{role:UserRole}) {
  return <details className="mobile-navigation relative lg:hidden"><summary aria-label="Menu navigasi" className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-xl hover:bg-muted"><Menu size={20}/></summary><nav aria-label="Navigasi mobile" className="absolute left-0 top-12 z-50 max-h-[75vh] w-[min(19rem,calc(100vw-2rem))] overflow-y-auto rounded-2xl border bg-white p-4 shadow-lg"><NavigationLinks role={role}/></nav></details>;
}

export function Sidebar({role,appName,campusName}:{role:UserRole;appName:string;campusName:string}) {
  return <aside className="sticky top-0 hidden h-screen w-56 shrink-0 flex-col overflow-y-auto border-r bg-white px-4 py-7 lg:flex xl:w-60">
    <Link href={role==='admin'?'/admin/dashboard':role==='tim_it'?'/it/dashboard':'/lapor/dashboard'} className="mb-10 flex items-center gap-3 px-2"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#edecfe]"><ShieldCheck size={23} strokeWidth={1.5}/></span><span className="min-w-0"><span className="block break-words text-sm font-semibold">{appName}</span><span className="mt-1 block text-xs text-muted-foreground">Portal insiden siber</span></span></Link>
    <nav aria-label="Navigasi utama"><NavigationLinks role={role}/></nav>
    <div className="mt-auto rounded-2xl bg-muted p-4"><ShieldCheck size={20} className="mb-3"/><p className="text-xs font-medium">Keamanan dimulai bersama.</p><p className="mt-2 break-words text-xs leading-relaxed text-muted-foreground">{campusName}</p></div>
  </aside>;
}
