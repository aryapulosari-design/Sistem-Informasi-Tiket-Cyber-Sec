import 'server-only';
import {z} from 'zod';
import {getServerSupabase} from '@/lib/supabase/server';
import {AppError} from '@/lib/errors';
import type {CampusSettings,Ticket,TicketLog} from '@/types';

export const ticketColumns='id,ticket_number,reporter_id,assigned_to,title,category,description,incident_time,incident_time_unknown,status,urgency,version,resolution_type,resolution_summary,duplicate_of,first_response_at,resolved_at,created_at,updated_at';
export function databaseFailure(error:{code?:string}|null) {
  if(!error)return;
  if(error.code==='PT409' || error.code==='40001')throw new AppError('CONFLICT','Data sudah berubah atau permintaan bertentangan. Muat ulang sebelum mencoba lagi.');
  if(error.code==='42501')throw new AppError('FORBIDDEN','Anda tidak berhak melakukan tindakan ini.');
  if(error.code==='22023')throw new AppError('VALIDATION','Data atau transisi ditolak. Periksa isian dan kondisi tiket terbaru.');
  throw new AppError('SERVICE','Data belum dapat dimuat atau disimpan. Periksa koneksi dan coba kembali.');
}
export async function campusSettings():Promise<CampusSettings> {
  const {data,error}=await (await getServerSupabase()).from('campus_settings').select('*').single();
  databaseFailure(error);return data as CampusSettings;
}
export async function readTicket(id:string):Promise<Ticket|null> {
  if(!z.uuid().safeParse(id).success)return null;
  const {data,error}=await (await getServerSupabase()).from('tickets').select(ticketColumns).eq('id',id).maybeSingle();
  databaseFailure(error);return data as Ticket|null;
}
export async function readHistory(id:string):Promise<TicketLog[]> {
  const {data,error}=await (await getServerSupabase()).from('ticket_logs').select('id,ticket_id,changed_by,action_type,action_note,visibility,new_status,new_urgency,details,created_at').eq('ticket_id',id).order('created_at').order('id');
  databaseFailure(error);return data as TicketLog[];
}
export async function ownTickets(reporter:string,page:number) {
  const {data,error,count}=await (await getServerSupabase()).from('tickets').select(ticketColumns,{count:'exact'}).eq('reporter_id',reporter).order('created_at',{ascending:false}).order('id').range((page-1)*10,page*10-1);
  databaseFailure(error);return {tickets:data as Ticket[],total:count||0};
}
export function pageNumber(value:unknown) {const parsed=z.coerce.number().int().min(1).max(100000).safeParse(value || 1);return parsed.success?parsed.data:1;}
