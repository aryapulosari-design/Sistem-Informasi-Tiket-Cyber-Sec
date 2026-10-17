import { redirect } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { auth } from '@/lib/supabase/client';
import { getTicketsByReporter } from '@/lib/db/queries';
import { formatDate } from '@/lib/utils';
import Link from 'next/link';

export default async function PelaporDashboard() {
  const profile = await auth.getProfile();
  if (!profile) redirect('/login');

  const { tickets } = await getTicketsByReporter(profile.id, 10);

  const totalDiproses = tickets.filter(t => t.status === 'Diproses').length;
  const totalSelesai = tickets.filter(t => t.status === 'Selesai').length;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Halo, {profile.full_name.split(' ')[0]} 👋
          </h1>
          <p className="text-slate-500 mt-1 text-sm">Pantau status laporan insiden keamanan siber Anda</p>
        </div>
        <Link
          href="/lapor/buat"
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 transition-colors shadow-sm"
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Buat Laporan
        </Link>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Total Laporan</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">{tickets.length}</p>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
          <p className="text-xs font-medium text-amber-700 uppercase tracking-wide">Sedang Diproses</p>
          <p className="mt-2 text-3xl font-bold text-amber-900">{totalDiproses}</p>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
          <p className="text-xs font-medium text-emerald-700 uppercase tracking-wide">Selesai</p>
          <p className="mt-2 text-3xl font-bold text-emerald-900">{totalSelesai}</p>
        </div>
      </div>

      {/* Ticket list */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Laporan Saya</CardTitle>
        </CardHeader>
        <CardContent>
          {tickets.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="mb-4 rounded-full bg-slate-100 p-5">
                <svg className="h-8 w-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="font-semibold text-slate-800">Belum Ada Laporan</h3>
              <p className="mt-1 text-sm text-slate-500">Buat laporan pertama Anda jika ada insiden yang perlu dilaporkan.</p>
              <Link
                href="/lapor/buat"
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 transition-colors"
              >
                Buat Laporan Pertama
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {tickets.map((ticket) => (
                <Link key={ticket.id} href={`/lapor/tiket/${ticket.id}`}>
                  <div className="group rounded-xl border border-slate-200 bg-white p-4 hover:border-emerald-300 hover:shadow-sm transition-all cursor-pointer">
                    {/* Stepper */}
                    <div className="mb-3 flex items-center gap-0">
                      {(['Diterima', 'Diproses', 'Selesai'] as const).map((step, idx) => {
                        const steps = ['Diterima', 'Diproses', 'Selesai'];
                        const currentIdx = steps.indexOf(ticket.status);
                        const isDone = idx <= currentIdx;
                        return (
                          <div key={step} className="flex items-center">
                            <div className={`flex items-center gap-1.5 ${isDone ? 'text-emerald-600' : 'text-slate-300'}`}>
                              <div className={`h-2 w-2 rounded-full ${isDone ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                              <span className="text-xs font-medium">{step}</span>
                            </div>
                            {idx < 2 && (
                              <div className={`mx-2 h-px w-8 ${idx < currentIdx ? 'bg-emerald-400' : 'bg-slate-200'}`} />
                            )}
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-mono text-xs font-semibold text-slate-400">{ticket.ticket_number}</span>
                          <Badge value={ticket.status}>{ticket.status}</Badge>
                        </div>
                        <h3 className="font-semibold text-slate-900 text-sm truncate">{ticket.title}</h3>
                        <p className="text-xs text-slate-500 mt-0.5">{ticket.category} · {formatDate(ticket.created_at)}</p>
                      </div>
                      <svg className="h-4 w-4 text-slate-300 group-hover:text-emerald-500 flex-shrink-0 mt-1 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
