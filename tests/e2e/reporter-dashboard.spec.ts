import {test,expect,type Page} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {evidenceDirectory} from './support';

const f=JSON.parse(readFileSync('.test-secrets/fixtures.json','utf8'));
const extra=JSON.parse(readFileSync('.test-secrets/reporter-dashboard.json','utf8'));
async function login(page:Page,account=f.accounts.pelaporA){
 await page.goto('/login');await page.getByLabel('Email',{exact:true}).fill(account.email);await page.getByLabel('Sandi',{exact:true}).fill(account.password);await page.getByRole('button',{name:'Masuk',exact:true}).click();await expect(page).toHaveURL(/(lapor|it|admin)\/dashboard$/);
}

test('personal dashboard puts reports before activity and keeps advanced filters accessible',async({page})=>{
 test.setTimeout(120000);const errors:string[]=[];
 page.on('pageerror',e=>errors.push(e.name));page.on('console',m=>{if(/hydrat|did not match|Minified React error #(418|423|425)/i.test(m.text()))errors.push('hydration');});
 await login(page);
 for(const width of [360,768,1280]){
  await page.setViewportSize({width,height:900});await page.goto('/lapor/dashboard');
  await expect(page.getByRole('heading',{name:'Daftar laporan',exact:true})).toBeVisible();
  await expect(page.locator('main dl').first().locator('dt')).toHaveText(['Total laporan','Diterima','Diproses','Selesai']);
  await expect(page.getByRole('region',{name:'Distribusi status tiket'})).toHaveCount(0);
  await expect(page.getByRole('region',{name:'Diagram jumlah tiket per status'})).toHaveCount(0);
  await expect(page.getByRole('heading',{name:/Tiket per (urgensi|kategori)/})).toHaveCount(0);
  await expect(page.getByRole('combobox',{name:'Kategori',exact:true})).toBeHidden();
  const toggle=page.locator('summary').filter({hasText:'Filter lanjutan'});await toggle.focus();await expect(toggle).toBeFocused();
  expect(await toggle.evaluate(el=>getComputedStyle(el).outlineStyle)).not.toBe('none');await page.keyboard.press('Enter');
  await expect(page.getByRole('combobox',{name:'Kategori',exact:true})).toBeVisible();
  await expect(page.getByRole('combobox',{name:'Tiket per halaman'})).toHaveValue('20');
  await expect(page.locator('select[name="assignee"] option[value="inactive"]')).toHaveCount(0);
  expect(await page.locator('select[name="assignee"]').innerText()).not.toMatch(/nonaktif|pengalihan/);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  if(width<1280)expect(await page.locator('main').evaluate(el=>Boolean(el.compareDocumentPosition(document.querySelector('aside[aria-label="Pembaruan dan bantuan"]')!)&Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
  await page.keyboard.press('Enter');await expect(page.getByRole('combobox',{name:'Kategori',exact:true})).toBeHidden();
  await page.screenshot({path:`${evidenceDirectory('14a')}/pelapor-${width}.png`,fullPage:true});
 }
 await page.goto('/lapor/dashboard?category=Lainnya&page_size=50&sort=oldest');
 await expect(page.getByRole('combobox',{name:'Kategori',exact:true})).toBeVisible();
 await expect(page.getByRole('combobox',{name:'Kategori',exact:true})).toHaveValue('Lainnya');
 await page.locator('summary').filter({hasText:'Filter lanjutan'}).click();
 await page.getByLabel('Cari nomor/judul').fill('Pagination sintetis');await page.getByRole('button',{name:'Terapkan filter'}).click();
 await expect(page).toHaveURL(u=>u.searchParams.get('category')==='Lainnya'&&u.searchParams.get('page_size')==='50'&&u.searchParams.get('sort')==='oldest'&&u.searchParams.get('search')==='Pagination sintetis');
 await expect(page.getByRole('combobox',{name:'Kategori',exact:true})).toBeVisible();
 await page.getByRole('link',{name:'Reset filter',exact:true}).click();await expect(page).toHaveURL(/\/lapor\/dashboard$/);
 await expect(page.getByRole('combobox',{name:'Kategori',exact:true})).toBeHidden();expect(errors).toEqual([]);
});

test('empty reporter sees genuine zero counts and an action to create the first report',async({page})=>{
 await login(page,extra.accounts.empty);
 await expect(page.locator('main dl').first().locator('dd')).toHaveText(['0','0','0','0']);
 await expect(page.locator('main dl a')).toHaveCount(0);
 await expect(page.getByText('Anda belum membuat laporan.',{exact:false})).toBeVisible();
 await expect(page.locator('main a[href^="/lapor/tiket/"]')).toHaveCount(0);
 await expect(page.getByText('Belum ada notifikasi.',{exact:false})).toBeVisible();
 await expect(page.getByText('Kontak bantuan belum ditetapkan.',{exact:true})).toBeVisible();
 await expect(page.getByText('Jam layanan belum ditetapkan.',{exact:true})).toBeVisible();
 await page.screenshot({path:evidenceDirectory('14a')+'/pelapor-kosong.png',fullPage:true});
 await page.getByRole('link',{name:'Buat laporan pertama',exact:true}).click();await expect(page).toHaveURL(/\/lapor\/buat$/);
});

test('single report retains all required filters and public updates without internal account details',async({page})=>{
 test.setTimeout(120000);await login(page,extra.accounts.one);
 await expect(page.locator('main dl').first().locator('dd')).toHaveText(['1','1','0','0']);
 await expect(page.locator('main a[href^="/lapor/tiket/"]')).toHaveCount(1);
 await page.locator('summary').filter({hasText:'Filter lanjutan'}).click();
 const person=page.getByRole('combobox',{name:'Petugas',exact:true});await expect(person.locator('option',{hasText:'QA 14A inactiveStaff'})).toHaveText('QA 14A inactiveStaff');
 await person.selectOption(extra.accounts.inactiveStaff.id);await page.getByRole('combobox',{name:'Urgensi',exact:true}).selectOption('Belum Ditentukan');await page.getByRole('combobox',{name:'Kategori',exact:true}).selectOption('Lainnya');
 await page.getByLabel('Dari tanggal').fill('2000-01-01');await page.getByLabel('Sampai tanggal').fill('2099-12-31');await page.getByLabel('Cari nomor/judul').fill(extra.ticket.ticket_number);
 await page.getByRole('button',{name:'Terapkan filter'}).click();await expect(page.locator('main a[href^="/lapor/tiket/"]')).toHaveCount(1);
 const filter=new URL(page.url()).searchParams;for(const key of ['search','category','urgency','assignee','from','to'])expect(filter.get(key)).toBeTruthy();
 await page.getByRole('link',{name:'Lihat tiket Diterima',exact:true}).click();
 await expect(page).toHaveURL(u=>u.searchParams.get('status')==='Diterima');
 await expect(page.getByRole('combobox',{name:'Status',exact:true})).toHaveValue('Diterima');
 for(const key of ['search','category','urgency','assignee','from','to'])expect(new URL(page.url()).searchParams.get(key)).toBe(filter.get(key));
 await expect(page.locator('main a[href^="/lapor/tiket/"]')).toHaveCount(1);
 await page.goBack();await expect(page).toHaveURL(u=>u.searchParams.get('status')==='');await expect(page.getByRole('combobox',{name:'Status',exact:true})).toHaveValue('');
 await page.goForward();await expect(page).toHaveURL(u=>u.searchParams.get('status')==='Diterima');await expect(page.getByRole('combobox',{name:'Status',exact:true})).toHaveValue('Diterima');
 await page.locator('main a[href^="/lapor/tiket/"]').click();await expect(page.getByText('Pesan publik sintetis 14A',{exact:true})).toBeVisible();
 expect(await page.content()).not.toMatch(/INTERNAL_MESSAGE_14A|INTERNAL_EVENT_14A/);
 await page.goto('/lapor/dashboard');await page.screenshot({path:evidenceDirectory('14a')+'/pelapor-satu.png',fullPage:true});
});

test('no-match filters, out-of-range pages and invalid parameters remain distinct',async({page})=>{
 await login(page,extra.accounts.one);await page.getByLabel('Cari nomor/judul').fill('14a-no-match-912cd');await page.getByRole('button',{name:'Terapkan filter'}).click();
 await expect(page.getByText('Tidak ada laporan yang cocok dengan filter.',{exact:true})).toBeVisible();await expect(page.getByRole('link',{name:'Buat laporan pertama',exact:true})).toHaveCount(0);
 await page.goto('/lapor/dashboard?page=999&category=Lainnya');await expect(page.getByText('Halaman ini di luar rentang hasil.',{exact:false})).toBeVisible();
 await page.getByRole('link',{name:'Buka halaman pertama',exact:true}).click();await expect(page).toHaveURL(u=>u.searchParams.get('page')==='1'&&u.searchParams.get('category')==='Lainnya');await expect(page.locator('main a[href^="/lapor/tiket/"]')).toHaveCount(1);
 await page.goto('/lapor/dashboard?page_size=101');await expect(page.getByRole('alert').filter({hasText:'Parameter filter tidak valid'})).toBeVisible();
});

test('TI and admin keep operational charts and reassignment while their personal view stays compact',async({page})=>{
 test.setTimeout(120000);
 for(const name of ['petugasA','admin']){
  await login(page,f.accounts[name]);
  await expect(page.getByRole('region',{name:'Distribusi status tiket'})).toBeVisible();
  await expect(page.locator('select[name="assignee"] option[value="inactive"]')).toHaveCount(1);
  await expect(page.locator('select[name="assignee"] option').filter({hasText:'QA 14A inactiveStaff (nonaktif)'})).toHaveCount(1);
  await page.goto('/lapor/dashboard');await expect(page.getByRole('heading',{name:'Laporan Saya',exact:true})).toBeVisible();
  await expect(page.getByRole('region',{name:'Distribusi status tiket'})).toHaveCount(0);await expect(page.locator('select[name="assignee"] option[value="inactive"]')).toHaveCount(0);
  await page.getByRole('button',{name:'Keluar',exact:true}).click();await expect(page).toHaveURL(/login$/);
 }
});
