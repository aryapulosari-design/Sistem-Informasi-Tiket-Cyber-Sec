import {z} from 'zod';
import {getServerSupabase} from '@/lib/supabase/server';
import {requireActor} from '@/lib/authorization';
import {AppError} from '@/lib/errors';
export async function GET(_request:Request,{params}:{params:Promise<{id:string}>}) {
  const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; sandbox"};
  try {
    await requireActor();const {id}=await params;
    if(!z.uuid().safeParse(id).success)return new Response('Tidak ditemukan',{status:404,headers});
    const client=await getServerSupabase();
    const {data,error}=await client.from('ticket_attachments').select('storage_path,mime_type,state').eq('id',id).eq('state','finalized').maybeSingle();
    if(error)return new Response('Layanan belum tersedia',{status:503,headers});
    if(!data)return new Response('Tidak ditemukan',{status:404,headers});
    const image=await client.storage.from('evidence').download(data.storage_path);
    if(image.error)return new Response('Berkas belum tersedia',{status:503,headers});
    return new Response(image.data,{headers:{...headers,'Content-Type':data.mime_type,'Content-Disposition':`inline; filename="bukti-${id}.${data.mime_type.split('/')[1]}"`}});
  }catch(error){return new Response('Akses ditolak',{status:error instanceof AppError?403:503,headers});}
}
