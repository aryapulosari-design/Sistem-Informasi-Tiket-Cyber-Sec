'use server';
import {z} from 'zod';
import {revalidatePath} from 'next/cache';
import {requireActor} from '@/lib/authorization';
import {publicError,type ActionResult,AppError} from '@/lib/errors';
import {saveEvidence} from '@/lib/supabase/storage';
export async function uploadEvidenceAction(form:FormData):Promise<ActionResult> {
  try {
    const actor=await requireActor();
    const id=z.uuid().parse(form.get('ticket_id'));const key=z.uuid().parse(form.get('request_key'));
    const file=form.get('evidence');
    if(!(file instanceof File)||file.size===0)throw new AppError('VALIDATION','Pilih gambar bukti terlebih dahulu.');
    const body=z.string().trim().min(1).max(3000).parse(form.get('evidence_body')||'Bukti gambar susulan.');
    await saveEvidence(actor.id,id,key,file,body);
    revalidatePath('/lapor/tiket/'+id);revalidatePath('/it/tiket/'+id);
    return {ok:true,message:'Lampiran privat berhasil disimpan.'};
  }catch(error){return publicError(error);}
}
