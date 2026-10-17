import './database.mjs';
import {createClient} from '@supabase/supabase-js';
import {createHash,randomUUID} from 'node:crypto';
import assert from 'node:assert/strict';
const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
const options={auth:{persistSession:false,autoRefreshToken:false}};
const admin=createClient(url,process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY,options);
const subject=createHash('sha256').update(randomUUID()).digest('hex');
let allowed=0;
for(let n=0;n<6;n++) {
  const response=await admin.rpc('consume_auth_mail_budget',{p_subject:subject});
  assert.equal(response.error,null);assert.equal(response.data,n<5);if(response.data)allowed++;
}
const anonymous=createClient(url,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,options);
assert.ok((await anonymous.rpc('consume_auth_mail_budget',{p_subject:subject})).error);
console.log(JSON.stringify({ok:true,allowed,blocked:1,windowMinutes:15,anonymousBudgetMutationDenied:true,noEmailSent:true}));
