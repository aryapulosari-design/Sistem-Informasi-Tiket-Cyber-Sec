'use server';
import { revalidatePath } from 'next/cache';
import { createHmac } from 'node:crypto';
import { headers } from 'next/headers';
import { z } from 'zod';
import { emailInput, loginInput, roles } from '@/lib/validation';
import { AppError, publicError, type ActionResult } from '@/lib/errors';
import { getServerSupabase } from '@/lib/supabase/server';
import { getAdminSupabase } from '@/lib/supabase/admin';
import { auth } from '@/lib/supabase/auth';
import { requireActor } from '@/lib/authorization';
import { roleHome } from '@/lib/auth-links';
import { verifyMail, sendAccountLink } from '@/lib/email';
import {publicCampus} from '@/lib/campus';
import {trustedClientIp} from '@/lib/server-config';

async function mailBudget(email: string) {
  const secret=process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if(!secret) throw new AppError('SERVICE','Konfigurasi layanan akun belum lengkap.');
  const ip=trustedClientIp(await headers(),process.env);
  const admin=getAdminSupabase();
  for(const value of [`email:${email}`,`origin:${ip}`]) {
    const digest=createHmac('sha256',secret).update(value).digest('hex');
    const {data,error}=await admin.rpc('consume_auth_mail_budget',{p_subject:digest});
    if(error) throw new AppError('SERVICE','Layanan pemulihan belum tersedia. Coba lagi nanti.');
    if(!data) throw new AppError('VALIDATION','Terlalu banyak permintaan email. Coba kembali setelah 15 menit.');
  }
}
export async function loginAction(data: FormData): Promise<ActionResult> {
  let home='';
  try {
    const input=loginInput.safeParse({email:data.get('email'),password:data.get('password')});
    if(!input.success) return {ok:false,message:'Isi alamat email dan sandi dengan benar.'};
    const secret=process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
    if(!secret) throw new AppError('SERVICE','Layanan akun belum tersedia.');
    const digest=(value:string)=>createHmac('sha256',secret).update(value).digest('hex');
    const admin=getAdminSupabase();
    const budget=await admin.rpc('reserve_login_attempt',{p_email:digest('login:email:'+input.data.email),p_ip:digest('login:ip:'+trustedClientIp(await headers(),process.env))});
    if(budget.error) throw new AppError('SERVICE','Layanan akun belum tersedia.');
    if(!budget.data) return {ok:false,message:'Terlalu banyak percobaan masuk. Tunggu 15 menit lalu coba kembali.'};
    const client=await getServerSupabase();
    const {error}=await client.auth.signInWithPassword(input.data);
    const profile=error?null:await auth.getProfile();
    const finished=await admin.rpc('finish_login_attempt',{p_id:budget.data,p_failed:!!error||!profile});
    if(finished.error){await client.auth.signOut();throw new AppError('SERVICE','Layanan akun belum tersedia.');}
    if(error) return {ok:false,message:error.status===429?'Terlalu banyak percobaan masuk. Tunggu beberapa menit.':'Email atau sandi tidak sesuai, atau akun belum dapat digunakan.'};
    if(!profile) {await client.auth.signOut(); return {ok:false,message:'Email atau sandi tidak sesuai, atau akun belum dapat digunakan.'};}
    home=roleHome(profile.role);
  } catch(error) {return publicError(error);}
  return {ok:true,message:'Masuk berhasil.',redirectTo:home};
}
export async function requestResetAction(data: FormData): Promise<ActionResult> {
  try {
    const parsed=emailInput.safeParse(data.get('email'));
    if(!parsed.success) return {ok:false,message:'Masukkan alamat email yang valid.'};
    await mailBudget(parsed.data); await verifyMail();
    const {data:link,error}=await getAdminSupabase().auth.admin.generateLink({type:'recovery',email:parsed.data});
    if(!error && link.properties?.hashed_token) {
      // Generic subject avoids using untrusted profile data in a public action.
      await sendAccountLink(parsed.data,link.properties.hashed_token,'recovery',(await publicCampus()).campus_name);
    }
    return {ok:true,message:'Jika akun terdaftar, instruksi pemulihan dikirim ke email tersebut. Periksa kotak masuk dan spam.'};
  } catch(error) {return publicError(error);}
}
export async function setPasswordAction(data: FormData): Promise<ActionResult> {
  let target='';
  try {
    const password=z.string().min(12).max(128).safeParse(data.get('password'));
    if(!password.success || password.data!==data.get('confirm_password')) return {ok:false,message:'Gunakan sandi 12–128 karakter dan pastikan konfirmasi sama.'};
    const profile=await requireActor();
    const {error}=await (await getServerSupabase()).auth.updateUser({password:password.data});
    if(error) throw new AppError('VALIDATION','Sandi belum dapat diperbarui. Gunakan tautan baru atau sandi yang berbeda.');
    target=roleHome(profile.role);
  } catch(error) {return publicError(error);}
  return {ok:true,message:'Sandi diperbarui.',redirectTo:target};
}
export async function inviteAction(data: FormData): Promise<ActionResult> {
  try {
    await requireActor('admin');
    const input=z.object({email:emailInput,full_name:z.string().trim().min(3).max(150),role:z.enum(roles),nim_nip:z.string().trim().max(50)}).safeParse({email:data.get('email'),full_name:data.get('full_name'),role:data.get('role'),nim_nip:data.get('nim_nip')||''});
    if(!input.success) return {ok:false,message:'Nama, email, dan role wajib valid.'};
    await mailBudget(input.data.email); await verifyMail();
    const client=await getServerSupabase();
    const {data:existing,error:lookupError}=await client.from('profiles').select('id').eq('email',input.data.email).maybeSingle();
    if(lookupError) throw new AppError('SERVICE','Daftar akun tidak dapat diperiksa.');
    if(existing) throw new AppError('VALIDATION','Akun sudah tersedia. Gunakan Kirim ulang tautan pada akun tersebut.');
    const admin=getAdminSupabase();
    const {data:link,error}=await admin.auth.admin.generateLink({type:'invite',email:input.data.email,options:{data:{full_name:input.data.full_name,nim_nip:input.data.nim_nip}}});
    if(error || !link.user || !link.properties?.hashed_token) throw new AppError('SERVICE','Undangan belum dapat dibuat. Muat ulang daftar sebelum mencoba kembali.');
    const {error:roleError}=await client.rpc('manage_account',{p_id:link.user.id,p_role:input.data.role,p_active:true,p_reason:'Role awal ditetapkan melalui undangan administrator.'});
    if(roleError) throw new AppError('SERVICE','Akun dibuat sebagai pelapor; penetapan role gagal. Periksa daftar akun.');
    const {data:settings}=await client.from('campus_settings').select('campus_name').single();
    await sendAccountLink(input.data.email,link.properties.hashed_token,'invite',settings?.campus_name || 'Kampus');
    const {error:auditError}=await client.rpc('record_account_invitation',{p_id:link.user.id});
    if(auditError) throw new AppError('SERVICE','Email dikirim, tetapi audit pengiriman belum tersimpan. Hubungi pengelola.');
    revalidatePath('/admin/pengguna'); return {ok:true,message:'Undangan dikirim. Pengguna menetapkan sandinya melalui email.'};
  } catch(error) {revalidatePath('/admin/pengguna');return publicError(error);}
}
export async function resendAccountAction(data: FormData): Promise<ActionResult> {
  try {
    await requireActor('admin');
    const id=z.uuid().parse(data.get('user_id'));
    const client=await getServerSupabase();
    const {data:profile,error}=await client.from('profiles').select('email,is_active').eq('id',id).single();
    if(error || !profile?.is_active) throw new AppError('VALIDATION','Akun tidak tersedia atau nonaktif.');
    await mailBudget(profile.email); await verifyMail();
    const {data:link,error:linkError}=await getAdminSupabase().auth.admin.generateLink({type:'recovery',email:profile.email});
    if(linkError || !link.properties?.hashed_token) throw new AppError('SERVICE','Tautan baru belum dapat dibuat.');
    await sendAccountLink(profile.email,link.properties.hashed_token,'recovery',(await publicCampus()).campus_name);
    const {error:auditError}=await client.rpc('record_account_invitation',{p_id:id});
    if(auditError) throw new AppError('SERVICE','Pengiriman berhasil, tetapi audit belum tersimpan.');
    return {ok:true,message:'Tautan pengaturan sandi dikirim ulang.'};
  } catch(error) {return publicError(error);}
}
export async function manageAccountAction(data: FormData): Promise<ActionResult> {
  try {
    await requireActor('admin');
    const parsed=z.object({id:z.uuid(),role:z.enum(roles),active:z.enum(['true','false']).transform(value=>value==='true'),reason:z.string().trim().min(10).max(3000)}).safeParse({id:data.get('user_id'),role:data.get('role'),active:data.get('active'),reason:data.get('reason')});
    if(!parsed.success) return {ok:false,message:'Role, akun, dan alasan minimal 10 karakter wajib diisi.'};
    const {error}=await (await getServerSupabase()).rpc('manage_account',{p_id:parsed.data.id,p_role:parsed.data.role,p_active:parsed.data.active,p_reason:parsed.data.reason});
    if(error) throw new AppError(error.code==='42501'?'FORBIDDEN':'VALIDATION',error.message==='LAST_ADMIN'?'Admin aktif terakhir harus dipertahankan.':'Perubahan akun ditolak. Muat ulang dan periksa kewenangan Anda.');
    revalidatePath('/admin/pengguna');return {ok:true,message:'Akun diperbarui dan audit disimpan.'};
  } catch(error) {return publicError(error);}
}
