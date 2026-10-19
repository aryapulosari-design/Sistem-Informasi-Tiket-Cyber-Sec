import 'server-only';
import {createHash} from 'node:crypto';
import {getAdminSupabase} from './admin';
import {validateEvidence} from '../image-validation';
import {databaseFailure} from '../db/incidents';
import {AppError} from '../errors';
import type {TicketAttachment} from '@/types';
import {headers} from 'next/headers';

export async function saveEvidence(actor:string,ticket:string,key:string,file:File,body?:string) {
  const image=await validateEvidence(file);
  const admin=getAdminSupabase((await headers()).get('x-correlation-id')||crypto.randomUUID());
  const reserved=await admin.rpc('reserve_evidence',{p_actor:actor,p_ticket:ticket,p_key:key,p_sha:createHash('sha256').update(image.bytes).digest('hex'),p_size:image.bytes.length,p_mime:image.mime});
  databaseFailure(reserved.error);
  const attachment=reserved.data as TicketAttachment;
  if(attachment.state==='finalized'&&body===undefined)return attachment;
  if(attachment.state!=='finalized'){
  const uploaded=await admin.storage.from('evidence').upload(attachment.storage_path,image.bytes,{contentType:image.mime,upsert:false});
  if(uploaded.error && !['409','Duplicate'].includes(String(uploaded.error.statusCode)) && !/already exists/i.test(uploaded.error.message))throw new AppError('SERVICE','Tiket tersimpan, tetapi unggah gambar gagal. Coba lagi dengan gambar yang sama; reservasi tetap tercatat.');
  }
  const finalized=body===undefined?await admin.rpc('finalize_evidence',{p_actor:actor,p_id:attachment.id}):await admin.rpc('finalize_message_evidence',{p_actor:actor,p_id:attachment.id,p_body:body});
  if(finalized.error&&['PT429','PT409','42501'].includes(finalized.error.code))databaseFailure(finalized.error);
  if(finalized.error)throw new AppError('SERVICE','Gambar terunggah, tetapi finalisasi belum berhasil. Ulangi dengan gambar yang sama. Objek tercatat sebagai pending.');
  return finalized.data as TicketAttachment;
}
