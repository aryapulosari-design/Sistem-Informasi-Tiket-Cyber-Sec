'use server';
import {z} from 'zod';
import {revalidatePath} from 'next/cache';
import {requireActor} from '@/lib/authorization';
import {getServerSupabase} from '@/lib/supabase/server';
import {databaseFailure} from '@/lib/db/incidents';
import {publicError,AppError,type ActionResult} from '@/lib/errors';
import {urgencies} from '@/lib/validation';
export async function handleIncidentAction(form:FormData):Promise<ActionResult> {
 try {
  const who=await requireActor();if(who.role==='pelapor')throw new AppError('FORBIDDEN','Hanya petugas berwenang yang dapat menangani tiket.');
  const base=z.object({id:z.uuid(),version:z.coerce.number().int().positive(),operation:z.enum(['claim','assign','triage']),note:z.string().trim().min(10).max(3000)}).safeParse({id:form.get('ticket_id'),version:form.get('version'),operation:form.get('operation'),note:form.get('note')});
  if(!base.success)throw new AppError('VALIDATION','Isi alasan 10?3.000 karakter dan muat ulang bila versi tiket berubah.');
  const input:Record<string,unknown>={note:base.data.note};
  if(base.data.operation==='assign')input.assignee=z.uuid().parse(form.get('assignee'));
  if(base.data.operation==='triage')input.urgency=z.enum(urgencies).parse(form.get('urgency'));
  const {error}=await (await getServerSupabase()).rpc('handle_incident',{p_id:base.data.id,p_version:base.data.version,p_operation:base.data.operation,p_input:input});databaseFailure(error);
  for(const p of ['/it/dashboard','/admin/dashboard','/lapor/dashboard','/it/tiket/'+base.data.id,'/lapor/tiket/'+base.data.id])revalidatePath(p);
  return {ok:true,message:'Perubahan tersimpan bersama riwayat.'};
 }catch(error){return publicError(error);}
}
