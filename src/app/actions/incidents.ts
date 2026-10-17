'use server';
import {revalidatePath} from 'next/cache';
import {requireActor} from '@/lib/authorization';
import {ticketInput} from '@/lib/validation';
import {localDateTimeToUtc} from '@/lib/time';
import {campusSettings,databaseFailure} from '@/lib/db/incidents';
import {getServerSupabase} from '@/lib/supabase/server';
import {AppError,publicError,type ActionResult} from '@/lib/errors';
import {validateEvidence} from '@/lib/image-validation';
import {saveEvidence} from '@/lib/supabase/storage';

export async function createIncidentAction(form:FormData):Promise<ActionResult> {
  try {
    const actor=await requireActor();
    const evidence=form.get('evidence');
    if(evidence instanceof File && evidence.size>0)await validateEvidence(evidence);
    const unknown=form.get('incident_time_unknown')==='on';
    let time:string|null=null;
    if(!unknown) {
      try {time=localDateTimeToUtc(String(form.get('incident_time')||''),(await campusSettings()).timezone);}
      catch {throw new AppError('VALIDATION','Isi waktu kejadian yang valid atau pilih Tidak diketahui.');}
    }
    const input=ticketInput.safeParse({title:form.get('title'),category:form.get('category'),description:form.get('description'),incident_time:time,incident_time_unknown:unknown,request_key:form.get('request_key')});
    if(!input.success)return {ok:false,message:'Periksa isian laporan.',fields:Object.fromEntries(input.error.issues.map(issue=>[issue.path[0],issue.message]))};
    const {data,error}=await (await getServerSupabase()).rpc('create_incident',{p_input:input.data});
    databaseFailure(error);
    revalidatePath('/lapor/dashboard');
    if(evidence instanceof File && evidence.size>0)await saveEvidence(actor.id,data.id,input.data.request_key,evidence);
    return {ok:true,message:`Laporan ${data.ticket_number} tersimpan.`,redirectTo:`/lapor/tiket/${data.id}`};
  }catch(error){return publicError(error);}
}
