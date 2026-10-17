import { describe, expect, it } from 'vitest';
import { ticketInput, messageInput,loginInput } from '../../src/lib/validation';
const valid = { title: 'Dugaan phishing uji', category: 'Lainnya', description: 'Deskripsi insiden sintetis untuk pengujian.', incident_time: null, incident_time_unknown: true, request_key: 'c588530c-2680-4c9a-973e-61611a172234' };
describe('server input contract', () => {
  it('normalizes account email before validating it',()=>{
    expect(loginInput.parse({email:' USER@EXAMPLE.COM ',password:'test-only-password'}).email).toBe('user@example.com');
  });
  it('accepts unknown time while rejecting unmarked missing time', () => {
    expect(ticketInput.safeParse(valid).success).toBe(true);
    expect(ticketInput.safeParse({ ...valid, incident_time_unknown: false }).success).toBe(false);
  });
  it('rejects privileged fields, invalid categories and whitespace', () => {
    expect(ticketInput.safeParse({ ...valid, role: 'admin' }).success).toBe(false);
    expect(ticketInput.safeParse({ ...valid, category: 'injected' }).success).toBe(false);
    expect(ticketInput.safeParse({ ...valid, description: ' '.repeat(30) }).success).toBe(false);
  });
  it('requires explicit offset for known timestamps', () => {
    expect(ticketInput.safeParse({ ...valid, incident_time_unknown: false, incident_time: '2026-10-17T12:00:00+07:00' }).success).toBe(true);
    expect(ticketInput.safeParse({ ...valid, incident_time_unknown: false, incident_time: '2026-10-17T12:00' }).success).toBe(false);
  });
  it('messages reject empty bodies and invalid visibility', () => {
    const message = { ticket_id: valid.request_key, request_key: valid.request_key, body: ' ', visibility: 'public' };
    expect(messageInput.safeParse(message).success).toBe(false);
    expect(messageInput.safeParse({ ...message, body: 'Keterangan', visibility: 'secret' }).success).toBe(false);
  });
});
