import {test,expect} from '@playwright/test';
import {readFileSync,writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {randomUUID} from 'node:crypto';
import {createClient} from '@supabase/supabase-js';
const require=createRequire(process.cwd()+'/package.json');require('@next/env').loadEnvConfig(process.cwd());
test.use({trace:'off',video:'off'});
const f=JSON.parse(readFileSync('.test-secrets/fixtures.json','utf8'));
test('create persists, own pagination has exact totals and another reporter is denied',async({page,browser,baseURL})=>{
  test.setTimeout(180000);
  const client=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,{auth:{persistSession:false}});
  expect((await client.auth.signInWithPassword(f.accounts.pelaporA)).error).toBeNull();
  const before=await client.from('tickets').select('id',{count:'exact',head:true}).eq('reporter_id',f.accounts.pelaporA.id);expect(before.error).toBeNull();
  const title='Dugaan phishing sintetis '+randomUUID().slice(0,8);
  await page.goto('/login');await page.getByLabel('Email',{exact:true}).fill(f.accounts.pelaporA.email);await page.getByLabel('Sandi',{exact:true}).fill(f.accounts.pelaporA.password);await page.getByRole('button',{name:'Masuk',exact:true}).click();await expect(page).toHaveURL(/lapor\/dashboard$/);
  await page.goto('/lapor/buat');await page.getByLabel('Judul laporan').fill(title);await page.getByLabel('Kategori insiden').selectOption('Lainnya');
  await page.getByLabel('Deskripsi kejadian').fill('Data sintetis untuk pemeriksaan transaksi dan persistensi UI.');
  await page.getByLabel('Waktu kejadian').fill('2026-10-17T12:30');
  await page.getByRole('button',{name:'Kirim Laporan'}).click();await expect(page).toHaveURL(/lapor\/tiket\/[a-f0-9-]+$/);
  const id=page.url().split('/').at(-1)!;const number=await page.getByTestId('ticket-number').innerText();
  expect(number).toMatch(/^INC-\d{4}-\d{4,}$/);
  const stored=await client.from('tickets').select('*').eq('id',id).single();expect(stored.error).toBeNull();expect(stored.data.incident_time).toBe('2026-10-17T05:30:00+00:00');expect(stored.data.urgency).toBe('Belum Ditentukan');expect(stored.data.assigned_to).toBeNull();
  await expect(page.getByText('Tiket dibuat',{exact:true})).toBeVisible();await page.reload();await expect(page.getByRole('heading',{name:title,exact:true})).toBeVisible();
  // Enough rows to cross a page boundary, using the same public operation as the app.
  for(let n=0;n<11;n++){const result=await client.rpc('create_incident',{p_input:{title:'Pagination sintetis '+randomUUID().slice(0,8),category:'Lainnya',description:'Laporan uji sintetis untuk verifikasi pagination pemilik.',incident_time:null,incident_time_unknown:true,request_key:randomUUID()}});expect(result.error).toBeNull();}
  await page.goto('/lapor/dashboard');await expect(page.getByText('Total laporan:')).toHaveText('Total laporan: '+((before.count||0)+12));await expect(page.locator('main a[href^="/lapor/tiket/"]')).toHaveCount(10);await page.getByRole('link',{name:'Berikutnya'}).click();await expect(page).toHaveURL(/page=2/);
  await page.getByRole('button',{name:'Keluar'}).click();
  await page.goto('/login');await page.getByLabel('Email',{exact:true}).fill(f.accounts.pelaporA.email);await page.getByLabel('Sandi',{exact:true}).fill(f.accounts.pelaporA.password);await page.getByRole('button',{name:'Masuk',exact:true}).click();await expect(page).toHaveURL(/lapor\/dashboard$/);await page.goto('/lapor/tiket/'+id);await expect(page.getByTestId('ticket-number')).toHaveText(number);
  const other=await browser.newContext({baseURL});try{const p=await other.newPage();await p.goto('/login');await p.getByLabel('Email',{exact:true}).fill(f.accounts.pelaporB.email);await p.getByLabel('Sandi',{exact:true}).fill(f.accounts.pelaporB.password);await p.getByRole('button',{name:'Masuk',exact:true}).click();await expect(p).toHaveURL(/lapor\/dashboard$/);const denied=await p.goto('/lapor/tiket/'+id);expect([200,404]).toContain(denied?.status());await expect(p.getByRole('heading',{name:'Tiket tidak tersedia'})).toBeVisible();await expect(p.getByText('QA pelaporB',{exact:true})).toBeVisible();expect(await p.content()).not.toContain(title);}finally{await other.close();}
  writeFileSync('.test-secrets/core-ticket.json',JSON.stringify({id,number,title}));
});
