import { NextResponse, type NextRequest } from 'next/server';
import { getServerSupabase } from '@/lib/supabase/server';
import { safeAuthNext, applicationOrigin } from '@/lib/auth-links';
export async function GET(request: NextRequest) {
  const token=request.nextUrl.searchParams.get('token_hash');
  const type=request.nextUrl.searchParams.get('type');
  const origin=applicationOrigin(process.env);
  if(token && token.length<=1024 && (type==='invite' || type==='recovery')) {
    const {error}=await (await getServerSupabase()).auth.verifyOtp({token_hash:token,type});
    if(!error) return NextResponse.redirect(new URL(safeAuthNext(request.nextUrl.searchParams.get('next')),origin),{headers:{'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer'}});
  }
  return NextResponse.redirect(new URL('/login?reason=invalid-link',origin),{headers:{'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer'}});
}
