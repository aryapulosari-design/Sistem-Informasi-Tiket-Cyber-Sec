import Link from 'next/link';
import {ShieldCheck} from 'lucide-react';

export function AuthShell({children}:{children:React.ReactNode}) {
  return <main tabIndex={-1} id="main" className="flex min-h-screen min-h-svh items-center justify-center bg-[#f8f8fb] p-4 sm:p-8">
    <div className="surface w-full max-w-[29rem] px-5 py-7 sm:p-9">
      <Link href="/login" aria-label="Halaman masuk" className="auth-mark mb-6 size-12 hover:bg-[#e4dff9]">
        <ShieldCheck aria-hidden size={25} strokeWidth={1.75}/>
      </Link>
      <div className="space-y-4">{children}</div>
    </div>
  </main>;
}
