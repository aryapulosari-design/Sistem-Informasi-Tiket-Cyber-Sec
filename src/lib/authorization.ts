import 'server-only';
import { redirect } from 'next/navigation';
import { auth } from './supabase/auth';
import { AppError } from './errors';
import { roleHome } from './auth-links';
import type { UserRole } from '@/types';
export async function requireActor(role?: UserRole) {
  const profile=await auth.getProfile();
  if(!profile || (role && profile.role!==role)) throw new AppError('FORBIDDEN','Sesi atau hak akses tidak berlaku. Masuk kembali dan muat ulang halaman.');
  return profile;
}
export async function requirePageActor(role?: UserRole) {
  const profile=await auth.getProfile();
  if(!profile) redirect('/login');
  if(role && profile.role!==role) redirect(roleHome(profile.role));
  return profile;
}
