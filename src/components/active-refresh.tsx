'use client';
import {useEffect} from 'react';
import {useRouter,usePathname} from 'next/navigation';
export function ActiveRefresh() {
 const router=useRouter(),path=usePathname();
 useEffect(()=>{
  if(!/^\/(?:notifikasi|(?:lapor|it|admin)\/dashboard|(?:lapor|it)\/tiket\/)/.test(path))return;
  const refresh=()=>{if(document.visibilityState==='visible'&&document.hasFocus())router.refresh();};
  const timer=setInterval(refresh,60000);window.addEventListener('focus',refresh);
  return ()=>{clearInterval(timer);window.removeEventListener('focus',refresh);};
 },[router,path]);
 return null;
}
