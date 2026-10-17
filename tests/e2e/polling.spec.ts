import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {createClient} from '@supabase/supabase-js';
import {randomUUID} from 'node:crypto';
const require=createRequire(process.cwd()+'/package.json');require('@next/env').loadEnvConfig(process.cwd());
test.use({trace:'off',video:'off'});
test('active page refreshes results and notification count within 60 seconds',async({page})=>{
  const f=JSON.parse(readFileSync('.test-secrets/fixtures.json','utf8')),t=JSON.parse(readFileSync('.test-secrets/core-ticket.json','utf8'));
  await page.clock.install();await page.goto('/login');await page.getByLabel('Email',{exact:true}).fill(f.accounts.pelaporA.email);await page.getByLabel('Sandi',{exact:true}).fill(f.accounts.pelaporA.password);await page.getByRole('button',{name:'Masuk',exact:true}).click();await expect(page).toHaveURL(/lapor\/dashboard$/);await page.goto('/lapor/tiket/'+t.id);await page.bringToFront();
  const bell=page.getByRole('link',{name:/Notifikasi, \d+ belum dibaca/});const count=Number((await bell.getAttribute('aria-label'))?.match(/\d+/)?.[0]);
  const c=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,{auth:{persistSession:false,autoRefreshToken:false}});expect((await c.auth.signInWithPassword(f.accounts.petugasB)).error).toBeNull();
  const body='Pembaruan publik polling sintetis '+randomUUID();expect((await c.rpc('add_incident_message',{p_id:t.id,p_body:body,p_visibility:'public',p_request_key:randomUUID()})).error).toBeNull();
  await page.clock.fastForward(60001);await expect(page.getByText(body,{exact:true}).first()).toBeVisible();await expect(page.getByRole('link',{name:`Notifikasi, ${count+1} belum dibaca`})).toBeVisible();
});
