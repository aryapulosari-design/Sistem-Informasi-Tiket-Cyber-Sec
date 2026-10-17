'use server';
import {revalidatePath} from 'next/cache';
import {requireActor} from '@/lib/authorization';
import {messageInput} from '@/lib/validation';
import {getServerSupabase} from '@/lib/supabase/server';
import {databaseFailure} from '@/lib/db/incidents';
import {publicError,type ActionResult,AppError} from '@/lib/errors';
export async function addMessageAction(form:FormData):Promise<ActionResult> {
 try {
  const actor=await requireActor();
  const input=messageInput.safeParse({ticket_id:form.get('ticket_id'),request_key:form.get('request_key'),body:form.get('body'),visibility:form.get('visibility')});
  if(!input.success)throw new AppError('VALIDATION','Pesan wajib diisi, maksimal 3.000 karakter.');
  if(actor.role==='pelapor'&&input.data.visibility!=='public')throw new AppError('FORBIDDEN','Pelapor hanya dapat mengirim pesan publik.');
  const {error}=await (await getServerSupabase()).rpc('add_incident_message',{p_id:input.data.ticket_id,p_body:input.data.body,p_visibility:input.data.visibility,p_request_key:input.data.request_key});databaseFailure(error);
  revalidatePath('/lapor/tiket/'+input.data.ticket_id);revalidatePath('/it/tiket/'+input.data.ticket_id);
  return {ok:true,message:'Pesan ditambahkan ke riwayat.'};
 }catch(error){return publicError(error);}
}
