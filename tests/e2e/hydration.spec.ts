import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const f=JSON.parse(readFileSync('.test-secrets/fixtures.json','utf8'));
test.use({trace:'off',video:'off'});

test('clean browser hydrates login, admin layout and queue during reload and navigation',async({page},info)=>{
 test.setTimeout(120000);const hydrationErrors:string[]=[],pageErrors:string[]=[];
 page.on('console',message=>{if(/hydrat|did not match|server.rendered HTML|Minified React error #(418|423|425)/i.test(message.text()))hydrationErrors.push(message.type());});
 page.on('pageerror',error=>pageErrors.push(error.name));
 await page.setViewportSize({width:360,height:900});
 for(const route of ['/login','/admin/dashboard']){
  const response=await page.goto(route);expect(response?.status()).toBe(200);
  expect(await response!.text()).not.toMatch(/bis_skin_checked|bis_register|__processed_/);
  if(route==='/login'){
   await expect(page.getByRole('button',{name:'Masuk',exact:true})).toBeEnabled();
   await page.getByLabel('Email',{exact:true}).fill(f.accounts.admin.email);await page.getByLabel('Sandi',{exact:true}).fill(f.accounts.admin.password);
   await page.getByRole('button',{name:'Masuk',exact:true}).click();await expect(page).toHaveURL(/\/admin\/dashboard$/);
  }
  await expect(page.getByRole('heading',{name:'Dashboard Admin',exact:true})).toBeVisible();
 }
 await page.reload();await expect(page.getByRole('heading',{name:'Dashboard Admin',exact:true})).toBeVisible();
 await page.getByLabel('Menu navigasi',{exact:true}).click();const nav=page.getByRole('navigation',{name:'Navigasi mobile'});await expect(nav).toBeVisible();
 await nav.getByRole('link',{name:'Ringkasan',exact:true}).click();await expect(page).toHaveURL(/\/admin\/statistik$/);await expect(nav).toBeHidden();
 await expect(page.getByRole('heading',{name:'Ringkasan Insiden',exact:true})).toBeVisible();
 expect(await page.locator('[bis_skin_checked], [bis_register]').count()).toBe(0);
 expect(hydrationErrors).toEqual([]);expect(pageErrors).toEqual([]);
 await info.attach('hydration-check',{body:JSON.stringify({baseURL:info.project.use.baseURL,hydrationErrors:hydrationErrors.length,pageErrors:pageErrors.length,extensionMarkers:0}),contentType:'application/json'});
});
