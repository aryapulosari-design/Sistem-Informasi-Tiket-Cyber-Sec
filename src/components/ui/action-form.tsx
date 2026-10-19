'use client';
import { createContext, useContext, useState, useRef, useSyncExternalStore, type FormEvent, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import type { ActionResult } from '@/lib/errors';
const subscribe=()=>()=>{};
const clientReady=()=>true;
const serverReady=()=>false;
const FieldErrors=createContext<Record<string,string>>({});
export function FieldError({name}:{name:string}) {
  const message=useContext(FieldErrors)[name];
  return <p id={`${name}-error`} hidden={!message} className="text-sm text-red-800">{message}</p>;
}

export function ActionForm({ action, children, submitLabel, className = '', confirmMessage,resetAfterSuccess=false }: {
  action: (data: FormData) => Promise<ActionResult>; children: ReactNode; submitLabel: string; className?: string; confirmMessage?: string;resetAfterSuccess?:boolean;
}) {
  const [pending,setPending]=useState(false);
  const hydrated=useSyncExternalStore(subscribe,clientReady,serverReady);
  const requestKey=useRef<string|null>(null);
  const router=useRouter();
  const [result,setResult]=useState<ActionResult | null>(null);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if(pending || (confirmMessage && !window.confirm(confirmMessage))) return;
    const form=event.currentTarget;
    const data=new FormData(form);
    if(data.has('request_key')) {
      requestKey.current ||= String(data.get('request_key'));
      data.set('request_key',requestKey.current);
    }
    setPending(true);setResult(null);
    let navigating=false;
    try {
      const response=await action(data);
      if(response.ok&&!response.redirectTo) {requestKey.current=crypto.randomUUID();if(resetAfterSuccess)form.reset();}
      if(response.ok && response.redirectTo) {
        if(!response.redirectTo.startsWith('/') || response.redirectTo.startsWith('//') || response.redirectTo.includes('\\')) throw new Error('Invalid redirect');
        // Full navigation drops any prefetched page belonging to the prior session.
        navigating=true;window.location.assign(response.redirectTo);
      } else {setResult(response);if(response.ok)router.refresh();}
    }
    catch { setResult({ok:false,message:'Tindakan tidak dapat diselesaikan. Periksa koneksi lalu coba lagi.'}); }
    finally {if(!navigating)setPending(false);}
  }
  return <form method="post" onSubmit={submit} className={`space-y-4 ${className}`} aria-busy={pending}>
    {result && <div role={result.ok?'status':'alert'} className={`rounded-lg p-3 text-sm ${result.ok?'bg-emerald-50 text-emerald-900':'bg-red-50 text-red-900'}`}>
      {result.message}
      {result.fields && <ul>{Object.entries(result.fields).map(([field,text])=><li key={field}><a href={`#${field}`} className="underline">{text}</a></li>)}</ul>}
    </div>}
    <FieldErrors.Provider value={result?.fields||{}}><fieldset disabled={pending} className="space-y-4 min-w-0">{children}</fieldset></FieldErrors.Provider>
    <button type="submit" disabled={pending||!hydrated} className="min-h-11 max-w-full rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50">{pending?'Memproses…':submitLabel}</button>
  </form>;
}
