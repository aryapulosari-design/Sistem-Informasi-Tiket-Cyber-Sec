export function validatePublicEnvironment(env: Record<string, string | undefined>) {
  const mode = env.APP_MODE ?? 'real';
  if (mode !== 'real' && mode !== 'demo') throw new Error('APP_MODE harus real atau demo.');
  if (mode === 'demo' && env.NODE_ENV === 'production') throw new Error('Mode demo dilarang pada build/operasi produksi.');
  const url = env.NEXT_PUBLIC_SUPABASE_URL;
  const key = env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (mode === 'real') {
    if (!url || !key) throw new Error('Konfigurasi Supabase belum lengkap: URL dan publishable/anon key wajib diisi.');
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' && !(parsed.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(parsed.hostname))) throw new Error('URL Supabase harus HTTPS atau backend lokal.');
    if (key.startsWith('sb_secret_')) throw new Error('Kunci administratif tidak boleh menjadi public key.');
    if (key.startsWith('eyJ')) {
      try {
        const payload = JSON.parse(atob(key.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
        if (payload.role !== 'anon') throw new Error('invalid');
      } catch { throw new Error('Public key JWT harus berupa anon key.'); }
    }
  }
  return { mode, url: url || 'http://127.0.0.1:54321', key: key || 'demo-only' };
}
