import {test,expect} from '@playwright/test';
import {readFileSync,mkdirSync,existsSync} from 'node:fs';
import {createRequire} from 'node:module';
import {createClient} from '@supabase/supabase-js';
const require=createRequire(process.cwd()+'/package.json');require('@next/env').loadEnvConfig(process.cwd());
test.use({trace:'off',video:'off'});
test('previous ticket survives a server restart and a fresh login',async({page})=>{
  const fixture=JSON.parse(readFileSync('.test-secrets/fixtures.json','utf8'));
  const ticket=JSON.parse(readFileSync('.test-secrets/core-ticket.json','utf8'));
  await page.goto('/login');await page.getByLabel('Email',{exact:true}).fill(fixture.accounts.pelaporA.email);await page.getByLabel('Sandi',{exact:true}).fill(fixture.accounts.pelaporA.password);await page.getByRole('button',{name:'Masuk',exact:true}).click();await expect(page).toHaveURL(/lapor\/dashboard$/);
  await page.goto('/lapor/tiket/'+ticket.id);await expect(page.getByTestId('ticket-number')).toHaveText(ticket.number);await expect(page.getByRole('heading',{name:ticket.title,exact:true})).toBeVisible();
  if(existsSync('.test-secrets/campus-snapshot.json')) {
    const campus=JSON.parse(readFileSync('.test-secrets/campus-snapshot.json','utf8'));
    const client=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,{auth:{persistSession:false,autoRefreshToken:false}});
    const identity=await client.rpc('campus_identity');expect(identity.error).toBeNull();
    for(const key of ['campus_name','app_name','timezone','support_contact','service_hours'])expect(identity.data[key]).toBe(campus[key]);
    await expect(page).toHaveTitle(`${campus.app_name} — ${campus.campus_name}`);await expect(page.locator('footer')).toContainText(campus.campus_name);
  }
  const phase=process.env.EVIDENCE_PHASE||'04';if(!/^\d{2}[a-z]?$/.test(phase))throw new Error('Invalid evidence phase');
  const directory=`docs/evidence/fase-${phase}`;mkdirSync(directory,{recursive:true});await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:directory+'/persistent-ticket.png',fullPage:true});
});
