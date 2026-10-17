import {evidenceDirectory} from './support';
import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
test.use({trace:'off',video:'off'});
test('reporter sees final outcome and can read only their notifications',async({page})=>{
 const f=JSON.parse(readFileSync('.test-secrets/fixtures.json','utf8')),t=JSON.parse(readFileSync('.test-secrets/core-ticket.json','utf8'));
 await page.goto('/login');await page.getByLabel('Email',{exact:true}).fill(f.accounts.pelaporA.email);await page.getByLabel('Sandi',{exact:true}).fill(f.accounts.pelaporA.password);await page.getByRole('button',{name:'Masuk',exact:true}).click();await expect(page).toHaveURL(/lapor\/dashboard$/);
 await page.goto('/lapor/tiket/'+t.id);await expect(page.getByText('Verifikasi lanjutan selesai; hasil pengamanan akun uji tetap valid.',{exact:true})).toBeVisible();expect(await page.content()).not.toContain('CATATAN_INTERNAL_QA_');await expect(page.getByRole('heading',{name:'Riwayat Penanganan'})).toBeVisible();
 const directory=evidenceDirectory('08');await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:directory+'/reporter-result.png',fullPage:true});
 await page.getByRole('link',{name:/Notifikasi, \d+ belum dibaca/}).click();await expect(page.getByRole('heading',{name:'Notifikasi',exact:true})).toBeVisible();expect(await page.content()).not.toContain('CATATAN_INTERNAL_QA_');
 const unread=page.getByRole('button',{name:'Tandai dibaca',exact:true});if(await unread.count()){await unread.first().click();await expect(page.getByRole('status').filter({hasText:'Notifikasi ditandai dibaca.'})).toBeVisible();}
 await page.getByRole('button',{name:'Tandai semua dibaca'}).click();await expect(page.getByRole('status').filter({hasText:'Semua notifikasi Anda'})).toBeVisible();await page.reload();await expect(page.getByRole('link',{name:'Notifikasi, 0 belum dibaca'})).toBeVisible();
 await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:directory+'/notifications.png',fullPage:true});
});
