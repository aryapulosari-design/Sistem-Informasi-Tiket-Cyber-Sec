import 'server-only';
import {getServerSupabase} from './supabase/server';
import {databaseFailure} from './db/incidents';
import type {CampusSettings} from '@/types';
export type CampusIdentity=Pick<CampusSettings,'campus_name'|'app_name'|'timezone'|'support_contact'|'service_hours'>;
export async function publicCampus():Promise<CampusIdentity> {
 const {data,error}=await (await getServerSupabase()).rpc('campus_identity');databaseFailure(error);
 if(!data)throw new Error('Identitas kampus belum tersedia.');
 return data;
}
export function campusMark(name:string){return name.split(/\s+/).filter(Boolean).slice(0,3).map(w=>w[0]).join('').toUpperCase();}
