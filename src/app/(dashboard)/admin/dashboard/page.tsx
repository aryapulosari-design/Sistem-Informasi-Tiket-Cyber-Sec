import { redirect } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { auth } from '@/lib/supabase/client';
import { getAllTickets, getDashboardStats } from '@/lib/db/queries';
import { formatDate } from '@/lib/utils';
import { cn } from '@/lib/utils';

export default async function AdminDashboard() {
  const profile = await auth.getProfile();
  if (!profile) redirect('/login');
  if (profile.role !== 'admin') redirect('/it/dashboard');

  const stats = await getDashboardStats();
  const { tickets } = await getAllTickets();
  const unhandledTickets = tickets.filter(t => t.status === 'Diterima' && !t.assigned_to);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Dashboard Admin</h1>
        <p className="text-slate-600 mt-1">Monitoring dan analisis insiden keamanan siber kampus</p>
      </div>

      {/* Charts - Using CSS placeholders for demo */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Insiden per Kategori</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-700 opacity-80" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Distribusi Urgensi</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full rounded-lg bg-gradient-to-br from-emerald-500 to-emerald-700 opacity-80" />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Tren Laporan per Minggu</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 w-full rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-700 opacity-80" />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Tiket Belum Ditangani</CardTitle>
          <p className="text-slate-600">Tiket dengan status "Diterima" yang belum ditugaskan</p>
        </CardHeader>
        <CardContent>
          {unhandledTickets.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="mb-4 rounded-full bg-emerald-50 p-4">
                <svg className="h-8 w-8 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-slate-900">Semua Tiket Sudah Ditangani</h3>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-yellow-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">No. Tiket</th>
                    <th className="px-4 py-3">Judul</th>
                    <th className="px-4 py-3">Pelapor</th>
                    <th className="px-4 py-3">Kategori</th>
                    <th className="px-4 py-3">Urgensi</th>
                    <th className="px-4 py-3">Tanggal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {unhandledTickets.map((ticket) => (
                    <tr key={ticket.id} className="bg-yellow-50/30">
                      <td className="px-4 py-3 font-mono text-emerald-600">{ticket.ticket_number}</td>
                      <td className="px-4 py-3 font-medium text-slate-900">{ticket.title}</td>
                      <td className="px-4 py-3">{ticket.reporter?.full_name || '-'}</td>
                      <td className="px-4 py-3">{ticket.category}</td>
                      <td className="px-4 py-3">
                        <span className={cn(
                          'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold',
                          ticket.urgency === 'Kritis' ? 'bg-red-50 text-red-700' : 'bg-slate-100 text-slate-700'
                        )}>
                          {ticket.urgency}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-500">{formatDate(ticket.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
