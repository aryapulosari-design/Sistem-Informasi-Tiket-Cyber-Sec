import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { databaseClient, safeDatabaseError } from './database.mjs';
const client = databaseClient();
try {
  await client.connect();
  const baseline = readFileSync('supabase-migrations/migrations/0001_baseline.sql', 'utf8');
  const upgrade = readFileSync('supabase-migrations/migrations/0002_access_and_transactions.sql', 'utf8');
  const { rows } = await client.query("select count(*)::int n from information_schema.tables where table_schema='public' and table_type='BASE TABLE'");
  assert.equal(rows[0].n, 0, 'Run only against an empty development database; existing tables are never dropped.');
  for (const legacy of [false, true]) {
    await client.query('begin');
    try {
      await client.query(baseline);
      let id;
      if (legacy) {
        const user = await client.query("insert into auth.users(id,email,raw_user_meta_data) values(gen_random_uuid(),'migration-fixture@example.invalid','{\"full_name\":\"Migration Fixture\",\"role\":\"admin\"}') returning id");
        id = user.rows[0].id;
        await client.query("insert into public.tickets(reporter_id,title,category,description,incident_time,reporter_additional_notes) values($1,'Migrasi data sintetis','Lainnya','Deskripsi sintetis untuk uji migrasi.',now(),'Keterangan lama yang tetap dipertahankan')", [id]);
      }
      await client.query(upgrade);
      if (legacy) {
        assert.equal((await client.query('select role from public.profiles where id=$1', [id])).rows[0].role, 'pelapor');
        assert.equal((await client.query('select count(*)::int n from public.tickets')).rows[0].n, 1);
        assert.equal((await client.query('select count(*)::int n from public.ticket_messages')).rows[0].n, 1);
      }
      assert.equal((await client.query("select public from storage.buckets where id='evidence'")).rows[0].public, false);
      assert.equal((await client.query("select has_table_privilege('anon','public.tickets','select') allowed")).rows[0].allowed, false);
      assert.equal((await client.query("select has_table_privilege('authenticated','public.tickets','update') allowed")).rows[0].allowed, false);
      console.log(JSON.stringify({ test: legacy ? 'legacy-preservation-upgrade' : 'empty-migration', ok: true, rolledBack: true }));
    } finally { await client.query('rollback'); }
  }
} catch (error) { safeDatabaseError(error); }
finally { await client.end().catch(() => {}); }
