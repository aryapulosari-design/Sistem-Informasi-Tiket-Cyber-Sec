import type { Metadata } from 'next';
import './globals.css';
import { cn } from '../lib/utils';


export const metadata: Metadata = {
  title: 'UIN CSIRT Ticketing',
  description: 'Sistem Pelaporan Insiden Keamanan Siber UIN Maulana Malik Ibrahim',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className={cn('min-h-screen bg-[#F8FAFC] font-sans antialiased')}>
        {children}
      </body>
    </html>
  );
}
