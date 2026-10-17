import { describe, expect, it } from 'vitest';
import { validatePublicEnvironment } from '../../src/lib/config';
describe('configuration fails closed', () => {
  it('never falls back to demo for missing configuration', () => {
    expect(() => validatePublicEnvironment({})).toThrow('Konfigurasi');
    expect(() => validatePublicEnvironment({ APP_MODE: 'invalid' })).toThrow('APP_MODE');
  });
  it('requires explicit demo and rejects it in production', () => {
    expect(validatePublicEnvironment({ APP_MODE: 'demo' }).mode).toBe('demo');
    expect(() => validatePublicEnvironment({ APP_MODE: 'demo', NODE_ENV: 'production' })).toThrow('dilarang');
  });
  it('accepts publishable key and rejects privileged or insecure configuration', () => {
    const valid = { NEXT_PUBLIC_SUPABASE_URL: 'https://test.supabase.co', NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_test' };
    expect(validatePublicEnvironment(valid).mode).toBe('real');
    expect(() => validatePublicEnvironment({ ...valid, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'sb_secret_test' })).toThrow('administratif');
    expect(() => validatePublicEnvironment({ ...valid, NEXT_PUBLIC_SUPABASE_URL: 'http://remote.example' })).toThrow('HTTPS');
  });
});
