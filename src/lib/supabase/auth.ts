import 'server-only';
import { cookies } from 'next/headers';
import type { Profile, UserRole } from '../../types';
import { findProfileByRole } from '../demo/store';
import { validatePublicEnvironment } from '../config';
import { getServerSupabase } from './server';
export const isDemoMode = validatePublicEnvironment(process.env).mode === 'demo';
export const DEMO_COOKIE = 'csirt_demo_role';
export const auth = {
  async getProfile(): Promise<Profile | null> {
    if (isDemoMode) {
      const role = (await cookies()).get(DEMO_COOKIE)?.value as UserRole | undefined;
      if (!role || !['pelapor', 'tim_it', 'admin'].includes(role)) return null;
      return findProfileByRole(role);
    }
    const client = await getServerSupabase();
    const { data: { user }, error: identityError } = await client.auth.getUser();
    if (identityError) {
      if (identityError.status && [400,401,403].includes(identityError.status)) return null;
      if (identityError.status===429) throw new Error('Layanan autentikasi sedang membatasi permintaan. Tunggu sebentar lalu muat ulang.');
      throw new Error('Layanan autentikasi tidak dapat dihubungi. Coba kembali.');
    }
    if (!user) return null;
    const { data, error } = await client.from('profiles').select('*').eq('id', user.id).maybeSingle();
    if (error) throw new Error('Profil tidak dapat dimuat. Periksa migrasi dan koneksi database.');
    if (!data || data.is_active === false) return null;
    return data as Profile;
  },
  async signOut() {
    if (isDemoMode) { (await cookies()).delete(DEMO_COOKIE); return; }
    const { error } = await (await getServerSupabase()).auth.signOut();
    if (error) throw new Error('Logout gagal. Coba kembali.');
  },
};
