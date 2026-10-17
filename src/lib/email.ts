import 'server-only';
import nodemailer from 'nodemailer';
import { AppError } from './errors';
import { applicationOrigin } from './auth-links';
import { smtpOptions } from './mail-config.mjs';
export function mailTransport() {
  const env=process.env;
  if(!['EMAIL_HOST','EMAIL_PORT','EMAIL_USER','EMAIL_PASS','EMAIL_FROM'].every(k=>!!env[k])) throw new AppError('SERVICE','Layanan email belum dikonfigurasi. Hubungi administrator.');
  return nodemailer.createTransport(smtpOptions(env));
}
export async function verifyMail() {
  const transport=mailTransport();
  try {await transport.verify();}
  catch {throw new AppError('SERVICE','Layanan email belum tersedia. Hubungi administrator atau coba lagi nanti.');}
  finally {transport.close();}
}
export async function sendAccountLink(email: string, token: string, type:'invite'|'recovery',campusName: string) {
  const target=new URL('/auth/confirm',applicationOrigin(process.env));
  target.searchParams.set('token_hash',token);target.searchParams.set('type',type);target.searchParams.set('next','/auth/set-password');
  const transport=mailTransport();
  try {
    const result=await transport.sendMail({from:process.env.EMAIL_FROM,to:email,
      subject:`${type==='invite'?'Aktivasi akun':'Pemulihan sandi'} — ${campusName}`,
      text:`${campusName}\n\nBuka tautan berikut untuk menetapkan sandi akun Anda:\n${target.toString()}\n\nTautan dibatasi masa berlaku oleh Supabase Auth dan hanya dapat dipakai sesuai ketentuannya. Jika tidak meminta akses ini, abaikan pesan dan hubungi pengelola.`,
    });
    if(!result.accepted?.length || result.rejected?.length) throw new Error('Mail not accepted');
  } catch {throw new AppError('SERVICE','Email belum berhasil dikirim. Akun yang sudah dibuat tetap tersimpan; administrator dapat mengirim ulang tautan.');}
  finally {transport.close();}
}
