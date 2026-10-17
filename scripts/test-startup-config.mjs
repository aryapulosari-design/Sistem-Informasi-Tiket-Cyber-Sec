import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
const results=[];
for(const [name,overrides,message] of [
 ['missing real configuration',{APP_MODE:'real',NEXT_PUBLIC_SUPABASE_URL:'',NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:'',NEXT_PUBLIC_SUPABASE_ANON_KEY:''},'Konfigurasi Supabase belum lengkap'],
 ['explicit demo in production',{APP_MODE:'demo'},'Mode demo dilarang'],
]) {
 const child=spawnSync(process.execPath,['node_modules/next/dist/bin/next','start','--hostname','127.0.0.1','-p','3103'],{env:{...process.env,...overrides,NODE_ENV:'production'},encoding:'utf8',timeout:20000,windowsHide:true});
 assert.notEqual(child.status,0);assert.ok((child.stdout+child.stderr).includes(message),name);
 results.push({name,exitCode:child.status,refusedStartup:true});
}
mkdirSync('docs/evidence/fase-10',{recursive:true});
writeFileSync('docs/evidence/fase-10/startup.json',JSON.stringify({executedAt:new Date().toISOString(),results},null,2));
console.log(JSON.stringify({ok:true,results}));
