# Public Supabase CA

This is a public root certificate, not a private key or application credential.

Source verified on 17 October 2026 through official Studio configuration:
https://github.com/supabase/supabase/blob/master/apps/studio/hooks/custom-content/custom-content.json

Distribution template: https://supabase-downloads.s3-ap-southeast-1.amazonaws.com/${env}/ssl/${env}-ca-2021.crt (env=prod).

The migration driver uses this CA only for hosted Supabase pooler domains; other PostgreSQL providers use the system trust store or explicit DATABASE_CA_CERT. Certificate and hostname verification remain enabled. Do not use NODE_TLS_REJECT_UNAUTHORIZED=0 or rejectUnauthorized=false to bypass errors.
