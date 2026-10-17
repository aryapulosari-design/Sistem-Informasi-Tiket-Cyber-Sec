import nextEnv from '@next/env';
import nodemailer from 'nodemailer';
nextEnv.loadEnvConfig(process.cwd());
const env = process.env;
let failed = false;
function report(check, ok, detail) {
  console.log(JSON.stringify({ check, ok, detail }));
  if (!ok) failed = true;
}
const key = env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
report('public-config', !!(env.NEXT_PUBLIC_SUPABASE_URL && key), 'Only presence is reported; no credentials are printed.');
report('admin-config', !!(env.SUPABASE_SECRET_KEY || env.SUPABASE_SERVICE_ROLE_KEY), 'Required for Auth administration.');
report('database-config', /^postgres(ql)?:\/\//.test(env.DATABASE_URL || ''), 'Complete connection URI required; password alone is insufficient.');
if (env.NEXT_PUBLIC_SUPABASE_URL && key) {
  try {
    const response = await fetch(`${env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/settings`, { headers: { apikey: key }, signal: AbortSignal.timeout(15000) });
    report('supabase-connectivity', response.ok, `HTTP ${response.status}`);
    if (response.ok) {
      const settings = await response.json();
      report('invite-only', settings.disable_signup === true, 'Public signup must be disabled in Supabase Auth before account acceptance.');
    }
  } catch (error) { report('supabase-connectivity', false, error.cause?.code || error.name); }
}
const mailReady = ['EMAIL_HOST', 'EMAIL_PORT', 'EMAIL_USER', 'EMAIL_PASS', 'EMAIL_FROM'].every(name => !!env[name]);
report('smtp-config', mailReady, 'No message is sent by this check.');
if (mailReady) {
  const transport = nodemailer.createTransport({
    host: env.EMAIL_HOST, port: Number(env.EMAIL_PORT), secure: Number(env.EMAIL_PORT) === 465,
    auth: { user: env.EMAIL_USER, pass: env.EMAIL_PASS }, connectionTimeout: 15000, greetingTimeout: 15000, socketTimeout: 15000,
  });
  try { await transport.verify(); report('smtp-connectivity', true, 'Server authenticated; delivery not yet tested.'); }
  catch (error) { report('smtp-connectivity', false, error.code || error.name); }
  finally { transport.close(); }
}
process.exitCode = failed ? 1 : 0;
