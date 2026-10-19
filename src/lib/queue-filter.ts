import {z} from 'zod';
import {categories,statuses,urgencies} from './validation';
export const queueFilter=z.object({
 page:z.coerce.number().int().min(1).max(100000).default(1),
 page_size:z.coerce.number().int().min(1).max(100).default(20),
 search:z.string().trim().max(100).default(''),
 status:z.enum(['','active',...statuses]).default('active'),urgency:z.enum(['','Belum Ditentukan',...urgencies]).default(''),
 category:z.enum(['',...categories]).default(''),
 assignee:z.union([z.enum(['','unassigned','me','inactive']),z.uuid()]).default(''),
 from:z.union([z.literal(''),z.iso.date()]).default(''),to:z.union([z.literal(''),z.iso.date()]).default(''),
 sort:z.enum(['priority','oldest','newest']).default('priority'),
}).refine(f=>!f.from||!f.to||f.from<=f.to,{message:'Rentang tanggal tidak valid.',path:['to']});
