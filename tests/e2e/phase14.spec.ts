import {test,expect,type Page} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {createHmac,randomUUID} from 'node:crypto';
import {createRequire} from 'node:module';
import {createClient} from '@supabase/supabase-js';
const require=createRequire(process.cwd()+'/package.json');require('@next/env').loadEnvConfig(process.cwd());
test.use({trace:'off',video:'off'});
const f=JSON.parse(readFileSync('.test-secrets/fixtures.json','utf8'));
async function login(page:Page,name:string){await page.goto('/login');await page.getByLabel('Email',{exact:true}).fill(f.accounts[name].email);await page.getByLabel('Sandi',{exact:true}).fill(f.accounts[name].password);await page.getByRole('button',{name:'Masuk',exact:true}).click();await expect(page).toHaveURL(/(lapor|it|admin)\/dashboard$/);}
test('admin audit filters correlate public message with request, pagination and immutable UI',async({page})=>{
 await login(page,'admin');await page.goto('/admin/audit-log');await expect(page.getByRole('heading',{name:'Jejak Audit',exact:true})).toBeVisible();await expect(page.getByRole('region',{name:'Hasil audit'}).locator('article')).toHaveCount(20);
 await page.getByRole('link',{name:'Berikutnya',exact:true}).click();await expect(page).toHaveURL(u=>u.searchParams.get('page')==='2');await expect(page.getByRole('navigation',{name:'Halaman audit'})).toContainText('Halaman 2');
 const t=JSON.parse(readFileSync('.test-secrets/core-ticket.json','utf8'));await page.getByLabel('Objek / ID tiket').fill(t.id);await page.getByRole('button',{name:'Terapkan filter audit'}).click();await expect(page.getByRole('region',{name:'Hasil audit'}).locator('article').first()).toContainText(t.id);await expect(page.getByRole('navigation',{name:'Halaman audit'})).toContainText('Halaman 1');
 await page.getByLabel('Tindakan',{exact:true}).fill('Pesan publik');await page.getByRole('button',{name:'Terapkan filter audit'}).click();await expect(page.getByRole('region',{name:'Hasil audit'}).locator('article').first()).toContainText('Pesan publik');await expect(page.getByRole('button',{name:/Hapus|Edit/})).toHaveCount(0);
 await page.goto('/admin/audit-log?actor=invalid');await expect(page.getByRole('alert').filter({hasText:'Parameter audit tidak valid'})).toBeVisible();
});
test('login action blocks the sixth failure across identities on the same local IP',async({page})=>{
 test.setTimeout(120000);expect(f.project).toBe(new URL(process.env.NEXT_PUBLIC_SUPABASE_URL!).hostname);
 const account=f.accounts.inactive;expect(account.email.endsWith('@example.invalid')).toBe(true);const secret=process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY!;
 const digest=createHmac('sha256',secret).update('login:email:'+account.email).digest('hex');const {Client}=require('pg');const url=new URL(process.env.DATABASE_URL!);url.searchParams.delete('sslmode');
 const db=new Client({connectionString:url.toString(),connectionTimeoutMillis:15000,ssl:['localhost','127.0.0.1'].includes(url.hostname)?false:{rejectUnauthorized:true,ca:readFileSync(process.env.DATABASE_CA_CERT||'certs/supabase-prod-ca-2021.crt','utf8')}});
 try{
  await db.connect();await page.goto('/login');await page.getByLabel('Email',{exact:true}).fill(account.email);await page.getByLabel('Sandi',{exact:true}).fill(account.password);
  await page.getByRole('button',{name:'Masuk',exact:true}).click();await expect(page.getByRole('alert').filter({hasText:'Email atau sandi'})).toBeVisible();
  await page.getByLabel('Sandi',{exact:true}).fill('incorrect-'+randomUUID());
  for(let n=0;n<4;n++){await page.getByRole('button',{name:'Masuk',exact:true}).click();await expect(page.getByRole('alert').filter({hasText:'Email atau sandi'})).toBeVisible();}
  await page.getByLabel('Email',{exact:true}).fill(f.accounts.pelaporB.email);await page.getByRole('button',{name:'Masuk',exact:true}).click();await expect(page.getByRole('alert').filter({hasText:'Terlalu banyak percobaan masuk'})).toBeVisible();
  const rows=(await db.query('select count(*)::int n from csirt_private.login_attempts where subjects @> array[$1] and failed',[digest])).rows;expect(rows[0].n).toBe(5);
 }finally{await db.query('delete from csirt_private.login_attempts where subjects @> array[$1]',[digest]);await db.end();}
});
test('reporter sees linked followup as public message and review guidance after completion',async({page})=>{
 await login(page,'pelaporA');const t=JSON.parse(readFileSync('.test-secrets/core-ticket.json','utf8'));const response=await page.goto('/lapor/tiket/'+t.id);expect(response?.headers()['x-correlation-id']).toMatch(/^[a-f0-9-]{36}$/i);
 const conversation=page.getByRole('heading',{name:'Percakapan tiket',exact:true}).locator('..');await expect(conversation.getByText('Bukti gambar susulan.',{exact:true})).toHaveCount(1);const image=conversation.getByRole('link',{name:'Buka gambar pesan',exact:true});await expect(image).toHaveCount(1);expect((await page.request.get((await image.getAttribute('href'))!)).status()).toBe(200);
 await expect(page.getByText(/Setelah Selesai, pelapor dapat meminta peninjauan/)).toBeVisible();await expect(page.getByLabel('Keterangan bukti (opsional)')).toBeVisible();await expect(page.getByRole('combobox',{name:'Visibilitas pesan'})).toHaveCount(0);
 await page.goto('/admin/audit-log');await expect(page.getByRole('heading',{name:'Jejak Audit',exact:true})).toHaveCount(0);
 await page.goto('/lapor/buat');await page.getByText('Panduan kategori dan bantuan',{exact:true}).click();await expect(page.getByText('Jangan sertakan sandi, OTP atau secret.',{exact:false})).toBeVisible();
});
test('web request correlation overrides forged header and matches stored audit without message body',async({page})=>{
 await login(page,'pelaporA');const t=JSON.parse(readFileSync('.test-secrets/core-ticket.json','utf8'));await page.goto('/lapor/tiket/'+t.id);
 const forged='11111111-1111-4111-8111-111111111111';await page.setExtraHTTPHeaders({'x-correlation-id':forged});const body='Permintaan peninjauan sintetis '+randomUUID();await page.getByLabel('Pesan tambahan').fill(body);
 const waiting=page.waitForResponse(r=>r.request().method()==='POST'&&!!r.request().headers()['next-action']);await page.getByRole('button',{name:'Kirim pesan',exact:true}).click();const response=await waiting;const cid=response.headers()['x-correlation-id'];expect(cid).toMatch(/^[a-f0-9-]{36}$/i);expect(cid).not.toBe(forged);await expect(page.getByRole('status')).toContainText('Pesan ditambahkan');
 const operator=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,{auth:{persistSession:false,autoRefreshToken:false}});expect((await operator.auth.signInWithPassword(f.accounts.admin)).error).toBeNull();
 const audit=await operator.rpc('search_audit',{p_filter:{target:t.id,correlation:cid,action:'Pesan publik'}});expect(audit.error).toBeNull();expect(audit.data.total).toBe(1);expect(audit.data.events[0].actor_id).toBe(f.accounts.pelaporA.id);expect(JSON.stringify(audit.data.events[0].details)).not.toContain(body);
});
