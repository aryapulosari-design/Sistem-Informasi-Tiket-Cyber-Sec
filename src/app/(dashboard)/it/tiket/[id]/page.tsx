import { requireActor } from '@/lib/authorization';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { auth } from '@/lib/supabase/client';
import { getTicketById, getTicketLogs, updateTicket, createTicketLog, getTimItMembers } from '@/lib/db/queries';
import { formatDate } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { URGENCIES, STATUSES } from '@/lib/design-system';
import { cn } from '@/lib/utils';

export default async function ItTicketDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const profile = await auth.getProfile();
  if (!profile) redirect('/login');
  if (profile.role !== 'tim_it' && profile.role !== 'admin') redirect('/lapor/dashboard');

  const ticket = await getTicketById((await params).id);
  if (!ticket) redirect('/it/dashboard');

  const logs = await getTicketLogs((await params).id);
  const timItMembers = await getTimItMembers();

  const handleUpdateTicket = async (formData: FormData) => {
    'use server';
    const profile = await requireActor();
    
    const urgency = formData.get('urgency') as string;
    const assignedTo = formData.get('assigned_to') as string;
    const status = formData.get('status') as string;
    const actionNote = formData.get('action_note') as string;

    try {
      const updates: any = {};
      if (urgency && urgency !== ticket.urgency) updates.urgency = urgency;
      if (assignedTo && assignedTo !== ticket.assigned_to?.toString()) updates.assigned_to = assignedTo;
      if (status && status !== ticket.status) updates.status = status;

      if (Object.keys(updates).length > 0) {
        await updateTicket(ticket.id, updates);
      }

      await createTicketLog({
        ticket_id: ticket.id,
        changed_by: profile.id,
        action_type: 'Update Status & Triage',
        old_status: ticket.status,
        new_status: status as any,
        old_urgency: ticket.urgency,
        new_urgency: urgency as any,
        action_note: actionNote
      });

      redirect(`/it/tiket/${ticket.id}?message=success`);
    } catch (error) {
      console.error('Error updating ticket:', error);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{ticket.title}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <Badge value={ticket.status}>{ticket.status}</Badge>
              <Badge variant="urgency" value={ticket.urgency}>{ticket.urgency}</Badge>
              <span className="font-mono text-sm text-slate-500">{ticket.ticket_number}</span>
            </div>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Informasi Pelapor</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-lg font-bold text-emerald-700">
                {ticket.reporter?.full_name?.split(' ').map(n => n[0]).join('').substring(0, 2)}
              </div>
              <div>
                <p className="font-medium text-slate-900">{ticket.reporter?.full_name}</p>
                <p className="text-sm text-slate-500">{ticket.reporter?.email}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Deskripsi Insiden</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="rounded-lg bg-slate-50 p-4">
              <p className="text-slate-700 whitespace-pre-wrap">{ticket.description}</p>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div><p className="text-xs font-medium text-slate-500 mb-1">Waktu Kejadian</p><p className="text-sm">{formatDate(ticket.incident_time)}</p></div>
              <div><p className="text-xs font-medium text-slate-500 mb-1">Kategori</p><p className="text-sm">{ticket.category}</p></div>
            </div>
          </CardContent>
        </Card>

        {ticket.evidence_url && (
          <Card>
            <CardHeader>
              <CardTitle>Bukti Screenshot</CardTitle>
            </CardHeader>
            <CardContent>
              <img src={ticket.evidence_url} alt="Bukti" className="max-h-96 w-full rounded-lg object-contain" />
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Riwayat Penanganan</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {logs.map((log) => (
                <div key={log.id} className="relative pl-6 border-l-2 border-slate-200">
                  <div className="absolute left-[-6px] top-0 h-3 w-3 rounded-full bg-slate-300" />
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-slate-900">{log.changed_by_profile?.full_name || 'Sistem'}</span>
                    <span className="text-xs text-slate-500 font-mono">{formatDate(log.created_at)}</span>
                  </div>
                  <p className="text-sm text-slate-700"><strong className="text-slate-900">{log.action_type}</strong></p>
                  {log.action_note && (
                    <div className="mt-2 rounded bg-slate-50 p-3 text-sm">
                      <span className="text-xs font-medium text-slate-500 block mb-1">Catatan:</span>
                      {log.action_note}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="lg:col-span-1">
        <Card>
          <CardHeader>
            <CardTitle>Aksi Tindakan</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={handleUpdateTicket} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Set Urgensi *</label>
                <select name="urgency" defaultValue={ticket.urgency} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500">
                  {URGENCIES.map((u) => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Tugaskan Petugas</label>
                <select name="assigned_to" defaultValue={ticket.assigned_to || ''} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500">
                  <option value="">Belum ditugaskan</option>
                  {timItMembers.map((member) => <option key={member.id} value={member.id}>{member.full_name}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Update Status *</label>
                <select name="status" defaultValue={ticket.status} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500">
                  {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Catatan Tindakan *</label>
                <textarea name="action_note" required rows={4} placeholder="Jelaskan tindakan yang telah dilakukan..." className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500" />
              </div>

              <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700">Simpan Perubahan</Button>
            </form>
          </CardContent>
        </Card>

        <Card className="mt-4">
          <CardHeader>
            <CardTitle>Detail Tiket</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between"><span className="text-slate-500">Dibuat:</span><span className="font-mono">{formatDate(ticket.created_at)}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Petugas:</span><span>{ticket.assigned_to ? (ticket.assignee?.full_name || '-') : '-'}</span></div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
