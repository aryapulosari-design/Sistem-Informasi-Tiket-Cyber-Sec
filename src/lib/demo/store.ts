// In-memory demo data store.
// Used automatically when Supabase env vars are not configured (Demo Mode).
// State lives on globalThis so every route bundle shares one instance
// within the same Node.js server process.

import type { Notification, Profile, Ticket, TicketLog, UserRole } from '@/types';

interface DemoStore {
  profiles: Profile[];
  tickets: Ticket[];
  logs: TicketLog[];
  notifications: Notification[];
  ticketCounter: number;
}

const DAY = 24 * 60 * 60 * 1000;

function daysAgo(days: number, hours = 0): string {
  return new Date(Date.now() - days * DAY - hours * 60 * 60 * 1000).toISOString();
}

function seed(): DemoStore {
  const profiles: Profile[] = [
    {
      id: 'demo-pelapor',
      full_name: 'Aldza Salwatul Aisy',
      email: 'aldza@student.uin-malang.ac.id',
      nim_nip: '240605110228',
      role: 'pelapor',
      created_at: daysAgo(40),
    },
    {
      id: 'demo-tim-it',
      full_name: 'Arya Kharisudin Irfani',
      email: 'arya@uin-malang.ac.id',
      nim_nip: '240605110227',
      role: 'tim_it',
      created_at: daysAgo(40),
    },
    {
      id: 'demo-tim-it-2',
      full_name: 'Rahmat Rafi Indrayni',
      email: 'rahmat@uin-malang.ac.id',
      nim_nip: '240605110157',
      role: 'tim_it',
      created_at: daysAgo(40),
    },
    {
      id: 'demo-admin',
      full_name: 'Najwarizqa Aryandri',
      email: 'najwa@uin-malang.ac.id',
      nim_nip: '240605110060',
      role: 'admin',
      created_at: daysAgo(40),
    },
  ];

  const tickets: Ticket[] = [
    {
      id: 'demo-ticket-1',
      ticket_number: 'INC-2026-0001',
      reporter_id: 'demo-pelapor',
      assigned_to: 'demo-tim-it',
      title: 'Email Phishing Mengatasnamakan Bagian Akademik',
      category: 'Phishing / Penipuan',
      description:
        'Saya menerima email yang mengaku dari Bagian Akademik UIN Malang. Email berisi tautan mencurigakan yang meminta saya mengisi data akun SIAKAD beserta password. Alamat pengirim terlihat tidak resmi (akademik-uin@mail-secure.com).',
      incident_time: daysAgo(6),
      urgency: 'Tinggi',
      status: 'Selesai',
      reporter_additional_notes:
        'Saya sempat membuka tautannya tetapi tidak sempat mengisi form karena curiga.',
      created_at: daysAgo(6),
      updated_at: daysAgo(4),
    },
    {
      id: 'demo-ticket-2',
      ticket_number: 'INC-2026-0002',
      reporter_id: 'demo-pelapor',
      assigned_to: 'demo-tim-it-2',
      title: 'Akun SIAKAD Tidak Bisa Login Setelah Klik Link Mencurigakan',
      category: 'Akun Diretas / Akses Ilegal',
      description:
        'Setelah mengklik link dari pesan WhatsApp yang mengatasnamakan kampus, akun SIAKAD saya tidak bisa diakses. Password sepertinya sudah diganti oleh orang lain. Saya khawatir data KRS ikut diubah.',
      incident_time: daysAgo(2),
      urgency: 'Kritis',
      status: 'Diproses',
      created_at: daysAgo(2),
      updated_at: daysAgo(1),
    },
    {
      id: 'demo-ticket-3',
      ticket_number: 'INC-2026-0003',
      reporter_id: 'demo-pelapor',
      assigned_to: 'demo-tim-it',
      title: 'Website Organisasi Mahasiswa Terindikasi Deface',
      category: 'Website Error / Defaced',
      description:
        'Halaman utama website ormawa saya menampilkan tulisan asing dan gambar yang tidak pernah kami unggah. Kemungkinan website kami dibobol. Mohon bantuan untuk pengecekan.',
      incident_time: daysAgo(1, 6),
      urgency: 'Sedang',
      status: 'Diproses',
      created_at: daysAgo(1, 5),
      updated_at: daysAgo(1),
    },
    {
      id: 'demo-ticket-4',
      ticket_number: 'INC-2026-0004',
      reporter_id: 'demo-pelapor',
      title: 'Laptop Terindikasi Ransomware Setelah Buka Attachment',
      category: 'Malware / Virus',
      description:
        'Laptop saya menampilkan pesan bahwa semua file terenkripsi setelah saya membuka attachment ZIP dari email tugas. File-file dokumen berubah ekstensi menjadi .locked. Laptop tidak digunakan untuk data kampus yang sensitif.',
      incident_time: daysAgo(0, 4),
      urgency: 'Belum Ditentukan',
      status: 'Diterima',
      created_at: daysAgo(0, 3),
      updated_at: daysAgo(0, 3),
    },
    {
      id: 'demo-ticket-5',
      ticket_number: 'INC-2026-0005',
      reporter_id: 'demo-pelapor',
      title: 'Data Mahasiswa Dicurigai Bocor di Forum Online',
      category: 'Kebocoran Data',
      description:
        'Saya menemukan unggahan di sebuah forum yang berisi daftar NIM, nama, dan nomor telepon mahasiswa. Formatnya mirip dengan data yang ada di sistem kampus. Mohon diverifikasi apakah ini benar dari sistem kampus.',
      incident_time: daysAgo(0, 1),
      urgency: 'Belum Ditentukan',
      status: 'Diterima',
      created_at: daysAgo(0, 1),
      updated_at: daysAgo(0, 1),
    },
  ];

  const logs: TicketLog[] = [
    {
      id: 'demo-log-1',
      ticket_id: 'demo-ticket-1',
      changed_by: 'demo-pelapor',
      action_type: 'Pembuatan Tiket',
      new_status: 'Diterima',
      action_note: 'Tiket baru dibuat oleh pelapor',
      created_at: daysAgo(6),
    },
    {
      id: 'demo-log-2',
      ticket_id: 'demo-ticket-1',
      changed_by: 'demo-tim-it',
      action_type: 'Update Status & Triage',
      old_status: 'Diterima',
      new_status: 'Diproses',
      old_urgency: 'Belum Ditentukan',
      new_urgency: 'Tinggi',
      action_note:
        'Domain pengirim telah kami tambahkan ke blocklist email kampus. Dilakukan pengecekan log akses SIAKAD untuk akun pelapor.',
      created_at: daysAgo(5),
    },
    {
      id: 'demo-log-3',
      ticket_id: 'demo-ticket-1',
      changed_by: 'demo-tim-it',
      action_type: 'Update Status & Triage',
      old_status: 'Diproses',
      new_status: 'Selesai',
      action_note:
        'Domain phishing sudah diblokir, akun pelapor dipastikan aman (tidak ada login mencurigakan), dan himbauan kewaspadaan dikirim ke seluruh civitas.',
      created_at: daysAgo(4),
    },
    {
      id: 'demo-log-4',
      ticket_id: 'demo-ticket-2',
      changed_by: 'demo-pelapor',
      action_type: 'Pembuatan Tiket',
      new_status: 'Diterima',
      action_note: 'Tiket baru dibuat oleh pelapor',
      created_at: daysAgo(2),
    },
    {
      id: 'demo-log-5',
      ticket_id: 'demo-ticket-2',
      changed_by: 'demo-tim-it-2',
      action_type: 'Update Status & Triage',
      old_status: 'Diterima',
      new_status: 'Diproses',
      old_urgency: 'Belum Ditentukan',
      new_urgency: 'Kritis',
      action_note:
        'Akun SIAKAD pelapor dibekukan sementara untuk mencegah akses lanjutan. Proses reset password dan verifikasi identitas sedang berjalan.',
      created_at: daysAgo(1),
    },
    {
      id: 'demo-log-6',
      ticket_id: 'demo-ticket-3',
      changed_by: 'demo-pelapor',
      action_type: 'Pembuatan Tiket',
      new_status: 'Diterima',
      action_note: 'Tiket baru dibuat oleh pelapor',
      created_at: daysAgo(1, 5),
    },
    {
      id: 'demo-log-7',
      ticket_id: 'demo-ticket-3',
      changed_by: 'demo-tim-it',
      action_type: 'Update Status & Triage',
      old_status: 'Diterima',
      new_status: 'Diproses',
      old_urgency: 'Belum Ditentukan',
      new_urgency: 'Sedang',
      action_note:
        'Website sementara diturunkan dari publik. Sedang dilakukan pembersihan file dan pengecekan celah keamanan plugin.',
      created_at: daysAgo(1),
    },
    {
      id: 'demo-log-8',
      ticket_id: 'demo-ticket-4',
      changed_by: 'demo-pelapor',
      action_type: 'Pembuatan Tiket',
      new_status: 'Diterima',
      action_note: 'Tiket baru dibuat oleh pelapor',
      created_at: daysAgo(0, 3),
    },
    {
      id: 'demo-log-9',
      ticket_id: 'demo-ticket-5',
      changed_by: 'demo-pelapor',
      action_type: 'Pembuatan Tiket',
      new_status: 'Diterima',
      action_note: 'Tiket baru dibuat oleh pelapor',
      created_at: daysAgo(0, 1),
    },
  ];

  const notifications: Notification[] = [
    {
      id: 'demo-notif-1',
      user_id: 'demo-pelapor',
      ticket_id: 'demo-ticket-1',
      title: 'Tiket Selesai',
      message: 'Tiket INC-2026-0001 Anda telah selesai ditangani oleh Tim IT.',
      is_read: true,
      created_at: daysAgo(4),
    },
    {
      id: 'demo-notif-2',
      user_id: 'demo-pelapor',
      ticket_id: 'demo-ticket-2',
      title: 'Tiket Diproses',
      message: 'Tiket INC-2026-0002 Anda sedang ditangani oleh Tim IT.',
      is_read: false,
      created_at: daysAgo(1),
    },
    {
      id: 'demo-notif-3',
      user_id: 'demo-pelapor',
      ticket_id: 'demo-ticket-3',
      title: 'Tiket Diproses',
      message: 'Tiket INC-2026-0003 Anda sedang ditangani oleh Tim IT.',
      is_read: false,
      created_at: daysAgo(1),
    },
  ];

  return { profiles, tickets, logs, notifications, ticketCounter: 6 };
}

const globalRef = globalThis as unknown as { __csirtDemoStore?: DemoStore };

export function getStore(): DemoStore {
  if (!globalRef.__csirtDemoStore) globalRef.__csirtDemoStore = seed();
  return globalRef.__csirtDemoStore;
}

export function findProfileByRole(role: UserRole): Profile | null {
  return getStore().profiles.find((p) => p.role === role) ?? null;
}

export function findProfileById(id: string): Profile | null {
  return getStore().profiles.find((p) => p.id === id) ?? null;
}

export function listTimItMembers(): Profile[] {
  return getStore().profiles.filter((p) => p.role === 'tim_it');
}

function enrichTicket(store: DemoStore, ticket: Ticket): Ticket {
  return {
    ...ticket,
    reporter: store.profiles.find((p) => p.id === ticket.reporter_id),
    assignee: ticket.assigned_to
      ? store.profiles.find((p) => p.id === ticket.assigned_to)
      : undefined,
  };
}

export function findTicketById(id: string): Ticket | null {
  const store = getStore();
  const ticket = store.tickets.find((t) => t.id === id);
  return ticket ? enrichTicket(store, ticket) : null;
}

export function listTicketsByReporter(reporterId: string, limit = 10): Ticket[] {
  const store = getStore();
  return store.tickets
    .filter((t) => t.reporter_id === reporterId)
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, limit)
    .map((t) => enrichTicket(store, t));
}

export function listAllTickets(filter?: { status?: string; search?: string }): Ticket[] {
  const store = getStore();
  let result = [...store.tickets];
  if (filter?.status) result = result.filter((t) => t.status === filter.status);
  if (filter?.search) {
    const q = filter.search.toLowerCase();
    result = result.filter(
      (t) => t.title.toLowerCase().includes(q) || t.ticket_number.toLowerCase().includes(q)
    );
  }
  return result
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .map((t) => enrichTicket(store, t));
}

export interface DemoNewTicket {
  reporter_id: string;
  assigned_to?: string;
  title: string;
  category: string;
  description: string;
  incident_time: string;
  evidence_url?: string;
  urgency?: string;
  status?: string;
}

export function insertTicket(data: DemoNewTicket): Ticket {
  const store = getStore();
  const seq = store.ticketCounter;
  store.ticketCounter += 1;

  const ticket: Ticket = {
    id: `demo-ticket-${seq}`,
    ticket_number: `INC-2026-${String(seq).padStart(4, '0')}`,
    reporter_id: data.reporter_id,
    assigned_to: data.assigned_to,
    title: data.title,
    category: data.category as Ticket['category'],
    description: data.description,
    incident_time: data.incident_time,
    evidence_url: data.evidence_url,
    urgency: (data.urgency as Ticket['urgency']) ?? 'Belum Ditentukan',
    status: (data.status as Ticket['status']) ?? 'Diterima',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  store.tickets.unshift(ticket);
  return enrichTicket(store, ticket);
}

export function patchTicket(id: string, updates: Partial<Ticket>): Ticket | null {
  const store = getStore();
  const idx = store.tickets.findIndex((t) => t.id === id);
  if (idx === -1) return null;
  store.tickets[idx] = { ...store.tickets[idx], ...updates, updated_at: new Date().toISOString() };
  return enrichTicket(store, store.tickets[idx]);
}

export interface DemoNewLog {
  ticket_id: string;
  changed_by: string;
  action_type: string;
  old_status?: string;
  new_status?: string;
  old_urgency?: string;
  new_urgency?: string;
  action_note: string;
}

export function insertLog(data: DemoNewLog): TicketLog {
  const store = getStore();
  const log: TicketLog = {
    id: `demo-log-${store.logs.length + 1}-${Date.now()}`,
    ticket_id: data.ticket_id,
    changed_by: data.changed_by,
    action_type: data.action_type,
    old_status: data.old_status as TicketLog['old_status'],
    new_status: data.new_status as TicketLog['new_status'],
    old_urgency: data.old_urgency as TicketLog['old_urgency'],
    new_urgency: data.new_urgency as TicketLog['new_urgency'],
    action_note: data.action_note,
    created_at: new Date().toISOString(),
  };
  store.logs.push(log);
  return { ...log, changed_by_profile: store.profiles.find((p) => p.id === data.changed_by) };
}

export function listLogs(ticketId: string): TicketLog[] {
  const store = getStore();
  return store.logs
    .filter((l) => l.ticket_id === ticketId)
    .sort((a, b) => a.created_at.localeCompare(b.created_at))
    .map((l) => ({ ...l, changed_by_profile: store.profiles.find((p) => p.id === l.changed_by) }));
}

export function countUnreadNotifications(userId: string): number {
  return getStore().notifications.filter((n) => n.user_id === userId && !n.is_read).length;
}

export function computeStats() {
  const store = getStore();
  const active = store.tickets.filter((t) => t.status !== 'Selesai');
  return {
    total: store.tickets.length,
    waiting: store.tickets.filter((t) => t.status === 'Diterima').length,
    processing: store.tickets.filter((t) => t.status === 'Diproses').length,
    critical: active.filter((t) => t.urgency === 'Kritis').length,
  };
}
