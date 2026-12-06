import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import nextEnv from '@next/env';
nextEnv.loadEnvConfig(process.cwd());
const results=[];
for(const [name,overrides,message] of [
 ['missing real configuration',{APP_MODE:'real',NEXT_PUBLIC_SUPABASE_URL:'',NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:'',NEXT_PUBLIC_SUPABASE_ANON_KEY:''},'Konfigurasi Supabase belum lengkap'],
 ['explicit demo in production',{APP_MODE:'demo'},'Mode demo dilarang'],
 ['missing admin key',{SUPABASE_SECRET_KEY:'',SUPABASE_SERVICE_ROLE_KEY:''},'Kunci administratif Supabase wajib'],
 ['missing SMTP password',{EMAIL_PASS:''},'Konfigurasi server wajib: EMAIL_PASS'],
 ['invalid SMTP port',{EMAIL_PORT:'65536'},'EMAIL_PORT harus'],
 ['missing app origin',{APP_URL:''},'Konfigurasi server wajib: APP_URL'],
 ['unsafe remote origin',{APP_URL:'http://remote.example'},'APP_URL harus origin'],
 ['missing trusted deployment proxy',{APP_URL:'https://remote.example',TRUSTED_IP_HEADER:''},'TRUSTED_IP_HEADER wajib'],
]) {
 const child=spawnSync(process.execPath,['node_modules/next/dist/bin/next','start','--hostname','127.0.0.1','-p','3103'],{env:{...process.env,...overrides,NODE_ENV:'production'},encoding:'utf8',timeout:20000,windowsHide:true});
 assert.notEqual(child.status,0);assert.ok((child.stdout+child.stderr).includes(message),name);
 results.push({name,exitCode:child.status,refusedStartup:true});
}
const phase=process.env.EVIDENCE_PHASE||'14';assert.match(phase,/^\d{2}[a-z]?$/);const dir='docs/evidence/fase-'+phase;mkdirSync(dir,{recursive:true});
writeFileSync(dir+'/startup.json',JSON.stringify({executedAt:new Date().toISOString(),results},null,2));console.log(JSON.stringify({ok:true,results}));
