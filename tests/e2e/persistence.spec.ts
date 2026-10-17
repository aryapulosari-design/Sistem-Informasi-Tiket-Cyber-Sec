import {test,expect} from '@playwright/test';
import {readFileSync,mkdirSync} from 'node:fs';
test.use({trace:'off',video:'off'});
test('previous ticket survives a server restart and a fresh login',async({page})=>{
  const fixture=JSON.parse(readFileSync('.test-secrets/fixtures.json','utf8'));
  const ticket=JSON.parse(readFileSync('.test-secrets/core-ticket.json','utf8'));
  await page.goto('/login');await page.getByLabel('Email',{exact:true}).fill(fixture.accounts.pelaporA.email);await page.getByLabel('Sandi',{exact:true}).fill(fixture.accounts.pelaporA.password);await page.getByRole('button',{name:'Masuk',exact:true}).click();await expect(page).toHaveURL(/lapor\/dashboard$/);
  await page.goto('/lapor/tiket/'+ticket.id);await expect(page.getByTestId('ticket-number')).toHaveText(ticket.number);await expect(page.getByRole('heading',{name:ticket.title,exact:true})).toBeVisible();
  mkdirSync('docs/evidence/fase-04',{recursive:true});await page.screenshot({path:'docs/evidence/fase-04/persistent-ticket.png',fullPage:true});
});
