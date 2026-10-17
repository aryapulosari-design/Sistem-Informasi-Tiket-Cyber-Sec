import {test,expect} from '@playwright/test';
import {evidenceDirectory} from './support';
test('demo starts on real login without stored credentials',async({page})=>{
 await page.goto('/login');await expect(page.getByRole('button',{name:'Masuk',exact:true})).toBeVisible();
 await expect(page.getByLabel('Email',{exact:true})).toHaveValue('');await expect(page.getByLabel('Sandi',{exact:true})).toHaveValue('');
 const dir=evidenceDirectory('11');await page.screenshot({path:dir+'/login.png',fullPage:true});
});
