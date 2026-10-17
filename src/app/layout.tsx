import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { cn } from '../lib/utils';

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });
const jetBrainsMono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono' });

export const metadata: Metadata = {
  title: 'UIN CSIRT Ticketing',
  description: 'Sistem Pelaporan Insiden Keamanan Siber UIN Malang',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className={cn('min-h-screen bg-[#F8FAFC] font-sans antialiased', inter.variable, jetBrainsMono.variable)}>
        {children}
      </body>
    </html>
  );
}
