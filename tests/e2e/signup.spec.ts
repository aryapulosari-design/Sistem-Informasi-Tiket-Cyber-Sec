import {test,expect} from '@playwright/test';
import {createClient} from '@supabase/supabase-js';
import {randomBytes} from 'node:crypto';
import {createRequire} from 'node:module';
const require=createRequire(process.cwd()+'/package.json');require('@next/env').loadEnvConfig(process.cwd());
test('public registration cannot create a profile even with privileged user metadata',async()=>{
  const settings=await fetch(process.env.NEXT_PUBLIC_SUPABASE_URL!+'/auth/v1/settings',{headers:{apikey:process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!}}).then(r=>r.json());
  test.skip(settings.disable_signup!==true,'Provider public signup is still enabled: configure Supabase Auth before this acceptance test. No unsolicited signup email is sent.');
  const client=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,{auth:{persistSession:false,autoRefreshToken:false}});
  const response=await client.auth.signUp({email:`qa-public-${randomBytes(6).toString('hex')}@example.invalid`,password:randomBytes(24).toString('base64url'),options:{data:{role:'admin',csirt_provisioned:true}}});
  expect(response.error).not.toBeNull();expect(response.data.session).toBeNull();expect(response.data.user).toBeNull();
});
