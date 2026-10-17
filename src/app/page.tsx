import { redirect } from 'next/navigation';
import {auth} from '@/lib/supabase/auth';
import {roleHome} from '@/lib/auth-links';

export default async function HomePage() {
  const profile=await auth.getProfile();redirect(profile?roleHome(profile.role):'/login');
}
