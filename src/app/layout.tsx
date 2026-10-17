import type { Metadata } from 'next';
import './globals.css';
import { cn } from '../lib/utils';
import {publicCampus} from '@/lib/campus';


export async function generateMetadata():Promise<Metadata>{const campus=await publicCampus();return {title:`${campus.app_name} — ${campus.campus_name}`,description:`Layanan pelaporan insiden keamanan siber ${campus.campus_name}`};}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className={cn('min-h-screen bg-[#F8FAFC] font-sans antialiased')}>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-white focus:p-3">Lewati ke konten utama</a>
        {children}
      </body>
    </html>
  );
}
