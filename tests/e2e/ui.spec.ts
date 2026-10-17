import {evidenceDirectory} from './support';
import {test,expect,type Page} from '@playwright/test';
import {readFileSync,writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {createClient} from '@supabase/supabase-js';
const require=createRequire(process.cwd()+'/package.json');require('@next/env').loadEnvConfig(process.cwd());
const f=JSON.parse(readFileSync('.test-secrets/fixtures.json','utf8'));
test.use({trace:'off',video:'off'});
async function login(p:Page,name:string){
 await p.goto('/login');await p.getByLabel('Email',{exact:true}).focus();await p.keyboard.type(f.accounts[name].email);await p.keyboard.press('Tab');await expect(p.getByLabel('Sandi',{exact:true})).toBeFocused();await p.keyboard.type(f.accounts[name].password);await p.keyboard.press('Enter');await expect(p).toHaveURL(/(lapor|it|admin)\/dashboard$/);
}
function client(){return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,{auth:{persistSession:false,autoRefreshToken:false}});}
test('admin identity changes reach login metadata and configuration is protected',async({page,browser,baseURL})=>{
 test.setTimeout(180000);const admin=client();expect((await admin.auth.signInWithPassword(f.accounts.admin)).error).toBeNull();const stored=await admin.from('campus_settings').select('*').single();expect(stored.error).toBeNull();const original=stored.data!;
 try{
  await login(page,'admin');await page.goto('/admin/pengaturan');await page.getByLabel('Nama kampus',{exact:true}).fill('Kampus Uji Konfigurasi');await page.getByLabel('Nama aplikasi',{exact:true}).fill('Portal Uji Insiden');await page.getByLabel('Zona waktu kampus').fill('Asia/Makassar');await page.getByLabel('Kontak bantuan').fill('Kontak sintetis pengujian');await page.getByLabel('Jam layanan').fill('Jam layanan sintetis');
  await page.getByRole('button',{name:'Simpan pengaturan'}).click();await expect(page.getByRole('status').filter({hasText:'Konfigurasi kampus tersimpan'})).toBeVisible();await page.reload();await expect(page.getByLabel('Nama kampus',{exact:true})).toHaveValue('Kampus Uji Konfigurasi');
  const anon=await browser.newContext({baseURL});try{const p=await anon.newPage();await p.goto('/login');await expect(p).toHaveTitle('Portal Uji Insiden — Kampus Uji Konfigurasi');await expect(p.getByText('Kontak sintetis pengujian',{exact:false})).toBeVisible();expect(await p.content()).not.toContain('UIN Maulana Malik Ibrahim');}finally{await anon.close();}
  const reporter=client();expect((await reporter.auth.signInWithPassword(f.accounts.pelaporB)).error).toBeNull();expect((await reporter.rpc('update_campus',{p_name:'Tidak sah',p_app:'Tidak sah',p_timezone:'UTC',p_contact:'',p_hours:''})).error).not.toBeNull();
  const t=JSON.parse(readFileSync('.test-secrets/core-ticket.json','utf8'));expect((await reporter.rpc('incident_people',{p_id:t.id})).error).not.toBeNull();
 }finally{
  expect((await admin.rpc('update_campus',{p_name:original.campus_name,p_app:original.app_name,p_timezone:original.timezone,p_contact:original.support_contact,p_hours:original.service_hours})).error).toBeNull();
  const restored=await admin.from('campus_settings').select('*').single();expect(restored.error).toBeNull();writeFileSync('.test-secrets/campus-snapshot.json',JSON.stringify(restored.data));
 }
});
test('core pages fit 360 768 1280 and support keyboard role navigation',async({browser,baseURL})=>{
 test.setTimeout(300000);const t=JSON.parse(readFileSync('.test-secrets/core-ticket.json','utf8'));const directory=evidenceDirectory('09');
 for(const [name,paths] of [['pelaporA',['/lapor/dashboard','/lapor/buat','/lapor/tiket/'+t.id,'/notifikasi']],['petugasA',['/it/dashboard','/it/tiket/'+t.id]],['admin',['/admin/dashboard','/admin/pengaturan','/admin/pengguna']]] as const){
  const context=await browser.newContext({baseURL,viewport:{width:360,height:800}});try{
   const p=await context.newPage();await p.goto('/login');await p.keyboard.press('Tab');await expect(p.getByRole('link',{name:'Lewati ke konten utama'})).toBeFocused();await p.keyboard.press('Enter');await expect(p.locator('#main')).toBeFocused();await login(p,name);
   if(name==='pelaporA'){await expect(p.getByRole('link',{name:'Pengaturan',exact:true})).toHaveCount(0);await expect(p.getByRole('link',{name:'Pengguna',exact:true})).toHaveCount(0);}
   for(const width of [360,768,1280]){
    await p.setViewportSize({width,height:900});
    for(const route of paths){await p.goto(route);await p.locator('main h1').waitFor();expect(await p.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),name+' '+width+' '+route).toBe(true);await expect(p.getByRole('button',{name:'Keluar'})).toBeVisible();}
    await p.goto(paths[0]);await p.locator('main h1').waitFor();await p.screenshot({path:`${directory}/${name}-${width}.png`,fullPage:true});
   }
  }finally{await context.close();}
 }
});
