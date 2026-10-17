import { getServerSupabase, isDemoMode } from './client';

const PLACEHOLDER_DATA_URL = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">
    <rect width="640" height="360" fill="#F1F5F9"/>
    <rect x="8" y="8" width="624" height="344" fill="none" stroke="#CBD5E1" stroke-width="2" stroke-dasharray="8 6" rx="12"/>
    <text x="320" y="170" font-family="Arial, sans-serif" font-size="22" font-weight="bold" fill="#64748B" text-anchor="middle">Bukti Screenshot Terlampir</text>
    <text x="320" y="202" font-family="Arial, sans-serif" font-size="14" fill="#94A3B8" text-anchor="middle">Mode demo - file tidak diunggah ke server</text>
  </svg>`
)}`;

export async function uploadToSupabase(file: File): Promise<string> {
  const maxSize = 5 * 1024 * 1024;
  if (file.size > maxSize) throw new Error('Ukuran file terlalu besar. Maksimal 5MB');

  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (!allowedTypes.includes(file.type)) throw new Error('Format file tidak didukung');

  // Demo mode: keep small files as inline data URLs, larger ones fall back
  // to a placeholder image so the UI still renders evidence sections.
  if (isDemoMode) {
    if (file.size > 0 && file.size <= 2 * 1024 * 1024) {
      const buffer = Buffer.from(await file.arrayBuffer());
      return `data:${file.type};base64,${buffer.toString('base64')}`;
    }
    return PLACEHOLDER_DATA_URL;
  }

  const fileExt = file.name.split('.').pop();
  const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
  const filePath = `evidence/${fileName}`;

  const { error } = await (await getServerSupabase()).storage
    .from('evidence')
    .upload(filePath, file, { contentType: file.type });

  if (error) throw error;

  const { data: urlData } = (await getServerSupabase()).storage.from('evidence').getPublicUrl(filePath);

  return urlData.publicUrl;
}
