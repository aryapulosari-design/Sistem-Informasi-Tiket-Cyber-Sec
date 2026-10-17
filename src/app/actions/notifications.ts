'use server';
import {z} from 'zod';
import {revalidatePath} from 'next/cache';
import {requireActor} from '@/lib/authorization';
import {getServerSupabase} from '@/lib/supabase/server';
import {databaseFailure} from '@/lib/db/incidents';
import {publicError,type ActionResult,AppError} from '@/lib/errors';
export async function markNotificationsAction(form:FormData):Promise<ActionResult> {
 try {
  const actor=await requireActor();const all=form.get('all')==='true';
  const id=all?null:z.uuid().safeParse(form.get('id'));
  if(!all&&(!id||!id.success))throw new AppError('VALIDATION','Notifikasi tidak valid.');
  let q=(await getServerSupabase()).from('notifications').update({is_read:true}).eq('user_id',actor.id).eq('is_read',false);
  if(!all&&id&&id.success)q=q.eq('id',id.data);
  const {error}=await q;databaseFailure(error);revalidatePath('/notifikasi');return {ok:true,message:all?'Semua notifikasi Anda ditandai dibaca.':'Notifikasi ditandai dibaca.'};
 }catch(error){return publicError(error);}
}
