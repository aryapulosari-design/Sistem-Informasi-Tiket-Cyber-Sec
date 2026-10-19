import 'server-only';
import { createServerClient } from '@supabase/ssr';
import { cookies,headers } from 'next/headers';
import { validatePublicEnvironment } from '../config';

export async function getServerSupabase() {
  const config = validatePublicEnvironment(process.env);
  if (config.mode !== 'real') throw new Error('Operasi backend nyata tidak tersedia pada mode demo.');
  const store = await cookies();
  const correlationId=(await headers()).get('x-correlation-id')||crypto.randomUUID();
  return createServerClient(config.url, config.key, {global:{headers:{'x-correlation-id':correlationId}}, cookies: {
    getAll: () => store.getAll(),
    setAll: (items) => {
      // Server Components are read-only. Proxy refreshes cookies before render.
      for (const { name, value, options } of items) {
        try { store.set(name, value, options); } catch { /* Read-only render. */ }
      }
    },
  } });
}
