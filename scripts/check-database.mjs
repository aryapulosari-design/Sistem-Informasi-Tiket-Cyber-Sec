import { databaseClient, safeDatabaseError } from './database.mjs';
let client;
try {
  client = databaseClient(); await client.connect();
  const { rows } = await client.query("select current_setting('server_version_num') as version, (select count(*) from information_schema.tables where table_schema='public' and table_type='BASE TABLE')::int as public_tables");
  console.log(JSON.stringify({ check: 'database-connectivity', ok: true, ...rows[0] }));
} catch (error) { safeDatabaseError(error); }
finally { if (client) await client.end().catch(() => {}); }
