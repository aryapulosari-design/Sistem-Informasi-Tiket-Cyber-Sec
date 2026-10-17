import {describe,it,expect} from 'vitest';
import {smtpOptions} from '../../src/lib/mail-config.mjs';
describe('SMTP credential formatting',()=>{
  it('normalizes Gmail App Password presentation spaces only',()=>{
    expect(smtpOptions({EMAIL_HOST:'smtp.gmail.com',EMAIL_PASS:'aaaa bbbb cccc dddd',EMAIL_PORT:'465'}).auth.pass).toBe('aaaabbbbccccdddd');
    expect(smtpOptions({EMAIL_HOST:'other.example',EMAIL_PASS:'keep spaces',EMAIL_PORT:'587'}).auth.pass).toBe('keep spaces');
  });
});
