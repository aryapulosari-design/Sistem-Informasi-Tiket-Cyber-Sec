// Test harness only: reset six synthetic identities, never a human account.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHmac} from 'node:crypto';
import {databaseClient,safeDatabaseError} from './database.mjs';
const db=databaseClient();
try {
 const f=JSON.parse(readFileSync('.test-secrets/fixtures.json','utf8'));assert.equal(f.project,new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname);
 const secret=process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY;
 const subjects=Object.values(f.accounts).map(a=>{assert.ok(a.email.endsWith('@example.invalid'));return 'login:'+createHmac('sha256',secret).update('login:'+a.email.toLowerCase()).digest('hex');});
 await db.connect();const result=await db.query('delete from csirt_private.auth_mail_windows where subject=any($1::text[])',[subjects]);
 console.log(JSON.stringify({ok:true,fixtureBudgetsReset:subjects.length,windowsRemoved:result.rowCount,humanAccountsUnchanged:true}));
}catch(e){safeDatabaseError(e);}finally{await db.end().catch(()=>{});}
