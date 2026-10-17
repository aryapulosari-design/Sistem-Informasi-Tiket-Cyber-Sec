import { createClient } from '@supabase/supabase-js';
import { randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { databaseClient, safeDatabaseError } from './database.mjs';
const path = '.test-secrets/fixtures.json';
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
const admin = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const client = databaseClient();
try {
  await client.connect();
  const reference = new URL(url).hostname;
  const stored = existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : { project: reference, accounts: {} };
  if (stored.project !== reference) throw Object.assign(new Error('Fixture project mismatch'), { code: 'FIXTURE_PROJECT_MISMATCH' });
  const definitions = [['pelaporA','pelapor',true],['pelaporB','pelapor',true],['petugasA','tim_it',true],['petugasB','tim_it',true],['admin','admin',true],['inactive','pelapor',false]];
  mkdirSync('.test-secrets', { recursive: true });
  for (const [name, role, active] of definitions) {
    if (!stored.accounts[name]) {
      const email = `qa-${name.toLowerCase()}-${randomBytes(5).toString('hex')}@example.invalid`;
      const password = randomBytes(24).toString('base64url');
      const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true,
        user_metadata: { full_name: `QA ${name}`, role: 'admin' }, app_metadata:{csirt_provisioned:true},
      });
      if (error || !data.user) throw Object.assign(new Error('Auth fixture creation failed'), { code: error?.code || 'AUTH_FIXTURE_FAILED' });
      stored.accounts[name] = { id: data.user.id, email, password };
      writeFileSync(path, JSON.stringify(stored, null, 2));
    }
    const account = stored.accounts[name];
    const { rows } = await client.query('select role from public.profiles where id=$1', [account.id]);
    if (!rows.length) throw Object.assign(new Error('Profile trigger missing'), { code: 'PROFILE_MISSING' });
    await client.query('update public.profiles set role=$2,is_active=$3 where id=$1', [account.id, role, active]);
  }
  console.log(JSON.stringify({ ok: true, fixtureCount: definitions.length, credentials: 'Stored only in ignored .test-secrets directory; not printed.' }));
} catch (error) { safeDatabaseError(error); }
finally { await client.end().catch(() => {}); }
