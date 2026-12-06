import {mkdirSync} from 'node:fs';
export function evidenceDirectory(fallback:string) {
 const phase=process.env.EVIDENCE_PHASE||fallback;
 if(!/^\d{2}[a-z]?$/.test(phase))throw new Error('Invalid evidence phase');
 const dir='docs/evidence/fase-'+phase;mkdirSync(dir,{recursive:true});return dir;
}
