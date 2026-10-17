import { redirect } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { auth } from '@/lib/supabase/client';
import { cn } from '@/lib/utils';

export default async function AdminStatistik() {
  const profile = await auth.getProfile();
  if (!profile) redirect('/login');
  if (profile.role !== 'admin') redirect('/it/dashboard');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Statistik Insiden</h1>
        <p className="text-slate-600 mt-1">Analisis insiden keamanan siber kampus</p>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Distribusi Insiden per Kategori</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-700 opacity-80" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Tren Laporan per Bulan</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-700 opacity-80" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
