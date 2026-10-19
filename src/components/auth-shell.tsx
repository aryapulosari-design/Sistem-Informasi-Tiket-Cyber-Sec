import Link from 'next/link';
import {ShieldCheck} from 'lucide-react';

export function AuthShell({children}:{children:React.ReactNode}) {
  return <main tabIndex={-1} id="main" className="flex min-h-screen items-center justify-center bg-[#f7f7f9] p-5"><div className="w-full max-w-md rounded-[28px] bg-white p-6 sm:p-9"><Link href="/login" aria-label="Halaman masuk" className="mb-8 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#edecfe]"><ShieldCheck size={27} strokeWidth={1.5}/></Link><div className="space-y-5">{children}</div></div></main>;
}
