import {test,expect} from '@playwright/test';
import {readFileSync,mkdirSync} from 'node:fs';
test.use({trace:'off',video:'off'});
for(const [name,home,scope]of [['pelaporA','lapor','lapor'],['petugasA','it','it'],['admin','admin','it']] as const) {
 test('final restart preserves outcome and private evidence for '+name,async({page})=>{
  const f=JSON.parse(readFileSync('.test-secrets/fixtures.json','utf8')),t=JSON.parse(readFileSync('.test-secrets/core-ticket.json','utf8'));
  await page.goto('/login');await page.getByLabel('Email',{exact:true}).fill(f.accounts[name].email);await page.getByLabel('Sandi',{exact:true}).fill(f.accounts[name].password);await page.getByRole('button',{name:'Masuk',exact:true}).click();await expect(page).toHaveURL(new RegExp(home+'/dashboard$'));
  await page.goto('/'+scope+'/tiket/'+t.id);await expect(page.getByTestId('ticket-number')).toHaveText(t.number);await expect(page.getByText('Verifikasi lanjutan selesai; hasil pengamanan akun uji tetap valid.',{exact:true})).toBeVisible();expect((await page.request.get('/api/evidence/'+t.attachmentId)).status()).toBe(200);
  if(name==='pelaporA')expect(await page.content()).not.toContain('CATATAN_INTERNAL_QA_');
  const errors:string[]=[];page.on('pageerror',error=>errors.push(error.name));await page.reload();await expect(page.getByTestId('ticket-number')).toHaveText(t.number);expect(errors).toHaveLength(0);
  const phase=process.env.EVIDENCE_PHASE||'10';if(!/^\d{2}[a-z]?$/.test(phase))throw new Error('Invalid evidence phase');const dir='docs/evidence/fase-'+phase;mkdirSync(dir,{recursive:true});await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:dir+'/restart-'+name+'.png',fullPage:true});
 });
}
