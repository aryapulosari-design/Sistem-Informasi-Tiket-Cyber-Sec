import { redirect } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { auth } from '@/lib/supabase/client';
import { formatDate } from '@/lib/utils';

export default async function AdminAuditLog() {
  const profile = await auth.getProfile();
  if (!profile) redirect('/login');
  if (profile.role !== 'admin') redirect('/it/dashboard');

  // Demo audit logs
  const logs = [
    { user: 'Arya Kharisudin', action: 'Update Status', ticket: 'INC-2026-0001', note: 'Menetapkan urgensi tinggi', time: '2026-10-17 09:30' },
    { user: 'Rahmat Rafi', action: 'Pembuatan Tiket', ticket: 'INC-2026-0002', note: 'Tiket baru dibuat', time: '2026-10-17 08:15' },
    { user: 'Admin', action: 'Assign Petugas', ticket: 'INC-2026-0001', note: 'Menugaskan ke Tim IT', time: '2026-10-17 07:00' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Jejak Audit</h1>
        <p className="text-slate-600 mt-1">Riwayat semua perubahan sistem</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Riwayat Perubahan</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {logs.map((log, i) => (
              <div key={i} className="relative pl-6 border-l-2 border-slate-200">
                <div className="absolute left-[-6px] top-0 h-3 w-3 rounded-full bg-slate-300" />
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-slate-900">{log.user}</span>
                  <span className="text-xs text-slate-500 font-mono">{log.time}</span>
                </div>
                <p className="text-sm text-slate-700">
                  <strong className="text-slate-900">{log.action}</strong> - {log.ticket}
                </p>
                {log.note && <div className="mt-2 rounded bg-slate-50 p-2 text-xs">{log.note}</div>}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
