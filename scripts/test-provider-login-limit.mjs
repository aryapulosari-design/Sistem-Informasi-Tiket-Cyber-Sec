import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import nextEnv from '@next/env';
nextEnv.loadEnvConfig(process.cwd());
const f=JSON.parse(readFileSync('.test-secrets/fixtures.json','utf8'));assert.equal(f.project,new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname);assert.ok(f.accounts.inactive.email.endsWith('@example.invalid'));
const attempts=[];
for(let i=0;i<6;i++){
 const r=await fetch(process.env.NEXT_PUBLIC_SUPABASE_URL+'/auth/v1/token?grant_type=password',{method:'POST',headers:{apikey:process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,'Content-Type':'application/json'},body:JSON.stringify({email:f.accounts.inactive.email,password:randomBytes(24).toString('hex')}),signal:AbortSignal.timeout(20000)});
 const body=await r.json();assert.ok(r.status>=400);attempts.push({attempt:i+1,status:r.status,errorCode:body.error_code||body.code||null});
}
const matchesFiveFailureTarget=attempts[5].status===429;
const result={executedAt:new Date().toISOString(),scope:'Direct provider password endpoint, inactive synthetic account only; app action not used',attempts,matchesFiveFailureTarget,managementConfiguration:'Not available through service role; deployment/provider configuration remains open'};
mkdirSync('docs/evidence/fase-14',{recursive:true});writeFileSync('docs/evidence/fase-14/provider-login-limit.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
