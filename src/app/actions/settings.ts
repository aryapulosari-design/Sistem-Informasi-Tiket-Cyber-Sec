'use server';
import {z} from 'zod';
import {revalidatePath} from 'next/cache';
import {requireActor} from '@/lib/authorization';
import {getServerSupabase} from '@/lib/supabase/server';
import {databaseFailure} from '@/lib/db/incidents';
import {publicError,type ActionResult,AppError} from '@/lib/errors';
export async function updateCampusAction(form:FormData):Promise<ActionResult>{
 try {
  await requireActor('admin');
  const parsed=z.object({name:z.string().trim().min(3).max(150),app:z.string().trim().min(3).max(100),timezone:z.string().max(100).refine(v=>{try{new Intl.DateTimeFormat('id-ID',{timeZone:v});return true;}catch{return false;}}),contact:z.string().trim().max(300),hours:z.string().trim().max(300)}).safeParse({name:form.get('campus_name'),app:form.get('app_name'),timezone:form.get('timezone'),contact:form.get('support_contact'),hours:form.get('service_hours')});
  if(!parsed.success)throw new AppError('VALIDATION','Isi nama kampus/aplikasi, zona waktu IANA yang valid, serta kontak/jam layanan maksimal 300 karakter.');
  const p=parsed.data;
  const {error}=await (await getServerSupabase()).rpc('update_campus',{p_name:p.name,p_app:p.app,p_timezone:p.timezone,p_contact:p.contact,p_hours:p.hours});databaseFailure(error);revalidatePath('/','layout');
  return {ok:true,message:'Konfigurasi kampus tersimpan dan audit dicatat.'};
 }catch(error){return publicError(error);}
}
