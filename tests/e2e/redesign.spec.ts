import {test,expect} from '@playwright/test';
import {readFileSync,mkdirSync} from 'node:fs';
import {evidenceDirectory} from './support';

// Reuse the existing synthetic accounts; these checks only read application data.
const fixtures=JSON.parse(readFileSync('.test-secrets/fixtures.json','utf8'));
const ticket=JSON.parse(readFileSync('.test-secrets/core-ticket.json','utf8'));
const screenshots=evidenceDirectory('12')+'/redesign';

for(const [account,routes] of [
  ['pelaporA',['/lapor/dashboard','/lapor/buat','/lapor/tiket/'+ticket.id,'/notifikasi','/auth/set-password']],
  ['petugasA',['/it/dashboard','/it/tiket/'+ticket.id,'/lapor/dashboard','/lapor/buat','/notifikasi']],
  ['admin',['/admin/dashboard','/admin/statistik','/admin/pengguna','/admin/pengaturan','/admin/audit-log','/it/tiket/'+ticket.id,'/notifikasi']],
] as const) {
  test(`${account}: redesign fits all viewports and retains role navigation`,async({page})=>{
    test.setTimeout(240000);
    mkdirSync(screenshots,{recursive:true});
    await page.setViewportSize({width:360,height:900});
    await page.goto('/login');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link',{name:'Lewati ke konten utama'})).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('#main')).toBeFocused();
    await page.getByLabel('Email',{exact:true}).fill(fixtures.accounts[account].email);
    await page.getByLabel('Sandi',{exact:true}).fill(fixtures.accounts[account].password);
    await page.getByRole('button',{name:'Masuk',exact:true}).click();
    await expect(page).toHaveURL(/(lapor|it|admin)\/dashboard$/);
    const menu=page.getByLabel('Menu navigasi');
    await menu.click();
    const nav=page.getByRole('navigation',{name:'Navigasi mobile'});
    await expect(nav).toBeVisible();
    if(account==='pelaporA')await expect(nav.getByRole('link',{name:'Pengaturan',exact:true})).toHaveCount(0);
    if(account==='admin')await expect(nav.getByRole('link',{name:'Pengaturan',exact:true})).toBeVisible();
    await nav.getByRole('link',{name:'Buat laporan',exact:true}).click();
    await expect(page).toHaveURL(/\/lapor\/buat$/);
    await expect(nav).toBeHidden();
    for(const width of [360,768,1280,1920]) {
      await page.setViewportSize({width,height:1000});
      for(const route of routes) {
        await page.goto(route);
        await expect(page.locator('main h1')).toBeVisible();
        await expect(page.getByRole('heading',{name:'Data belum dapat dimuat'})).toHaveCount(0);
        expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),`${account} ${width} ${route}`).toBe(true);
        if(route!=='/auth/set-password')await expect(page.getByRole('button',{name:'Keluar',exact:true})).toBeVisible();
      }
      await page.goto(routes[0]);
      await expect(page.getByRole('heading',{name:account==='pelaporA'?'Laporan Saya':account==='petugasA'?'Dashboard Tim IT':'Dashboard Admin',exact:true})).toBeVisible();
      if(account==='pelaporA')await expect(page.getByRole('region',{name:'Distribusi status tiket'})).toHaveCount(0);
      else await expect(page.getByRole('region',{name:'Distribusi status tiket'})).toBeVisible();
      if(width===360||width===1920)await page.screenshot({path:`${screenshots}/${account}-${width}.png`,fullPage:true});
    }
  });
}

test('public authentication screens fit mobile and desktop',async({page})=>{
  mkdirSync(screenshots,{recursive:true});
  for(const width of [360,768,1280,1920])for(const route of ['/login','/lupa-sandi']) {
    await page.setViewportSize({width,height:900});
    await page.goto(route);
    await expect(page.getByLabel('Email',{exact:true})).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
    if(width===360||width===1920)await page.screenshot({path:`${screenshots}/${route.slice(1)}-${width}.png`,fullPage:true});
  }
});

test('queue filters, empty charts, pagination and required fields remain usable',async({page})=>{
  test.setTimeout(90000);
  await page.goto('/login');
  await page.getByLabel('Email',{exact:true}).fill(fixtures.accounts.petugasA.email);
  await page.getByLabel('Sandi',{exact:true}).fill(fixtures.accounts.petugasA.password);
  await page.getByRole('button',{name:'Masuk',exact:true}).click();
  await expect(page).toHaveURL(/\/it\/dashboard$/);
  await page.getByLabel('Cari nomor/judul').fill('redesign-no-match-7b9e2a');
  await page.getByRole('button',{name:'Terapkan filter',exact:true}).click();
  await expect(page).toHaveURL(/search=redesign-no-match-7b9e2a/);
  await expect(page.getByText('Tidak ada tiket yang cocok.',{exact:true})).toBeVisible();
  await expect(page.getByRole('region',{name:'Distribusi status tiket'})).toContainText('0 dari 0 tiket');
  await expect(page.locator('main')).not.toContainText('NaN');
  await page.getByRole('link',{name:'Reset filter',exact:true}).click();
  await expect(page).toHaveURL(/\/it\/dashboard$/);
  const next=page.getByRole('navigation',{name:'Halaman antrean'}).getByRole('link',{name:'Berikutnya',exact:true});
  if(await next.count()) {
    await next.click();
    await expect(page).toHaveURL(/page=2/);
    await expect(page.getByRole('navigation',{name:'Halaman antrean'})).toContainText('Halaman 2');
  }
  await page.goto('/lapor/buat');
  await page.getByRole('button',{name:'Kirim Laporan',exact:true}).click();
  await expect(page).toHaveURL(/\/lapor\/buat$/);
  await expect(page.getByLabel('Judul laporan')).toBeFocused();
  expect(await page.getByLabel('Judul laporan').evaluate((el:HTMLInputElement)=>el.validity.valueMissing)).toBe(true);
});
