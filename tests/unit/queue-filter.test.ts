import {describe,it,expect} from 'vitest';
import {queueFilter} from '../../src/lib/queue-filter';
describe('queue query boundary',()=>{
 it('defaults to active tickets and twenty rows',()=>{const f=queueFilter.parse({});expect(f.status).toBe('active');expect(f.page_size).toBe(20);});
 it('caps page size and rejects invalid pagination',()=>{expect(queueFilter.safeParse({page_size:100}).success).toBe(true);for(const f of [{page_size:101},{page_size:0},{page_size:1.5},{page:0},{page:100001}])expect(queueFilter.safeParse(f).success).toBe(false);});
 it('accepts explicit all, own assignment and reassignment filters',()=>{for(const f of [{status:''},{status:'Selesai'},{assignee:'me'},{assignee:'inactive'}])expect(queueFilter.safeParse(f).success).toBe(true);expect(queueFilter.safeParse({assignee:'invalid-id'}).success).toBe(false);});
 it('rejects invalid dates, reversed ranges and unknown categories',()=>{for(const f of [{from:'2026-99-01'},{from:'2026-10-20',to:'2026-10-19'},{category:'injected'}])expect(queueFilter.safeParse(f).success).toBe(false);});
});
