import nextEnv from '@next/env';
import pg from 'pg';
import { readFileSync, existsSync } from 'node:fs';
nextEnv.loadEnvConfig(process.cwd());
export function databaseClient() {
  if (!process.env.DATABASE_URL) throw Object.assign(new Error('DATABASE_URL is required'), { code: 'MISSING_CONFIG' });
  const url = new URL(process.env.DATABASE_URL);
  if (!['postgres:', 'postgresql:'].includes(url.protocol)) throw Object.assign(new Error('Invalid connection URI'), { code: 'INVALID_URI' });
  // Never disable certificate verification for hosted connections.
  const local = ['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname);
  const defaultCa = 'certs/supabase-prod-ca-2021.crt';
  const caPath = process.env.DATABASE_CA_CERT || (url.hostname.endsWith('.pooler.supabase.com') && existsSync(defaultCa) ? defaultCa : undefined);
  url.searchParams.delete('sslmode');
  return new pg.Client({ connectionString: url.toString(), connectionTimeoutMillis: 15000,
    ssl: local ? false : { rejectUnauthorized: true, ...(caPath ? { ca: readFileSync(caPath, 'utf8') } : {}) },
  });
}
export function safeDatabaseError(error) {
  console.error(JSON.stringify({ ok: false, code: error.code || error.name, migration: error.migration || undefined }));
  process.exitCode = 1;
}
