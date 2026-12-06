import {spawn} from 'node:child_process';
import {mkdirSync,writeFileSync} from 'node:fs';
import nextEnv from '@next/env';
nextEnv.loadEnvConfig(process.cwd());
const stages=[
 ['auth',['login.spec.ts','auth.spec.ts','signup.spec.ts']],
 ['create',['create.spec.ts']],
 ['evidence',['evidence.spec.ts']],
 ['triage',['triage.spec.ts']],
 ['handling',['handling.spec.ts']],
 ['results',['results.spec.ts','polling.spec.ts']],
 ['queue',['queue.spec.ts']],
 ['phase14',['phase14.spec.ts']],
 ['reporter',['reporter-dashboard.spec.ts']],
 ['safety',['safety.spec.ts']],
 ['ui',['ui.spec.ts','hydration.spec.ts']],
];
const additionalStages=[['restart',['restart.spec.ts','persistence.spec.ts']],['demo-login',['demo-login.spec.ts']],['redesign',['redesign.spec.ts']],['hydration',['hydration.spec.ts']]];
const from=process.argv[2]==='--from'?process.argv[3]:undefined;
const core=process.argv[2]==='--core';
const wanted=core?'core':from?'from-'+from:process.argv[2];
const start=from?stages.findIndex(([name])=>name===from):-1;
const selected=core?stages.filter(([name])=>['create','evidence','triage','handling','results'].includes(name)):from?(start<0?[]:stages.slice(start)):wanted?[...stages,...additionalStages].filter(([name])=>name===wanted):stages;
if(!selected.length)throw new Error('Unknown stage');
const phase=process.env.EVIDENCE_PHASE||'10';if(!/^\d{2}[a-z]?$/.test(phase))throw new Error('Invalid evidence phase');
const results=[];const sanitize=s=>s.replace(/((?:token_hash|code|access_token|refresh_token)=)[^&\s"']+/g,'$1[REDACTED]');
async function run(args) {
 return new Promise((resolve,reject)=>{
  const child=spawn(process.execPath,args,{env:{...process.env,EVIDENCE_PHASE:phase},windowsHide:true});let buffer='';
  const emit=data=>{buffer+=data.toString();let end;while((end=buffer.indexOf('\n'))>=0){console.log(sanitize(buffer.slice(0,end)));buffer=buffer.slice(end+1);}};
  child.stdout.on('data',emit);child.stderr.on('data',emit);child.on('error',reject);child.on('close',code=>{if(buffer)console.log(sanitize(buffer));resolve(code??1);});
 });
}
for(const [name,files]of selected) {
 const reset=await run(['scripts/reset-fixture-login-budget.mjs']);if(reset!==0){process.exitCode=1;break;}
 const started=Date.now();console.log(JSON.stringify({stage:name,baseURL:process.env.TEST_BASE_URL||'http://localhost:3000'}));
 const code=await run(['node_modules/@playwright/test/cli.js','test',...files.map(f=>'tests/e2e/'+f),'--workers=1']);
 results.push({stage:name,files,exitCode:code,seconds:Math.round((Date.now()-started)/1000)});
 if(code!==0){process.exitCode=1;break;}
}
const dir='docs/evidence/fase-'+phase;mkdirSync(dir,{recursive:true});
writeFileSync(dir+'/e2e-'+(wanted||'all')+'.json',JSON.stringify({executedAt:new Date().toISOString(),baseURL:process.env.TEST_BASE_URL||'http://localhost:3000',ordinaryUserSessions:true,results},null,2));
