import {describe,it,expect} from 'vitest';
import {applicationOrigin,safeAuthNext,roleHome} from '../../src/lib/auth-links';
describe('auth redirect boundaries',()=>{
  it('only accepts allowed internal callback destinations',()=>{
    expect(safeAuthNext('https://attacker.example')).toBe('/lapor/dashboard');
    expect(safeAuthNext('//attacker.example')).toBe('/lapor/dashboard');
    expect(safeAuthNext('/auth/set-password')).toBe('/auth/set-password');
    expect(roleHome('admin')).toBe('/admin/dashboard');
  });
  it('rejects insecure remote origins and credentials',()=>{
    expect(()=>applicationOrigin({APP_URL:'http://remote.example'})).toThrow();
    expect(()=>applicationOrigin({APP_URL:'https://user:password@example.com'})).toThrow();
    expect(applicationOrigin({APP_URL:'http://localhost:3100/path'})).toBe('http://localhost:3100');
  });
});
