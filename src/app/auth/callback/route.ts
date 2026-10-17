import { NextResponse, type NextRequest } from 'next/server';
import { getServerSupabase } from '@/lib/supabase/server';
import { applicationOrigin, safeAuthNext } from '@/lib/auth-links';
export async function GET(request: NextRequest) {
  const code=request.nextUrl.searchParams.get('code');
  const origin=applicationOrigin(process.env);
  if(code) {
    const {error}=await (await getServerSupabase()).auth.exchangeCodeForSession(code);
    if(!error) return NextResponse.redirect(new URL(safeAuthNext(request.nextUrl.searchParams.get('next')),origin),{headers:{'Cache-Control':'private, no-store'}});
  }
  return NextResponse.redirect(new URL('/login?reason=invalid-link',origin),{headers:{'Cache-Control':'private, no-store'}});
}
