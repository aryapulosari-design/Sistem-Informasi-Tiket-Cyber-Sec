import { z } from 'zod';

export const roles = ['pelapor', 'tim_it', 'admin'] as const;
export const statuses = ['Diterima', 'Diproses', 'Selesai'] as const;
export const urgencies = ['Rendah', 'Sedang', 'Tinggi', 'Kritis'] as const;
export const categories = [
  'Phishing / Penipuan', 'Akun Diretas / Akses Ilegal', 'Malware / Virus',
  'Website Error / Defaced', 'Kebocoran Data', 'Lainnya',
] as const;
export const emailInput=z.string().trim().toLowerCase().pipe(z.email());
export const loginInput = z.object({
  email: emailInput,
  password: z.string().min(1).max(256),
}).strict();
export const ticketInput = z.object({
  title: z.string().trim().min(10).max(150),
  category: z.enum(categories),
  description: z.string().trim().min(20).max(5000),
  incident_time: z.iso.datetime({ offset: true }).nullable(),
  incident_time_unknown: z.boolean(),
  request_key: z.uuid(),
}).strict().refine(data => data.incident_time_unknown === (data.incident_time === null), {
  message: 'Pilih waktu kejadian atau tandai Tidak diketahui.', path: ['incident_time'],
});
export const messageInput = z.object({
  ticket_id: z.uuid(), body: z.string().trim().min(1).max(3000),
  visibility: z.enum(['public', 'internal']), request_key: z.uuid(),
}).strict();
