import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { validatePublicEnvironment } from './lib/config';
export async function proxy(request: NextRequest) {
  const config = validatePublicEnvironment(process.env);
  if (config.mode === 'demo') return NextResponse.next();
  request.headers.set('x-correlation-id',crypto.randomUUID());
  let response = NextResponse.next({ request });
  const client = createServerClient(config.url, config.key, { cookies: {
    getAll: () => request.cookies.getAll(),
    setAll: (items) => {
      items.forEach(({ name, value }) => request.cookies.set(name, value));
      response = NextResponse.next({ request });
      items.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
    },
  } });
  await client.auth.getUser();
  response.headers.set('Cache-Control', 'private, no-store');
  response.headers.set('x-correlation-id',request.headers.get('x-correlation-id')!);
  return response;
}
export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'] };
