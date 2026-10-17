import {chromium} from 'playwright';
import {readFileSync,mkdirSync} from 'node:fs';
const fixture=JSON.parse(readFileSync('.test-secrets/fixtures.json','utf8'));
const base=process.env.TEST_BASE_URL||'http://localhost:3000';
const browser=await chromium.launch({headless:true});
try{
  const page=await browser.newPage({viewport:{width:1280,height:900}});
  await page.goto(base+'/login');await page.getByLabel('Email',{exact:true}).waitFor();
  mkdirSync('docs/evidence/fase-03',{recursive:true});
  await page.screenshot({path:'docs/evidence/fase-03/login.png',fullPage:true});
  await page.getByLabel('Email',{exact:true}).fill(fixture.accounts.admin.email);
  await page.getByLabel('Sandi',{exact:true}).fill(fixture.accounts.admin.password);
  await page.getByRole('button',{name:'Masuk',exact:true}).click();await page.waitForURL(/\/admin\/dashboard$/);
  await page.goto(base+'/admin/pengguna');await page.getByRole('heading',{name:'Kelola pengguna'}).waitFor();
  await page.screenshot({path:'docs/evidence/fase-03/accounts.png',fullPage:true});
  console.log(JSON.stringify({ok:true,artifacts:['docs/evidence/fase-03/login.png','docs/evidence/fase-03/accounts.png'],credentialsNotCaptured:true}));
}finally{await browser.close();}
