import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {readFileSync,writeFileSync} from 'node:fs';
import {randomBytes} from 'node:crypto';
import {createClient} from '@supabase/supabase-js';
import nextEnv from '@next/env';
nextEnv.loadEnvConfig(process.cwd());
const mode=process.argv[2], path='.test-secrets/mail-e2e.json';
const base=process.env.TEST_BASE_URL||'http://localhost:3000';
const f=JSON.parse(readFileSync('.test-secrets/fixtures.json','utf8'));
const admin=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false}});
let state;
if(mode==='invite'){state={email:'rahmatrafiindrayani+csirtqa'+Date.now()+'@gmail.com',password:randomBytes(24).toString('base64url')};writeFileSync(path,JSON.stringify(state));}
else state=JSON.parse(readFileSync(path,'utf8'));
const browser=await chromium.launch({headless:true});
try {
 const page=await browser.newPage();
 if(mode==='invite') {
  await page.goto(base+'/login');await page.getByLabel('Email',{exact:true}).fill(f.accounts.admin.email);await page.getByLabel('Sandi',{exact:true}).fill(f.accounts.admin.password);await page.getByRole('button',{name:'Masuk',exact:true}).click();await page.waitForURL(/admin\/dashboard$/);
  await page.goto(base+'/admin/pengguna');
  const form=page.locator('form').filter({has:page.getByRole('button',{name:'Kirim undangan',exact:true})});
  await form.locator('input[name="email"]').fill(state.email);await form.locator('input[name="full_name"]').fill('QA Email Delivery');await form.locator('select[name="role"]').selectOption('pelapor');
  await form.getByRole('button',{name:'Kirim undangan',exact:true}).click();await form.getByRole('status').filter({hasText:'Undangan dikirim'}).waitFor({timeout:60000});
  console.log(JSON.stringify({ok:true,step:mode,email:state.email}));
 } else if(mode==='request-reset') {
  await page.goto(base+'/lupa-sandi');await page.getByLabel('Email',{exact:true}).fill(state.email);await page.getByRole('button',{name:/Kirim/}).click();await page.getByRole('status').waitFor({timeout:60000});console.log(JSON.stringify({ok:true,step:mode,email:state.email}));
 } else if(mode==='complete-invite'||mode==='complete-reset') {
  const link=mode==='complete-invite'?state.inviteLink:state.resetLink;assert.ok(link);
  const parsed=new URL(link);assert.equal(parsed.origin,new URL(base).origin);
  await page.goto(link);await page.waitForURL(/auth\/set-password$/);
  if(mode==='complete-reset')state.password=randomBytes(24).toString('base64url');
  await page.getByLabel('Sandi baru',{exact:true}).fill(state.password);await page.getByLabel('Konfirmasi sandi').fill(state.password);await page.getByRole('button',{name:'Simpan sandi'}).click();await page.waitForURL(/lapor\/dashboard$/);
  await page.getByRole('button',{name:'Keluar'}).click();await page.waitForURL(/login$/);
  await page.getByLabel('Email',{exact:true}).fill(state.email);await page.getByLabel('Sandi',{exact:true}).fill(state.password);await page.getByRole('button',{name:'Masuk',exact:true}).click();await page.waitForURL(/lapor\/dashboard$/);
  const c=await browser.newContext();const reused=await c.newPage();await reused.goto(link);await reused.waitForURL(/reason=invalid-link/);await c.close();
  writeFileSync(path,JSON.stringify(state));console.log(JSON.stringify({ok:true,step:mode,login:true,reuseDenied:true}));
 } else if(mode==='cleanup') {
  const q=await admin.from('profiles').select('id').eq('email',state.email).single();assert.equal(q.error,null);assert.match(state.email,/\+csirtqa\d+@gmail.com$/);assert.equal((await admin.auth.admin.deleteUser(q.data.id)).error,null);
  console.log(JSON.stringify({ok:true,step:mode}));
 } else throw new Error('Unknown step');
} catch(e) {console.error(JSON.stringify({ok:false,step:mode,error:e.name}));process.exitCode=1;}
finally{await browser.close();}
