import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { databaseClient, safeDatabaseError } from './database.mjs';
let client;
try {
  client = databaseClient(); await client.connect();
  await client.query('begin');
  await client.query("select pg_advisory_xact_lock(hashtext('csirt-migrations'))");
  await client.query('create schema if not exists csirt_migrations');
  await client.query('revoke all on schema csirt_migrations from public, anon, authenticated');
  await client.query('create table if not exists csirt_migrations.ledger (name text primary key, checksum text not null, applied_at timestamptz not null default now())');
  const done = new Map((await client.query('select name, checksum from csirt_migrations.ledger')).rows.map(row => [row.name, row.checksum]));
  const files = readdirSync('supabase-migrations/migrations').filter(name => /^\d+.*\.sql$/.test(name)).sort();
  const applied = [];
  for (const name of files) {
    const sql = readFileSync(`supabase-migrations/migrations/${name}`, 'utf8');
    const checksum = createHash('sha256').update(sql).digest('hex');
    if (done.has(name)) {
      if (done.get(name) !== checksum) throw Object.assign(new Error('Applied migration checksum changed'), { code: 'CHECKSUM_MISMATCH', migration: name });
      continue;
    }
    try { await client.query(sql); }
    catch (error) { error.migration = name; throw error; }
    await client.query('insert into csirt_migrations.ledger(name,checksum) values ($1,$2)', [name, checksum]);
    applied.push(name);
  }
  await client.query("notify pgrst, 'reload schema'");
  await client.query('commit');
  console.log(JSON.stringify({ ok: true, applied }));
} catch (error) { if (client) await client.query('rollback').catch(() => {}); safeDatabaseError(error); }
finally { if (client) await client.end().catch(() => {}); }
