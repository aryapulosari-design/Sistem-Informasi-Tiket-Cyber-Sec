import nextEnv from '@next/env';
import {execFileSync} from 'node:child_process';
import {readFileSync,readdirSync,existsSync,writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
nextEnv.loadEnvConfig(process.cwd());
const values=new Set();
for(const [name,value]of Object.entries(process.env))if(/(?:PASS|SECRET|SERVICE_ROLE|DATABASE_URL|^ps_db$)/i.test(name)&&value&&value.length>=8){values.add(value);if(name==='EMAIL_PASS')values.add(value.replace(/\s/g,''));}
if(process.env.DATABASE_URL){const p=new URL(process.env.DATABASE_URL).password;if(p.length>=8)values.add(decodeURIComponent(p));}
for(const path of ['.test-secrets/fixtures.json','.test-secrets/limits-fixtures.json','.test-secrets/reporter-dashboard.json'])if(existsSync(path)){
 const fixture=JSON.parse(readFileSync(path,'utf8'));
 for(const account of [...Object.values(fixture.accounts||{}),...(fixture.actors||[])])if(typeof account.password==='string'&&account.password.length>=8)values.add(account.password);
}
const files=execFileSync('git',['ls-files','--cached','--others','--exclude-standard','-z'],{encoding:'utf8',windowsHide:true}).split('\0').filter(Boolean);
let browserFiles=0;
function walk(dir){if(!existsSync(dir))return;for(const entry of readdirSync(dir,{withFileTypes:true})){const p=join(dir,entry.name);if(entry.isDirectory())walk(p);else if(/\.(?:js|json|map)$/.test(p)){files.push(p);browserFiles++;}}}
walk('.next/static');
const matches=[];
for(const file of files){if(!existsSync(file))continue;const content=readFileSync(file);if(content.includes(0))continue;const s=content.toString('utf8');if([...values].some(secret=>s.includes(secret)))matches.push(file);}
const result={executedAt:new Date().toISOString(),ok:matches.length===0,filesScanned:files.length,browserFiles,matchedPaths:matches};
const phase=process.env.EVIDENCE_PHASE||'10';if(!/^\d{2}[a-z]?$/.test(phase))throw new Error('Invalid evidence phase');const directory='docs/evidence/fase-'+phase;
mkdirSync(directory,{recursive:true});writeFileSync(directory+'/secret-scan.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
if(matches.length)process.exitCode=1;
