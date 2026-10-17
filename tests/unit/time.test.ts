import {expect,it} from 'vitest';
import {localDateTimeToUtc} from '../../src/lib/time';
it('interprets campus wall time independently of the server time zone',()=>{
  expect(localDateTimeToUtc('2026-10-17T12:30','Asia/Jakarta')).toBe('2026-10-17T05:30:00.000Z');
  expect(localDateTimeToUtc('2026-10-17T12:30','Asia/Makassar')).toBe('2026-10-17T04:30:00.000Z');
});
it('rejects impossible dates and DST gaps',()=>{
  expect(()=>localDateTimeToUtc('2026-02-30T12:30','Asia/Jakarta')).toThrow();
  expect(()=>localDateTimeToUtc('2026-03-08T02:30','America/New_York')).toThrow();
});
