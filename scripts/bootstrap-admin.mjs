import { createClient } from '@supabase/supabase-js';
import nodemailer from 'nodemailer';
import { smtpOptions } from '../src/lib/mail-config.mjs';
import { databaseClient, safeDatabaseError } from './database.mjs';
const emailIndex=process.argv.indexOf('--email');
const email=process.env.ADMIN_EMAIL || (emailIndex>=0?process.argv[emailIndex+1]:undefined);
const name=process.env.ADMIN_NAME || 'Admin Kampus';
const db=databaseClient();let connected=false;let transport;
try {
  if(!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw Object.assign(new Error('Provide ADMIN_EMAIL or --email'),{code:'ADMIN_EMAIL_REQUIRED'});
  const base=new URL(process.env.APP_URL || 'http://localhost:3000');
  if(base.protocol!=='https:' && !['localhost','127.0.0.1'].includes(base.hostname)) throw Object.assign(new Error('APP_URL origin invalid'),{code:'INVALID_ORIGIN'});
  transport=nodemailer.createTransport(smtpOptions(process.env));
  await transport.verify(); // Fail before creating/promoting an account if SMTP is unusable.
  await db.connect();connected=true;
  const existing=await db.query('select id,role from public.profiles where lower(email)=lower($1)',[email]);
  const admin=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
  const type=existing.rows.length?'recovery':'invite';
  const {data,error}=await admin.auth.admin.generateLink(type==='invite'?{type,email,options:{data:{full_name:name}}}:{type,email});
  if(error || !data.user || !data.properties?.hashed_token) throw Object.assign(new Error('Link generation failed'),{code:error?.code||'AUTH_LINK_FAILED'});
  await db.query('begin');
  await db.query("update public.profiles set role='admin',is_active=true where id=$1",[data.user.id]);
  await db.query("insert into public.audit_events(actor_id,action,target_id,details) values($1::uuid,'Bootstrap admin',$1::uuid::text,'{\"source\":\"trusted local CLI\"}')",[data.user.id]);
  await db.query('commit');
  const link=new URL('/auth/confirm',base.origin);link.searchParams.set('token_hash',data.properties.hashed_token);link.searchParams.set('type',type);link.searchParams.set('next','/auth/set-password');
  const campus=(await db.query('select campus_name from public.campus_settings where id')).rows[0].campus_name;
  const result=await transport.sendMail({from:process.env.EMAIL_FROM,to:email,subject:`Aktivasi Admin — ${campus}`,text:`${campus}\n\nAkun admin telah disiapkan. Tetapkan sandi melalui tautan berikut:\n${link}\n\nTautan bersifat pribadi dan dibatasi masa berlaku oleh Supabase Auth.`});
  if(!result.accepted?.length || result.rejected?.length) throw Object.assign(new Error('Delivery not accepted'),{code:'MAIL_NOT_ACCEPTED'});
  console.log(JSON.stringify({ok:true,accountReady:true,emailAccepted:true,password:'Chosen by owner through email; never printed or stored by bootstrap.'}));
} catch(error) {if(connected) await db.query('rollback').catch(()=>{});safeDatabaseError(error);}
finally {transport?.close();await db.end().catch(()=>{});}
