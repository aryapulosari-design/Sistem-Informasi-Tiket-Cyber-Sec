import { requireActor } from '@/lib/authorization';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { uploadToSupabase } from '@/lib/supabase/storage';
import { createTicket, createTicketLog } from '@/lib/db/queries';
import { auth } from '@/lib/supabase/client';
import { CATEGORIES } from '@/lib/design-system';
import Link from 'next/link';

export default async function CreateTicketPage() {
  const profile = await auth.getProfile();
  if (!profile) redirect('/login');

  const handleCreateTicket = async (formData: FormData): Promise<void> => {
    'use server';
    const profile = await requireActor();

    const title = formData.get('title') as string;
    const category = formData.get('category') as string;
    const description = formData.get('description') as string;
    const incidentTime = formData.get('incident_time') as string;
    const evidenceFile = formData.get('evidence') as File;

    if (!title || !category || !description || !incidentTime) return;

    try {
      let evidenceUrl: string | undefined;
      if (evidenceFile && evidenceFile.size > 0) {
        evidenceUrl = await uploadToSupabase(evidenceFile);
      }

      const ticket = await createTicket({
        reporter_id: profile.id,
        title,
        category,
        description,
        incident_time: incidentTime,
        evidence_url: evidenceUrl,
        urgency: 'Belum Ditentukan',
        status: 'Diterima',
      });

      await createTicketLog({
        ticket_id: ticket.id,
        changed_by: profile.id,
        action_type: 'Pembuatan Tiket',
        new_status: 'Diterima',
        action_note: 'Tiket baru dibuat oleh pelapor',
      });

      redirect(`/lapor/tiket/${ticket.id}`);
    } catch (error: unknown) {
      // redirect throws internally, re-throw it
      throw error;
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <Link href="/lapor/dashboard" className="mb-4 inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700">
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Kembali ke Dashboard
        </Link>
        <h1 className="text-2xl font-bold text-slate-900">Buat Laporan Insiden</h1>
        <p className="text-slate-500 mt-1 text-sm">Laporkan insiden keamanan siber yang Anda alami di lingkungan kampus</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Formulir Pelaporan Insiden</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={handleCreateTicket} className="space-y-5">
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-slate-700 mb-1.5">
                Judul Laporan <span className="text-red-500">*</span>
              </label>
              <input
                id="title"
                name="title"
                type="text"
                required
                placeholder="Contoh: Email Phishing Mengatasnamakan Akademik"
                className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <div>
              <label htmlFor="category" className="block text-sm font-medium text-slate-700 mb-1.5">
                Kategori Insiden <span className="text-red-500">*</span>
              </label>
              <select
                id="category"
                name="category"
                required
                className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              >
                <option value="">— Pilih Kategori —</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="incident_time" className="block text-sm font-medium text-slate-700 mb-1.5">
                Waktu Kejadian <span className="text-red-500">*</span>
              </label>
              <input
                id="incident_time"
                name="incident_time"
                type="datetime-local"
                required
                className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-medium text-slate-700 mb-1.5">
                Deskripsi Kejadian <span className="text-red-500">*</span>
              </label>
              <textarea
                id="description"
                name="description"
                required
                rows={5}
                placeholder="Jelaskan kronologi singkat apa yang Anda alami..."
                className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 resize-none"
              />
            </div>

            <div>
              <label htmlFor="evidence" className="block text-sm font-medium text-slate-700 mb-1.5">
                Lampiran Screenshot Bukti
              </label>
              <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4">
                <input
                  id="evidence"
                  name="evidence"
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp"
                  className="w-full text-sm text-slate-600 file:mr-4 file:rounded-md file:border-0 file:bg-emerald-50 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-emerald-700 hover:file:bg-emerald-100"
                />
                <p className="mt-2 text-xs text-slate-400">Format: .jpg, .jpeg, .png, .webp — Maks. 5MB</p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
              <Link
                href="/lapor/dashboard"
                className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
              >
                Batal
              </Link>
              <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white">
                Kirim Laporan
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
