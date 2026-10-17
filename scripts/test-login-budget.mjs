import {createClient} from '@supabase/supabase-js';
import {randomBytes} from 'node:crypto';
import {databaseClient,safeDatabaseError} from './database.mjs';
const db=databaseClient();let connected=false;
const subject=randomBytes(32).toString('hex');
try {
  const admin=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false}});
  const anon=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,{auth:{persistSession:false}});
  for(let i=1;i<=11;i++) {const {data,error}=await admin.rpc('consume_login_budget',{p_subject:subject});if(error || data!==(i<=10))throw Object.assign(new Error('Budget mismatch'),{code:'TEST_FAILED'});}
  const denied=await anon.rpc('consume_login_budget',{p_subject:subject});if(!denied.error)throw Object.assign(new Error('Anon accepted'),{code:'TEST_FAILED'});
  console.log(JSON.stringify({ok:true,allowed:10,blocked:1,anonymousDenied:true,windowMinutes:15}));
}catch(error){safeDatabaseError(error);}
finally{try{await db.connect();connected=true;await db.query('delete from csirt_private.auth_mail_windows where subject=$1',['login:'+subject]);}catch(error){safeDatabaseError(error);}if(connected)await db.end();}
