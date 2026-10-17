import {test,expect,type Page,type BrowserContext} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {createClient} from '@supabase/supabase-js';
import {randomBytes} from 'node:crypto';
const require=createRequire(process.cwd()+'/package.json');
require('@next/env').loadEnvConfig(process.cwd());
function databaseClient() {
  const {Client}=require('pg');
  const url=new URL(process.env.DATABASE_URL!);url.searchParams.delete('sslmode');
  return new Client({connectionString:url.toString(),connectionTimeoutMillis:15000,
    ssl:['localhost','127.0.0.1'].includes(url.hostname)?false:{rejectUnauthorized:true,ca:readFileSync(process.env.DATABASE_CA_CERT||'certs/supabase-prod-ca-2021.crt','utf8')},
  });
}
test.use({trace:'off',video:'off'}); // Auth link tokens/passwords never enter retained traces.
const fixture=JSON.parse(readFileSync('.test-secrets/fixtures.json','utf8'));
const admin=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY!,{auth:{persistSession:false,autoRefreshToken:false}});
async function login(page:Page,name:string) {
  const account=fixture.accounts[name];
  await page.goto('/login');await page.getByLabel('Email',{exact:true}).fill(account.email);await page.getByLabel('Sandi',{exact:true}).fill(account.password);await page.getByRole('button',{name:'Masuk',exact:true}).click();
}
for(const [name,home] of [['pelaporA','/lapor/dashboard'],['petugasA','/it/dashboard'],['admin','/admin/dashboard']]) {
  test(`real ${name} login refresh and logout`,async({page})=>{
    await login(page,name);await expect(page).toHaveURL(new RegExp(home+'$'));await page.reload();await expect(page.getByRole('button',{name:'Keluar'})).toBeVisible();
    await page.getByRole('button',{name:'Keluar'}).click();await expect(page).toHaveURL(/\/login$/);await page.goto(home);await expect(page).toHaveURL(/\/login$/);
  });
}
test('wrong and inactive login share a generic error',async({page})=>{
  await page.goto('/login');await page.getByLabel('Email',{exact:true}).fill(fixture.accounts.pelaporA.email);await page.getByLabel('Sandi',{exact:true}).fill('incorrect-password-for-testing');await page.getByRole('button',{name:'Masuk',exact:true}).click();await expect(page.getByRole('alert').filter({hasText:'Email atau sandi'})).toBeVisible();
  await login(page,'inactive');await expect(page.getByRole('alert').filter({hasText:'Email atau sandi'})).toBeVisible();await expect(page).toHaveURL(/\/login$/);
});
test('forged demo cookie cannot open protected real routes',async({page,context})=>{
  await context.addCookies([{name:'csirt_demo_role',value:'admin',url:test.info().project.use.baseURL!}]);await page.goto('/admin/dashboard');await expect(page).toHaveURL(/\/login$/);
});
test('separate contexts never exchange sessions',async({browser,baseURL})=>{
  const a=await browser.newContext({baseURL});const b=await browser.newContext({baseURL});
  try{const pa=await a.newPage();const pb=await b.newPage();await login(pa,'pelaporA');await login(pb,'pelaporB');await expect(pa.getByText('QA pelaporA',{exact:true})).toBeVisible();await expect(pb.getByText('QA pelaporB',{exact:true})).toBeVisible();await pa.reload();await expect(pa.getByText('QA pelaporA',{exact:true})).toBeVisible();}
  finally{await a.close();await b.close();}
});
test('invalid callback and external next cannot redirect outside the app',async({page})=>{
  await page.goto('/auth/confirm?token_hash=invalid&type=invite&next=https://attacker.example');await expect(page).toHaveURL(/\/login\?reason=invalid-link$/);await expect(page.getByRole('alert').filter({hasText:'Tautan tidak valid'})).toBeVisible();
  await page.goto('/auth/callback?code=invalid&next=//attacker.example');await expect(page).toHaveURL(/\/login\?reason=invalid-link$/);
});
test('admin can deactivate a fixture and next login is denied',async({page,browser,baseURL})=>{
  const operator=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,{auth:{persistSession:false,autoRefreshToken:false}});
  await operator.auth.signInWithPassword(fixture.accounts.admin);
  const target=fixture.accounts.petugasB;
  const other=await browser.newContext({baseURL});
  try{
    await login(page,'admin');await expect(page).toHaveURL(/\/admin\/dashboard$/);await page.goto('/admin/pengguna');
    const article=page.locator('article').filter({hasText:target.email});await article.getByLabel('Status akun').selectOption('false');await article.getByLabel('Alasan perubahan').fill('Menonaktifkan fixture melalui antarmuka admin.');await article.getByRole('button',{name:'Perbarui akun'}).click();await expect(article.getByRole('status')).toContainText('Akun diperbarui');
    const denied=await other.newPage();await login(denied,'petugasB');await expect(denied.getByRole('alert').filter({hasText:'Email atau sandi'})).toBeVisible();
  }finally{
    const response=await operator.rpc('manage_account',{p_id:target.id,p_role:'tim_it',p_active:true,p_reason:'Memulihkan fixture setelah pengujian browser.'});expect(response.error).toBeNull();await other.close();
  }
});
test('generated invite and recovery links set passwords, reject reuse and expiry',async({browser,baseURL})=>{
  test.setTimeout(90000);
  const email=`qa-activation-${randomBytes(5).toString('hex')}@example.invalid`;
  const password=randomBytes(24).toString('base64url');let id:string|undefined;
  const db=databaseClient();let connected=false;
  const contexts:BrowserContext[]=[];
  async function openToken(token:string,type:string) {const context=await browser.newContext();contexts.push(context);const page=await context.newPage();await page.goto(`${baseURL}/auth/confirm?token_hash=${encodeURIComponent(token)}&type=${type}&next=/auth/set-password`);return page;}
  try{
    const invite=await admin.auth.admin.generateLink({type:'invite',email,options:{data:{full_name:'QA Activation'}}});expect(invite.error).toBeNull();id=invite.data.user!.id;
    const page=await openToken(invite.data.properties!.hashed_token,'invite');await expect(page).toHaveURL(/\/auth\/set-password$/);
    await page.getByLabel('Sandi baru',{exact:true}).fill(password);await page.getByLabel('Konfirmasi sandi').fill(password);await page.getByRole('button',{name:'Simpan sandi'}).click();await expect(page).toHaveURL(/\/lapor\/dashboard$/);
    const reused=await openToken(invite.data.properties!.hashed_token,'invite');await expect(reused).toHaveURL(/reason=invalid-link/);
    const recovery=await admin.auth.admin.generateLink({type:'recovery',email});expect(recovery.error).toBeNull();
    const reset=await openToken(recovery.data.properties!.hashed_token,'recovery');await expect(reset).toHaveURL(/\/auth\/set-password$/);
    const nextPassword=randomBytes(24).toString('base64url');await reset.getByLabel('Sandi baru',{exact:true}).fill(nextPassword);await reset.getByLabel('Konfirmasi sandi').fill(nextPassword);await reset.getByRole('button',{name:'Simpan sandi'}).click();await expect(reset).toHaveURL(/\/lapor\/dashboard$/);
    const expired=await admin.auth.admin.generateLink({type:'recovery',email});expect(expired.error).toBeNull();
    await db.connect();connected=true;await db.query("update auth.users set recovery_sent_at=now()-interval '2 days' where id=$1",[id]);
    const stale=await openToken(expired.data.properties!.hashed_token,'recovery');await expect(stale).toHaveURL(/reason=invalid-link/);
  }finally{for(const context of contexts)await context.close();if(connected)await db.end();if(id)await admin.auth.admin.deleteUser(id);}
});
