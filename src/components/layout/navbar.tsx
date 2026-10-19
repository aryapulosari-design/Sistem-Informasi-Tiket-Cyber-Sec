import {Bell,LogOut,PanelLeft,ShieldCheck} from 'lucide-react';
import {auth} from '@/lib/supabase/client';
import {redirect} from 'next/navigation';
import type {CampusIdentity} from '@/lib/campus';
import Link from 'next/link';
import {MobileNavigation} from './sidebar';

export async function Navbar({title,role,unreadCount=0,campus}:{title:string;role:'pelapor'|'tim_it'|'admin';unreadCount?:number;campus:CampusIdentity}) {
  const profile=await auth.getProfile();
  async function logout(){'use server';await auth.signOut();redirect('/login');}
  return <header className="sticky top-0 z-40 border-b bg-white/95 backdrop-blur-md">
    <div className="flex min-h-20 items-center justify-between gap-3 px-4 sm:px-7">
      <div className="flex min-w-0 items-center gap-3"><MobileNavigation role={role}/><PanelLeft aria-hidden size={18} className="hidden shrink-0 text-muted-foreground lg:block"/><span aria-hidden className="hidden text-sm text-muted-foreground xl:block">Ruang kerja</span><span aria-hidden className="hidden text-border xl:block">/</span><div className="min-w-0"><p className="truncate text-sm font-medium">{title}</p><p className="mt-1 truncate text-xs text-muted-foreground lg:hidden">{campus.app_name}</p></div></div>
      <div className="flex shrink-0 items-center gap-2 sm:gap-4">
        <Link href="/notifikasi" aria-label={`Notifikasi, ${unreadCount} belum dibaca`} className="relative rounded-xl p-2.5 hover:bg-muted"><Bell size={19} strokeWidth={1.6}/>{unreadCount>0&&<span className="absolute -right-1 -top-0.5 min-w-4 rounded-full bg-foreground px-1 text-center text-[10px] text-white">{unreadCount>9?'9+':unreadCount}</span>}</Link>
        <div className="hidden h-7 border-l sm:block"/><div className="hidden items-center gap-3 md:flex"><span aria-hidden className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e5f1ff]"><ShieldCheck size={18} strokeWidth={1.5}/></span><div className="max-w-40"><p className="truncate text-xs font-medium">{profile?.full_name}</p><p className="mt-1 text-[11px] text-muted-foreground">{role==='pelapor'?'Pelapor':role==='tim_it'?'Tim IT':'Administrator'}</p></div></div>
        <form action={logout}><button aria-label="Keluar" className="inline-flex min-h-10 items-center gap-2 rounded-xl px-2 text-xs text-muted-foreground hover:bg-muted hover:text-foreground" type="submit"><LogOut size={17}/><span className="sr-only sm:not-sr-only">Keluar</span></button></form>
      </div>
    </div>
  </header>;
}
