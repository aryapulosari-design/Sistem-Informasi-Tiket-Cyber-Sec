// Design System Constants - Campus Incident Portal Theme

type ColorConfig = { bg: string; text: string; border: string; pulse?: boolean };

export const COLORS: {
  primary: string;
  primaryHover: string;
  background: string;
  surface: string;
  textMain: string;
  textSecondary: string;
  border: string;
  statusDiterima: ColorConfig;
  statusDiproses: ColorConfig;
  statusSelesai: ColorConfig;
  urgencyBelumDitentukan: ColorConfig;
  urgencyRendah: ColorConfig;
  urgencySedang: ColorConfig;
  urgencyTinggi: ColorConfig;
  urgencyKritis: ColorConfig;
} = {
  primary: '#1c1c1c',
  primaryHover: '#36363d',
  background: '#FFFFFF',
  surface: '#F7F7F9',
  textMain: '#1C1C1C',
  textSecondary: '#6B6B76',
  border: '#EDEDF0',
  statusDiterima: { bg: '#EFF6FF', text: '#1D4ED8', border: '#BFDBFE' },
  statusDiproses: { bg: '#FFFBEB', text: '#B45309', border: '#FDE68A' },
  statusSelesai: { bg: '#ECFDF5', text: '#047857', border: '#A7F3D0' },
  urgencyBelumDitentukan: { bg: '#F1F5F9', text: '#64748B', border: '#EDEDF0' },
  urgencyRendah: { bg: '#ECFDF5', text: '#059669', border: '#A7F3D0' },
  urgencySedang: { bg: '#FEF3C7', text: '#D97706', border: '#FDE68A' },
  urgencyTinggi: { bg: '#FEE2E2', text: '#DC2626', border: '#FECACA' },
  urgencyKritis: { bg: '#FEF2F2', text: '#B91C1C', border: '#FECACA', pulse: true },
};

export const CATEGORIES = [
  'Phishing / Penipuan',
  'Akun Diretas / Akses Ilegal',
  'Malware / Virus',
  'Website Error / Defaced',
  'Kebocoran Data',
  'Lainnya'
] as const;

export const URGENCIES = [
  'Belum Ditentukan', 'Rendah', 'Sedang', 'Tinggi', 'Kritis'
] as const;

export const STATUSES = ['Diterima', 'Diproses', 'Selesai'] as const;
