import 'server-only';
import { createClient } from '@supabase/supabase-js';
/** Only bootstrap/invitations; never ordinary ticket queries. */
export function getAdminSupabase(correlationId?:string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('Kunci administratif Supabase belum dikonfigurasi pada server.');
  return createClient(url, key, {global:correlationId?{headers:{'x-correlation-id':correlationId}}:undefined, auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
}
