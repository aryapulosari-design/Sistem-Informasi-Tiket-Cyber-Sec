import { requireActor } from '@/lib/authorization';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { auth } from '@/lib/supabase/client';
import { getTicketById, getTicketLogs, createTicketLog, updateTicket } from '@/lib/db/queries';
import { formatDate } from '@/lib/utils';
import Link from 'next/link';

export default async function TicketDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const profile = await auth.getProfile();
  if (!profile) redirect('/login');

  const ticket = await getTicketById((await params).id);
  if (!ticket) redirect('/lapor/dashboard');
  if (ticket.reporter_id !== profile.id) redirect('/lapor/dashboard');

  const logs = await getTicketLogs((await params).id);

  const handleAddNote = async (formData: FormData): Promise<void> => {
    'use server';
    const profile = await requireActor();
    const note = formData.get('note') as string;
    if (!note?.trim()) return;

    try {
      await updateTicket(ticket.id, { reporter_additional_notes: note });
      await createTicketLog({
        ticket_id: ticket.id,
        changed_by: profile.id,
        action_type: 'Keterangan Tambahan',
        new_status: ticket.status,
        action_note: note,
      });
    } catch (_) {}
    redirect(`/lapor/tiket/${ticket.id}`);
  };

  const steps = ['Diterima', 'Diproses', 'Selesai'] as const;
  const currentStepIdx = steps.indexOf(ticket.status as typeof steps[number]);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Back */}
      <Link href="/lapor/dashboard" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700">
        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Kembali ke Dashboard
      </Link>

      {/* Header */}
      <div>
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <span className="font-mono text-sm font-semibold text-slate-400">{ticket.ticket_number}</span>
          <Badge value={ticket.status}>{ticket.status}</Badge>
          <Badge variant="urgency" value={ticket.urgency}>{ticket.urgency}</Badge>
        </div>
        <h1 className="text-xl font-bold text-slate-900">{ticket.title}</h1>
      </div>

      {/* Visual Stepper */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <p className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-4">Progres Penanganan</p>
        <div className="flex items-center">
          {steps.map((step, idx) => {
            const isDone = idx <= currentStepIdx;
            const isActive = idx === currentStepIdx;
            return (
              <div key={step} className="flex flex-1 items-center">
                <div className="flex flex-col items-center">
                  <div className={`flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-bold transition-colors
                    ${isDone
                      ? 'border-emerald-500 bg-emerald-500 text-white'
                      : 'border-slate-200 bg-white text-slate-400'
                    }`}>
                    {isDone && idx < currentStepIdx ? (
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      idx + 1
                    )}
                  </div>
                  <span className={`mt-2 text-xs font-medium ${isActive ? 'text-emerald-600' : isDone ? 'text-slate-600' : 'text-slate-400'}`}>
                    {step}
                  </span>
                </div>
                {idx < steps.length - 1 && (
                  <div className={`flex-1 h-0.5 mx-2 mb-5 ${idx < currentStepIdx ? 'bg-emerald-400' : 'bg-slate-200'}`} />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Incident Info */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Detail Laporan</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium text-slate-400 mb-1">Kategori</p>
              <p className="text-sm font-medium text-slate-800">{ticket.category}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-400 mb-1">Waktu Kejadian</p>
              <p className="font-mono text-sm text-slate-800">{formatDate(ticket.incident_time)}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-400 mb-1">Petugas Ditugaskan</p>
              <p className="text-sm text-slate-800">{ticket.assignee?.full_name || <span className="text-slate-400">Belum ditugaskan</span>}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-400 mb-1">Tanggal Lapor</p>
              <p className="font-mono text-sm text-slate-800">{formatDate(ticket.created_at)}</p>
            </div>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400 mb-1">Deskripsi</p>
            <div className="rounded-lg bg-slate-50 p-4">
              <p className="text-sm text-slate-700 whitespace-pre-wrap">{ticket.description}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Evidence */}
      {ticket.evidence_url && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Bukti Screenshot</CardTitle>
          </CardHeader>
          <CardContent>
            <img
              src={ticket.evidence_url}
              alt="Bukti insiden"
              className="max-h-96 w-full rounded-lg object-contain border border-slate-200"
            />
          </CardContent>
        </Card>
      )}

      {/* Existing additional notes */}
      {ticket.reporter_additional_notes && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Keterangan Tambahan Anda</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
              <p className="text-sm text-slate-700">{ticket.reporter_additional_notes}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* History timeline */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Riwayat Penanganan</CardTitle>
        </CardHeader>
        <CardContent>
          {logs.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-6">Belum ada riwayat penanganan</p>
          ) : (
            <div className="space-y-4">
              {logs.map((log, idx) => (
                <div key={log.id} className="relative pl-7">
                  <div className={`absolute left-0 top-0.5 h-3 w-3 rounded-full border-2 ${idx === 0 ? 'border-emerald-500 bg-emerald-500' : 'border-slate-300 bg-white'}`} />
                  {idx < logs.length - 1 && (
                    <div className="absolute left-[5px] top-4 h-full w-0.5 bg-slate-100" />
                  )}
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-semibold text-slate-800">
                      {log.changed_by_profile?.full_name || 'Sistem'}
                    </span>
                    <span className="font-mono text-xs text-slate-400">{formatDate(log.created_at)}</span>
                  </div>
                  <p className="text-xs text-slate-500 mb-1">{log.action_type}</p>
                  {log.new_status && log.old_status && log.old_status !== log.new_status && (
                    <div className="mb-2 flex items-center gap-1.5 text-xs">
                      <Badge value={log.old_status}>{log.old_status}</Badge>
                      <svg className="h-3 w-3 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                      <Badge value={log.new_status}>{log.new_status}</Badge>
                    </div>
                  )}
                  {log.action_note && (
                    <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
                      {log.action_note}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add note form */}
      {ticket.status !== 'Selesai' && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Tambah Keterangan / Informasi Tambahan</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={handleAddNote} className="space-y-3">
              <textarea
                name="note"
                required
                rows={3}
                placeholder="Tambahkan informasi atau bukti susulan untuk Tim IT..."
                className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 resize-none"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 transition-colors"
                >
                  Kirim Keterangan
                </button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
