'use client';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {cn} from '@/lib/utils';
const links={tim_it:[['Antrean tiket','/it/dashboard']],admin:[['Antrean tiket','/admin/dashboard'],['Ringkasan','/admin/statistik'],['Audit','/admin/audit-log'],['Pengguna','/admin/pengguna'],['Pengaturan','/admin/pengaturan']]};
export function Sidebar({role,appName,campusName}:{role:'tim_it'|'admin';appName:string;campusName:string}) {
 const path=usePathname();return <aside className="hidden w-60 shrink-0 flex-col border-r bg-white lg:flex"><div className="border-b p-5 space-y-1"><p className="font-bold break-words">{appName}</p><p className="text-xs text-slate-500 break-words">{campusName}</p></div><nav aria-label="Navigasi utama" className="space-y-2 p-3">{links[role].map(([label,href])=><Link key={href} href={href} aria-current={path===href?'page':undefined} className={cn('block rounded p-3 text-sm',path===href?'bg-emerald-50 font-semibold text-emerald-800':'text-slate-700 hover:bg-slate-50')}>{label}</Link>)}</nav></aside>;
}
