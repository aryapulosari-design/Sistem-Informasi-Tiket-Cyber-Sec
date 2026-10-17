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
  const base=z.object({id:z.uuid(),version:z.coerce.number().int().positive(),operation:z.enum(['claim','assign','triage','start','resolve','reopen']),note:z.string().trim().min(10).max(3000)}).safeParse({id:form.get('ticket_id'),version:form.get('version'),operation:form.get('operation'),note:form.get('note')});
  if(!base.success)throw new AppError('VALIDATION','Isi alasan 10–3.000 karakter dan muat ulang bila versi tiket berubah.');
  const input:Record<string,unknown>={note:base.data.note};
  if(base.data.operation==='assign')input.assignee=z.uuid().parse(form.get('assignee'));
  if(base.data.operation==='triage')input.urgency=z.enum(urgencies).parse(form.get('urgency'));
  if(base.data.operation==='resolve') {
    const result=z.object({resolution_type:z.enum(['Ditangani','Duplikat','Tidak Valid','Di Luar Cakupan']),summary:z.string().trim().min(10).max(3000)}).safeParse({resolution_type:form.get('resolution_type'),summary:form.get('summary')});
    if(!result.success)throw new AppError('VALIDATION','Jenis hasil dan ringkasan 10–3.000 karakter wajib diisi.');
    Object.assign(input,result.data);
    if(result.data.resolution_type==='Duplikat') {
      const number=z.string().regex(/^INC-\d{4}-\d{4,}$/).safeParse(form.get('duplicate_number'));
      if(!number.success)throw new AppError('VALIDATION','Isi nomor tiket acuan yang valid untuk hasil Duplikat.');
      const ref=await (await getServerSupabase()).from('tickets').select('id').eq('ticket_number',number.data).maybeSingle();databaseFailure(ref.error);
      if(!ref.data||ref.data.id===base.data.id)throw new AppError('VALIDATION','Tiket acuan harus tiket lain yang dapat diakses.');
      input.duplicate_of=ref.data.id;
    }
  }
  const {error}=await (await getServerSupabase()).rpc('handle_incident',{p_id:base.data.id,p_version:base.data.version,p_operation:base.data.operation,p_input:input});databaseFailure(error);
  for(const p of ['/it/dashboard','/admin/dashboard','/lapor/dashboard','/it/tiket/'+base.data.id,'/lapor/tiket/'+base.data.id])revalidatePath(p);
  return {ok:true,message:'Perubahan tersimpan bersama riwayat.'};
 }catch(error){return publicError(error);}
}
