import {test,expect,type Page} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import {createRequire} from 'node:module';
import {createClient} from '@supabase/supabase-js';
const require=createRequire(process.cwd()+'/package.json');require('@next/env').loadEnvConfig(process.cwd());
const f=JSON.parse(readFileSync('.test-secrets/fixtures.json','utf8'));
test.use({trace:'off',video:'off'});
async function login(p:Page,name:string){await p.goto('/login');await p.getByLabel('Email',{exact:true}).fill(f.accounts[name].email);await p.getByLabel('Sandi',{exact:true}).fill(f.accounts[name].password);await p.getByRole('button',{name:'Masuk',exact:true}).click();await expect(p).toHaveURL(/(lapor|it|admin)\/dashboard$/);}
function client(){return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,{auth:{persistSession:false,autoRefreshToken:false}});}
function database(){const {Client}=require('pg');const url=new URL(process.env.DATABASE_URL!);url.searchParams.delete('sslmode');return new Client({connectionString:url.toString(),connectionTimeoutMillis:15000,ssl:['localhost','127.0.0.1'].includes(url.hostname)?false:{rejectUnauthorized:true,ca:readFileSync(process.env.DATABASE_CA_CERT||'certs/supabase-prod-ca-2021.crt','utf8')}});}
test('latest incident and evidence deny another reporter and anonymous requests',async({page,browser,baseURL})=>{
 const t=JSON.parse(readFileSync('.test-secrets/core-ticket.json','utf8'));await login(page,'pelaporB');const response=await page.goto('/lapor/tiket/'+t.id);expect([200,404]).toContain(response?.status());await expect(page.getByRole('heading',{name:'Tiket tidak tersedia'})).toBeVisible();expect(await page.content()).not.toContain(t.title);expect((await page.request.get('/api/evidence/'+t.attachmentId)).status()).toBe(404);
 const c=await browser.newContext({baseURL});try{const p=await c.newPage();await p.goto('/lapor/tiket/'+t.id);await expect(p).toHaveURL(/login$/);expect(await p.content()).not.toContain(t.title);expect((await c.request.get('/api/evidence/'+t.attachmentId)).status()).toBe(403);}finally{await c.close();}
});
test('lost action response and polling retry preserve one message and entered text',async({page})=>{
 test.setTimeout(120000);const t=JSON.parse(readFileSync('.test-secrets/core-ticket.json','utf8'));const c=client();expect((await c.auth.signInWithPassword(f.accounts.pelaporA)).error).toBeNull();
 await page.clock.install();await login(page,'pelaporA');await page.goto('/lapor/tiket/'+t.id);await page.bringToFront();
 let abortOnce=true;
 await page.route('**/lapor/tiket/'+t.id+'*',async route=>{if(abortOnce&&route.request().method()==='POST'&&route.request().headers()['next-action']){abortOnce=false;await route.fetch();await route.abort('failed');}else await route.continue();});
 const body='RETRY_JARINGAN_SINTETIS_'+randomUUID();await page.getByLabel('Pesan tambahan').fill(body);await page.getByRole('button',{name:'Kirim pesan'}).click();await expect(page.getByRole('alert').filter({hasText:'Tindakan tidak dapat diselesaikan'})).toBeVisible();await expect(page.getByLabel('Pesan tambahan')).toHaveValue(body);
 let rows=await c.from('ticket_messages').select('id',{count:'exact'}).eq('ticket_id',t.id).eq('body',body);expect(rows.error).toBeNull();expect(rows.count).toBe(1);
 await page.clock.fastForward(60001);await expect(page.getByText(body,{exact:true}).first()).toBeVisible();await expect(page.getByLabel('Pesan tambahan')).toHaveValue(body);
 await page.getByRole('button',{name:'Kirim pesan'}).click();await expect(page.getByRole('status').filter({hasText:'Pesan ditambahkan'})).toBeVisible();await expect(page.getByLabel('Pesan tambahan')).toHaveValue('');
 rows=await c.from('ticket_messages').select('id',{count:'exact'}).eq('ticket_id',t.id).eq('body',body);expect(rows.error).toBeNull();expect(rows.count).toBe(1);
});
test('database read failure is distinct from genuine zero results in staff and personal queues',async({page})=>{
 test.setTimeout(120000);const db=database();let original:string|undefined,installed=false;
 const marker='QA_READ_FAILURE_'+randomUUID();expect(f.accounts.petugasA.id).toMatch(/^[a-f0-9-]{36}$/);
 try{
  await db.connect();original=(await db.query("select pg_get_functiondef('public.search_incidents(jsonb)'::regprocedure) as body")).rows[0].body;
  const anchor=' if public.current_user_role() is null then';expect(original).toContain(anchor);
  expect(f.accounts.pelaporA.id).toMatch(/^[a-f0-9-]{36}$/);
  const modified=original!.replace(anchor,` if auth.uid() in ('${f.accounts.petugasA.id}'::uuid,'${f.accounts.pelaporA.id}'::uuid) and p_filter->>'search'='${marker}' then raise exception 'QA_READ_FAILURE' using errcode='XX000'; end if;\n`+anchor);
  for(const [name,path] of [['petugasA','/it/dashboard'],['pelaporA','/lapor/dashboard']]){
   await db.query(modified);installed=true;
   await login(page,name);await page.goto(path+'?search='+marker);await expect(page.getByRole('alert').filter({hasText:'Data belum dapat dimuat'})).toBeVisible();await expect(page.getByRole('heading',{name:'Daftar Tiket (0)'})).toHaveCount(0);await expect(page.getByText('Tidak ada laporan yang cocok dengan filter.',{exact:true})).toHaveCount(0);
   await db.query(original);installed=false;await page.getByRole('button',{name:'Coba lagi',exact:true}).click();
   if(name==='pelaporA')await expect(page.getByText('Tidak ada laporan yang cocok dengan filter.',{exact:true})).toBeVisible();
   else await expect(page.getByRole('heading',{name:'Daftar Tiket (0)'})).toBeVisible();
   await page.getByRole('button',{name:'Keluar',exact:true}).click();await expect(page).toHaveURL(/login$/);
  }
 }finally{if(installed&&original)await db.query(original);await db.end();}
});

test('inactive assigned staff remain identified and existing sessions lose access',async({page,browser,baseURL})=>{
 const t=JSON.parse(readFileSync('.test-secrets/core-ticket.json','utf8'));
 const operator=client();expect((await operator.auth.signInWithPassword(f.accounts.admin)).error).toBeNull();
 const staff=client();expect((await staff.auth.signInWithPassword(f.accounts.petugasB)).error).toBeNull();
 const context=await browser.newContext({baseURL});
 try{
  const existing=await context.newPage();await login(existing,'petugasB');
  expect((await operator.rpc('manage_account',{p_id:f.accounts.petugasB.id,p_role:'tim_it',p_active:false,p_reason:'Pengujian sesi aktif dan penugasan akun nonaktif sintetis.'})).error).toBeNull();
  await existing.goto('/it/dashboard');await expect(existing).toHaveURL(/login$/);
  const denied=await staff.from('tickets').select('id').eq('id',t.id);expect(denied.data?.length||0).toBe(0);
  await login(page,'admin');await page.goto('/it/tiket/'+t.id);await expect(page.getByText('Petugas: QA petugasB (nonaktif)',{exact:true})).toBeVisible();
  await expect(page.getByLabel('Petugas tujuan').locator('option').filter({hasText:'QA petugasB'})).toHaveCount(0);
  await page.goto('/it/dashboard');await expect(page.getByRole('combobox',{name:'Petugas',exact:true}).locator('option').filter({hasText:'QA petugasB (nonaktif)'})).toHaveCount(1);
 }finally{
  expect((await operator.rpc('manage_account',{p_id:f.accounts.petugasB.id,p_role:'tim_it',p_active:true,p_reason:'Memulihkan fixture setelah pengujian sesi aktif.'})).error).toBeNull();await context.close();
 }
});
