import {evidenceDirectory} from './support';
import {test,expect,type Page} from '@playwright/test';
import {readFileSync} from 'node:fs';
const f=JSON.parse(readFileSync('.test-secrets/fixtures.json','utf8'));
test.use({trace:'off',video:'off'});
async function login(p:Page,name:string){await p.goto('/login');await p.getByLabel('Email',{exact:true}).fill(f.accounts[name].email);await p.getByLabel('Sandi',{exact:true}).fill(f.accounts[name].password);await p.getByRole('button',{name:'Masuk',exact:true}).click();await expect(p).toHaveURL(/(it|admin)\/dashboard$/);}
test('staff finds, claims, triages and admin can reassign the same incident',async({page,browser,baseURL})=>{
 test.setTimeout(180000);const t=JSON.parse(readFileSync('.test-secrets/core-ticket.json','utf8'));
 await login(page,'petugasA');await page.getByLabel('Cari nomor/judul').fill(t.number);await page.getByRole('button',{name:'Terapkan filter'}).click();await expect(page.getByRole('heading',{name:'Daftar Tiket (1)'})).toBeVisible();await page.getByRole('link',{name:t.number,exact:true}).click();await expect(page.getByTestId('ticket-number')).toHaveText(t.number);
 await page.getByLabel('Alasan mengambil tiket').fill('Mengambil tanggung jawab atas laporan sintetis ini.');await page.getByRole('button',{name:'Ambil tiket',exact:true}).click();await expect(page.getByLabel('Urgensi resmi')).toBeVisible();
 await page.getByLabel('Urgensi resmi').selectOption('Tinggi');await page.getByLabel('Alasan urgensi').fill('Potensi akses akun uji membutuhkan pemeriksaan segera.');await page.getByRole('button',{name:'Simpan triase'}).click();await expect(page.getByRole('status').filter({hasText:'Perubahan tersimpan'})).toBeVisible();await page.reload();await expect(page.getByText('Tinggi',{exact:true}).first()).toBeVisible();
 const directory=evidenceDirectory('06');await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:directory+'/triage-assigned.png',fullPage:true});
 const context=await browser.newContext({baseURL});try{const admin=await context.newPage();await login(admin,'admin');await admin.goto('/it/tiket/'+t.id);
 await admin.getByLabel('Petugas tujuan').selectOption(f.accounts.petugasB.id);await admin.getByLabel('Alasan penugasan/pengalihan').fill('Pengalihan sintetis untuk pemeriksaan alur penugasan admin.');await admin.getByRole('button',{name:'Tetapkan petugas'}).click();await expect(admin.getByRole('status').filter({hasText:'Perubahan tersimpan'})).toBeVisible();await admin.reload();
 await page.reload();await expect(page.getByRole('button',{name:'Simpan triase'})).toHaveCount(0);
 await admin.getByLabel('Petugas tujuan').selectOption(f.accounts.petugasA.id);await admin.getByLabel('Alasan penugasan/pengalihan').fill('Mengembalikan penugasan sintetis untuk demo penanganan berikutnya.');await admin.getByRole('button',{name:'Tetapkan petugas'}).click();await expect(admin.getByRole('status').filter({hasText:'Perubahan tersimpan'})).toBeVisible();
 }finally{await context.close();}
 await page.goto('/it/dashboard');await expect(page.locator('tbody tr')).toHaveCount(10);await page.getByRole('link',{name:'Berikutnya'}).click();await expect(page).toHaveURL(/page=2/);
});
