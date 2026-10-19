import Link from 'next/link';
import {Ticket} from 'lucide-react';
export default function NotFound(){return <div className="surface space-y-4"><span aria-hidden className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#edecfe]"><Ticket size={24} strokeWidth={1.5}/></span><h1>Tiket tidak tersedia</h1><p className="text-sm text-muted-foreground">Tiket tidak ditemukan atau Anda tidak memiliki akses.</p><Link className="primary-link" href="/">Kembali ke beranda</Link></div>;}
