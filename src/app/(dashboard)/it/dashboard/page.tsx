import { redirect } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { auth } from '@/lib/supabase/client';
import { getAllTickets, getDashboardStats } from '@/lib/db/queries';
import { formatDate } from '@/lib/utils';
import Link from 'next/link';

export default async function ItDashboard({ searchParams }: { searchParams: Promise<{ status?: string; search?: string }> }) {
  const profile = await auth.getProfile();
  if (!profile) redirect('/login');
  if (profile.role !== 'tim_it' && profile.role !== 'admin') redirect('/lapor/dashboard');

  const stats = await getDashboardStats();
  const { tickets } = await getAllTickets({ status: (await searchParams)?.status, search: (await searchParams)?.search });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Dashboard Tim IT</h1>
        <p className="text-slate-600 mt-1">Kelola dan tangani laporan insiden keamanan siber</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard title="Total Tiket Masuk" value={stats.total.toString()} />
        <MetricCard title="Menunggu Triage" value={stats.waiting.toString()} status="Diterima" />
        <MetricCard title="Sedang Diproses" value={stats.processing.toString()} status="Diproses" />
        <MetricCard title="Insiden Kritis" value={stats.critical.toString()} urgent />
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Cari</label>
              <input type="text" placeholder="No. Tiket atau Judul" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Status</label>
              <select className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500">
                <option value="">Semua Status</option>
                <option value="Diterima">Diterima</option>
                <option value="Diproses">Diproses</option>
                <option value="Selesai">Selesai</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Urgensi</label>
              <select className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500">
                <option value="">Semua Urgensi</option>
                <option value="Kritis">Kritis</option>
                <option value="Tinggi">Tinggi</option>
                <option value="Sedang">Sedang</option>
                <option value="Rendah">Rendah</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Daftar Tiket ({tickets.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {tickets.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <p className="text-slate-500">Tidak ada tiket yang ditemukan</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">No. Tiket</th>
                    <th className="px-4 py-3">Judul</th>
                    <th className="px-4 py-3">Pelapor</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Urgensi</th>
                    <th className="px-4 py-3">Petugas</th>
                    <th className="px-4 py-3">Tanggal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {tickets.map((ticket) => (
                    <tr key={ticket.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-mono">
                        <Link href={`/it/tiket/${ticket.id}`} className="text-emerald-600 hover:underline">{ticket.ticket_number}</Link>
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-900">{ticket.title}</td>
                      <td className="px-4 py-3">{ticket.reporter?.full_name || '-'}</td>
                      <td className="px-4 py-3"><Badge value={ticket.status}>{ticket.status}</Badge></td>
                      <td className="px-4 py-3"><Badge variant="urgency" value={ticket.urgency}>{ticket.urgency}</Badge></td>
                      <td className="px-4 py-3">{ticket.assigned_to ? (ticket.assignee?.full_name || '-') : <span className="text-slate-400">-</span>}</td>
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

function MetricCard({ title, value, status, urgent }: { title: string; value: string; status?: string; urgent?: boolean }) {
  let bgColor = 'bg-white';
  if (status === 'Diterima') bgColor = 'bg-blue-50';
  else if (status === 'Diproses') bgColor = 'bg-amber-50';
  else if (urgent) bgColor = 'bg-red-50';

  return (
    <Card className={bgColor}>
      <CardContent className="p-6">
        <p className="text-sm font-medium text-slate-500 mb-1">{title}</p>
        <div className={`text-3xl font-bold ${urgent ? 'text-red-700 animate-pulse' : 'text-slate-900'}`}>{value}</div>
      </CardContent>
    </Card>
  );
}
