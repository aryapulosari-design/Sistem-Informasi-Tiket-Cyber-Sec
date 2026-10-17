import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import type { Profile, UserRole } from '../../types';
import { findProfileByRole } from '../demo/store';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

/**
 * Demo Mode is enabled automatically when Supabase credentials are not
 * configured (.env.local is missing). The whole app then runs on realistic
 * in-memory demo data so it can be demonstrated/presented without a backend.
 *
 * Once NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set,
 * the app automatically switches to the real Supabase backend.
 */
export const isDemoMode = !supabaseUrl || !supabaseAnonKey;

export const DEMO_COOKIE = 'csirt_demo_role';

// When in demo mode we still create a harmless client (pointing at a local
// placeholder) so imports never throw; it is simply never called.
export const supabase = createClient(
  isDemoMode ? 'http://127.0.0.1:54321' : supabaseUrl,
  isDemoMode ? 'demo-anon-key' : supabaseAnonKey,
  {
    auth: {
      flowType: 'pkce',
      detectSessionInUrl: true,
      autoRefreshToken: true,
      persistSession: true,
    },
  }
);

export const auth = {
  async getSession() {
    if (isDemoMode) return null;
    const { data } = await supabase.auth.getSession();
    return data.session;
  },

  async getProfile(): Promise<Profile | null> {
    if (isDemoMode) {
      const role = cookies().get(DEMO_COOKIE)?.value as UserRole | undefined;
      if (!role) return null;
      return findProfileByRole(role);
    }

    const session = await this.getSession();
    if (!session) return null;

    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', session.user.id)
      .single();

    return (data as Profile) ?? null;
  },

  async signOut() {
    if (isDemoMode) {
      cookies().delete(DEMO_COOKIE);
      return;
    }
    await supabase.auth.signOut();
  },
};
