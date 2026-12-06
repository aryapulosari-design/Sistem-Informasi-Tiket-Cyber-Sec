import 'server-only';
import {z} from 'zod';
import {getServerSupabase} from '@/lib/supabase/server';
import {AppError} from '@/lib/errors';
import type {CampusSettings,Ticket,TicketLog,Profile} from '@/types';
import {queueFilter} from '../queue-filter';
import {localDateTimeToUtc} from '../time';

export const ticketColumns='id,ticket_number,reporter_id,assigned_to,title,category,description,incident_time,incident_time_unknown,status,urgency,version,resolution_type,resolution_summary,duplicate_of,first_response_at,resolved_at,created_at,updated_at';
export function databaseFailure(error:{code?:string}|null) {
  if(!error)return;
  if(error.code==='PT429')throw new AppError('VALIDATION','Batas pengiriman tercapai. Tunggu sampai jendela kuota berakhir sebelum mengirim lagi.');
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
export function pageNumber(value:unknown) {const parsed=z.coerce.number().int().min(1).max(100000).safeParse(value || 1);return parsed.success?parsed.data:1;}
export async function staffMembers(activeOnly=true):Promise<Profile[]> {
  let query=(await getServerSupabase()).from('profiles').select('id,full_name,role,is_active').eq('role','tim_it').order('full_name');
  if(activeOnly)query=query.eq('is_active',true);
  const {data,error}=await query;
  databaseFailure(error);return data as Profile[];
}
export async function incidentPeople(id:string):Promise<Record<string,string>> {
  const {data,error}=await (await getServerSupabase()).rpc('incident_people',{p_id:id});databaseFailure(error);return data;
}
export type QueueStats={total:number;received:number;waiting:number;processing:number;critical:number;resolved:number;unassigned:number;mine_active:number;needs_reassignment?:number;by_urgency:Record<string,number>;by_category:Record<string,number>};
export type QueueAssignee={id:string;full_name:string;is_active?:boolean;eligible?:boolean};
export async function searchTickets(filter:z.infer<typeof queueFilter>,own=false):Promise<{tickets:Ticket[];total:number;page_size:number;assignees:QueueAssignee[];stats:QueueStats}> {
  const tz=(await campusSettings()).timezone;
  const from=filter.from?localDateTimeToUtc(filter.from+'T00:00',tz):'';
  const nextDay=filter.to?new Date(Date.parse(filter.to+'T00:00Z')+86400000).toISOString().slice(0,10):'';
  const to=nextDay?localDateTimeToUtc(nextDay+'T00:00',tz):'';
  if(from&&to&&from>=to)throw new AppError('VALIDATION','Rentang tanggal tidak valid.');
  const {data,error}=await (await getServerSupabase()).rpc('search_incidents',{p_filter:{...filter,from,to,own}});databaseFailure(error);return data;
}
