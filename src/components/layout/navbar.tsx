import {Bell,LogOut} from 'lucide-react';
import {auth} from '@/lib/supabase/client';
import {redirect} from 'next/navigation';
import {campusMark,type CampusIdentity} from '@/lib/campus';
import Link from 'next/link';
export async function Navbar({title,role,unreadCount=0,campus}:{title:string;role:'pelapor'|'tim_it'|'admin';unreadCount?:number;campus:CampusIdentity}) {
 const profile=await auth.getProfile();
 async function logout(){'use server';await auth.signOut();redirect('/login');}
 return <header className="sticky top-0 z-40 border-b bg-white">
 <div className="flex h-16 items-center justify-between gap-2 px-3 sm:px-6"><div className="flex min-w-0 items-center gap-2"><span aria-hidden className="flex h-8 w-8 shrink-0 items-center justify-center rounded bg-emerald-700 text-xs font-bold text-white">{campusMark(campus.campus_name)}</span><div className="min-w-0"><p className="truncate max-w-36 sm:max-w-none text-sm font-semibold">{campus.app_name}</p><h1 className="hidden text-xs text-slate-500 sm:block">{title}</h1></div></div>
 <div className="flex shrink-0 items-center gap-2"><Link href="/notifikasi" aria-label={`Notifikasi, ${unreadCount} belum dibaca`} className="relative rounded-lg p-2 text-slate-600 hover:bg-slate-100"><Bell size={20}/>{unreadCount>0&&<span className="absolute right-0 top-0 rounded-full bg-red-600 px-1 text-[10px] text-white">{unreadCount>9?'9+':unreadCount}</span>}</Link><div className="hidden text-right md:block"><p className="text-sm">{profile?.full_name}</p><p className="text-xs text-slate-500">{role==='pelapor'?'Pelapor':role==='tim_it'?'Tim IT':'Admin'}</p></div><form action={logout}><button className="inline-flex items-center gap-1 rounded border p-2 text-xs" type="submit"><LogOut size={16}/><span className="sr-only sm:not-sr-only">Keluar</span></button></form></div></div>
 </header>;
}
