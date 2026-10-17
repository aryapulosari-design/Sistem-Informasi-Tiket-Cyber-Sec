-- Additive upgrade of the historical tables; never reset or delete user data.
create schema if not exists csirt_private;
revoke all on schema csirt_private from public, anon, authenticated;

alter table public.profiles add column is_active boolean not null default true;
alter table public.tickets alter column incident_time drop not null;
alter table public.tickets add column incident_time_unknown boolean not null default false;
update public.tickets set incident_time_unknown=true where incident_time is null;
alter table public.tickets add constraint tickets_incident_time_consistent check (incident_time_unknown = (incident_time is null));
alter table public.tickets add column version integer not null default 1 check (version > 0);
alter table public.tickets add column resolution_type text check (resolution_type in ('Ditangani','Duplikat','Tidak Valid','Di Luar Cakupan'));
alter table public.tickets add column resolution_summary text;
alter table public.tickets add column duplicate_of uuid references public.tickets(id);
alter table public.tickets add column first_response_at timestamptz;
alter table public.tickets add column resolved_at timestamptz;
alter table public.tickets add constraint duplicate_not_self check (duplicate_of is null or duplicate_of <> id);
alter table public.tickets drop constraint tickets_reporter_id_fkey;
alter table public.tickets add constraint tickets_reporter_id_fkey foreign key(reporter_id) references public.profiles(id) on delete restrict;
alter table public.ticket_logs drop constraint ticket_logs_changed_by_fkey;
alter table public.ticket_logs add constraint ticket_logs_changed_by_fkey foreign key(changed_by) references public.profiles(id) on delete restrict;
alter table public.ticket_logs add column visibility text not null default 'public' check (visibility in ('public','internal'));
alter table public.ticket_logs add column details jsonb not null default '{}';
alter table public.notifications add column event_id uuid references public.ticket_logs(id);
create unique index notification_event_recipient on public.notifications(event_id,user_id) where event_id is not null;

create table public.ticket_messages (
  id uuid primary key default gen_random_uuid(), ticket_id uuid not null references public.tickets(id) on delete restrict,
  author_id uuid not null references public.profiles(id) on delete restrict,
  body text not null check (length(btrim(body)) between 1 and 3000),
  visibility text not null check(visibility in ('public','internal')), created_at timestamptz not null default now()
);
create index ticket_messages_timeline on public.ticket_messages(ticket_id,created_at,id);
create table public.ticket_attachments (
  id uuid primary key default gen_random_uuid(), ticket_id uuid not null references public.tickets(id) on delete restrict,
  message_id uuid references public.ticket_messages(id), uploader_id uuid not null references public.profiles(id),
  storage_path text not null unique, mime_type text not null check(mime_type in ('image/jpeg','image/png','image/webp')),
  size_bytes bigint not null check(size_bytes between 1 and 5242880),
  state text not null default 'pending' check(state in ('pending','finalized','cleanup')),
  created_at timestamptz not null default now()
);
create index attachments_ticket on public.ticket_attachments(ticket_id,state);
create table csirt_private.requests (
  actor_id uuid not null references public.profiles(id), operation text not null, request_key uuid not null,
  payload jsonb not null, result_id uuid not null, created_at timestamptz not null default now(),
  primary key(actor_id,operation,request_key)
);
create table public.audit_events (
  id uuid primary key default gen_random_uuid(), actor_id uuid references public.profiles(id),
  action text not null, target_id text not null, details jsonb not null default '{}', created_at timestamptz not null default now()
);
create table public.campus_settings (
  id boolean primary key default true check(id), campus_name text not null, app_name text not null,
  timezone text not null default 'Asia/Jakarta', support_contact text not null default '', service_hours text not null default '',
  updated_at timestamptz not null default now()
);
insert into public.campus_settings(id,campus_name,app_name) values(true,'UIN Maulana Malik Ibrahim','CSIRT Ticketing');
create index tickets_queue on public.tickets(status,urgency,created_at,id);
create index tickets_assignee on public.tickets(assigned_to,status);
create index tickets_category_date on public.tickets(category,created_at);

create or replace function public.generate_ticket_number() returns text language plpgsql set search_path='' as $$
declare n text; begin
  n:=nextval('public.ticket_number_seq')::text;
  return 'INC-'||to_char(now(),'YYYY')||'-'||lpad(n,greatest(4,length(n)),'0');
end; $$;

-- Preserve legacy notes as append-only messages; split long historical text without truncation.
insert into public.ticket_messages(ticket_id,author_id,body,visibility,created_at)
select t.id,t.reporter_id,substring(t.reporter_additional_notes from n for 3000),'public',t.updated_at
from public.tickets t cross join lateral generate_series(1,length(t.reporter_additional_notes),3000) n
where length(btrim(coalesce(t.reporter_additional_notes,'')))>0 and length(btrim(substring(t.reporter_additional_notes from n for 3000)))>0;

create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path='' as $$
begin
  insert into public.profiles(id,full_name,email,nim_nip,role)
  values(new.id,left(coalesce(new.raw_user_meta_data->>'full_name','Pengguna Baru'),150),new.email,left(new.raw_user_meta_data->>'nim_nip',50),'pelapor');
  return new;
end; $$;
create or replace function public.current_user_role() returns text language sql stable security definer set search_path='' as $$
  select role from public.profiles where id=auth.uid() and is_active;
$$;
create or replace function public.can_view_ticket(p_id uuid) returns boolean language sql stable security definer set search_path='' as $$
  select exists(select 1 from public.tickets where id=p_id and public.current_user_role() is not null and
    (reporter_id=auth.uid() or public.current_user_role() in ('tim_it','admin')));
$$;
create function csirt_private.actor() returns public.profiles language plpgsql stable security definer set search_path='' as $$
declare p public.profiles;
begin select * into p from public.profiles where id=auth.uid() and is_active;
  if p.id is null then raise exception 'ACCESS_DENIED' using errcode='42501'; end if;
  return p;
end; $$;

-- Closed direct writes. Only validated operations below can mutate business data.
do $$ declare p record; begin
  for p in select schemaname,tablename,policyname from pg_policies where schemaname='public' and tablename in
    ('profiles','tickets','ticket_logs','notifications','ticket_messages','ticket_attachments','audit_events','campus_settings')
  loop execute format('drop policy %I on %I.%I',p.policyname,p.schemaname,p.tablename); end loop;
end; $$;
revoke all on public.profiles,public.tickets,public.ticket_logs,public.notifications,public.ticket_messages,public.ticket_attachments,public.audit_events,public.campus_settings from anon,authenticated;
grant select on public.profiles,public.tickets,public.ticket_logs,public.notifications,public.ticket_messages,public.ticket_attachments,public.audit_events,public.campus_settings to authenticated;
grant update(is_read) on public.notifications to authenticated;
revoke all on sequence public.ticket_number_seq from public,anon,authenticated;
alter table public.ticket_messages enable row level security;
alter table public.ticket_attachments enable row level security;
alter table public.audit_events enable row level security;
alter table public.campus_settings enable row level security;
create policy profiles_read on public.profiles for select to authenticated using (
  public.current_user_role() is not null and (id=auth.uid() or public.current_user_role() in ('tim_it','admin'))
);
create policy tickets_read on public.tickets for select to authenticated using (public.can_view_ticket(id));
create policy events_read on public.ticket_logs for select to authenticated using (
  public.can_view_ticket(ticket_id) and (visibility='public' or public.current_user_role() in ('tim_it','admin'))
);
create policy messages_read on public.ticket_messages for select to authenticated using (
  public.can_view_ticket(ticket_id) and (visibility='public' or public.current_user_role() in ('tim_it','admin'))
);
create policy attachments_read on public.ticket_attachments for select to authenticated using (
  public.can_view_ticket(ticket_id) and (state='finalized' or uploader_id=auth.uid()) and
  (message_id is null or exists(select 1 from public.ticket_messages where id=message_id))
);
create policy notifications_read on public.notifications for select to authenticated using (user_id=auth.uid() and public.current_user_role() is not null);
create policy notifications_mark on public.notifications for update to authenticated using (user_id=auth.uid() and public.current_user_role() is not null) with check(user_id=auth.uid() and public.current_user_role() is not null);
create policy audit_read on public.audit_events for select to authenticated using (public.current_user_role()='admin');
create policy campus_read on public.campus_settings for select to authenticated using (public.current_user_role() is not null);

create function csirt_private.emit(p_ticket uuid,p_action text,p_note text,p_visibility text default 'public',p_details jsonb default '{}')
returns uuid language plpgsql security definer set search_path='' as $$
declare e uuid; t public.tickets; who public.profiles;
begin
  who:=csirt_private.actor(); select * into strict t from public.tickets where id=p_ticket;
  insert into public.ticket_logs(ticket_id,changed_by,action_type,action_note,visibility,details,new_status,new_urgency)
  values(p_ticket,who.id,p_action,p_note,p_visibility,p_details,t.status,t.urgency) returning id into e;
  insert into public.notifications(user_id,ticket_id,event_id,title,message)
  select distinct p.id,t.id,e,p_action,t.ticket_number from public.profiles p
  where p.is_active and p.id<>who.id and (
    (p_visibility='public' and p.id=t.reporter_id) or
    (p_action='Tiket dibuat' and p.role in ('tim_it','admin')) or
    (p_action='Penugasan' and (p.id=t.assigned_to or p.id::text=p_details->>'old_assignee'))
  );
  return e;
end; $$;

create function public.create_incident(p_input jsonb) returns public.tickets language plpgsql security definer set search_path='' as $$
declare who public.profiles; t public.tickets; r csirt_private.requests; k uuid;
begin
  who:=csirt_private.actor();
  if exists(select 1 from jsonb_object_keys(p_input) x where x not in ('title','category','description','incident_time','incident_time_unknown','request_key')) then raise exception 'INVALID_FIELD' using errcode='22023'; end if;
  if length(btrim(coalesce(p_input->>'title',''))) not between 10 and 150 or length(btrim(coalesce(p_input->>'description',''))) not between 20 and 5000 then raise exception 'INVALID_INPUT' using errcode='22023'; end if;
  if coalesce(p_input->>'category','') not in ('Phishing / Penipuan','Akun Diretas / Akses Ilegal','Malware / Virus','Website Error / Defaced','Kebocoran Data','Lainnya') then raise exception 'INVALID_CATEGORY' using errcode='22023'; end if;
  if p_input->>'incident_time_unknown' is null or (p_input->>'incident_time_unknown')::boolean <> (nullif(p_input->>'incident_time','') is null) then raise exception 'INVALID_TIME' using errcode='22023'; end if;
  k:=(p_input->>'request_key')::uuid;
  if k is null then raise exception 'MISSING_KEY' using errcode='22023'; end if;
  perform pg_advisory_xact_lock(hashtextextended(who.id::text||'create'||k::text,0));
  select * into r from csirt_private.requests where actor_id=who.id and operation='create' and request_key=k;
  if found then
    if r.payload<>p_input then raise exception 'IDEMPOTENCY_CONFLICT' using errcode='40001'; end if;
    select * into strict t from public.tickets where id=r.result_id; return t;
  end if;
  insert into public.tickets(reporter_id,title,category,description,incident_time,incident_time_unknown)
  values(who.id,btrim(p_input->>'title'),p_input->>'category',btrim(p_input->>'description'),nullif(p_input->>'incident_time','')::timestamptz,(p_input->>'incident_time_unknown')::boolean) returning * into t;
  perform csirt_private.emit(t.id,'Tiket dibuat','Tiket dibuat oleh pelapor.');
  insert into csirt_private.requests values(who.id,'create',k,p_input,t.id,now());
  return t;
end; $$;

-- One narrow operation per intent. Row lock + version checks prevent stale updates.
create function public.handle_incident(p_id uuid,p_version integer,p_operation text,p_input jsonb) returns public.tickets language plpgsql security definer set search_path='' as $$
declare who public.profiles; t public.tickets; old_t public.tickets; note text; target uuid; event_name text;
begin
  who:=csirt_private.actor();
  if who.role not in ('tim_it','admin') then raise exception 'ACCESS_DENIED' using errcode='42501'; end if;
  select * into t from public.tickets where id=p_id for update;
  if not found then raise exception 'NOT_FOUND' using errcode='P0002'; end if;
  if p_version is null or t.version<>p_version then raise exception 'VERSION_CONFLICT' using errcode='40001'; end if;
  old_t:=t; note:=btrim(coalesce(p_input->>'note',''));
  if length(note) not between 10 and 3000 then raise exception 'INVALID_NOTE' using errcode='22023'; end if;
  if p_operation='claim' then
    if exists(select 1 from jsonb_object_keys(p_input) x where x<>'note') then raise exception 'INVALID_FIELD' using errcode='22023'; end if;
    if who.role<>'tim_it' or t.assigned_to is not null or t.status='Selesai' then raise exception 'CLAIM_CONFLICT' using errcode='40001'; end if;
    t.assigned_to:=who.id; event_name:='Penugasan';
  elsif p_operation='assign' then
    if exists(select 1 from jsonb_object_keys(p_input) x where x not in ('note','assignee')) then raise exception 'INVALID_FIELD' using errcode='22023'; end if;
    if who.role<>'admin' then raise exception 'ACCESS_DENIED' using errcode='42501'; end if;
    target:=(p_input->>'assignee')::uuid;
    if not exists(select 1 from public.profiles where id=target and role='tim_it' and is_active) then raise exception 'INVALID_ASSIGNEE' using errcode='22023'; end if;
    t.assigned_to:=target; event_name:='Penugasan';
  else
    if who.role<>'admin' and t.assigned_to is distinct from who.id then raise exception 'ACCESS_DENIED' using errcode='42501'; end if;
    if p_operation='triage' then
      if exists(select 1 from jsonb_object_keys(p_input) x where x not in ('note','urgency')) then raise exception 'INVALID_FIELD' using errcode='22023'; end if;
      if coalesce(p_input->>'urgency','') not in ('Rendah','Sedang','Tinggi','Kritis') then raise exception 'INVALID_URGENCY' using errcode='22023'; end if;
      t.urgency:=p_input->>'urgency'; event_name:='Triase';
    elsif p_operation in ('start','reopen') then
      if exists(select 1 from jsonb_object_keys(p_input) x where x<>'note') then raise exception 'INVALID_FIELD' using errcode='22023'; end if;
      if (p_operation='start' and t.status<>'Diterima') or (p_operation='reopen' and (who.role<>'admin' or t.status<>'Selesai')) then raise exception 'INVALID_TRANSITION' using errcode='22023'; end if;
      if t.urgency='Belum Ditentukan' or not exists(select 1 from public.profiles where id=t.assigned_to and role='tim_it' and is_active) then raise exception 'TRIAGE_ASSIGNMENT_REQUIRED' using errcode='22023'; end if;
      t.status:='Diproses'; t.resolved_at:=null;
      t.resolution_type:=null; t.resolution_summary:=null; t.duplicate_of:=null;
      t.first_response_at:=coalesce(t.first_response_at,now());
      event_name:=case when p_operation='start' then 'Mulai penanganan' else 'Dibuka kembali' end;
    elsif p_operation='resolve' then
      if exists(select 1 from jsonb_object_keys(p_input) x where x not in ('note','resolution_type','summary','duplicate_of')) then raise exception 'INVALID_FIELD' using errcode='22023'; end if;
      if t.status<>'Diproses' then raise exception 'INVALID_TRANSITION' using errcode='22023'; end if;
      if coalesce(p_input->>'resolution_type','') not in ('Ditangani','Duplikat','Tidak Valid','Di Luar Cakupan') or length(btrim(coalesce(p_input->>'summary',''))) not between 10 and 3000 then raise exception 'RESOLUTION_REQUIRED' using errcode='22023'; end if;
      t.resolution_type:=p_input->>'resolution_type'; t.resolution_summary:=btrim(p_input->>'summary');
      if t.resolution_type='Duplikat' then
        t.duplicate_of:=(p_input->>'duplicate_of')::uuid;
        if t.duplicate_of is null or t.duplicate_of=t.id or not public.can_view_ticket(t.duplicate_of) then raise exception 'INVALID_DUPLICATE' using errcode='22023'; end if;
      end if;
      t.status:='Selesai'; t.resolved_at:=now(); t.first_response_at:=coalesce(t.first_response_at,now()); event_name:='Tiket selesai';
    else raise exception 'INVALID_OPERATION' using errcode='22023'; end if;
  end if;
  update public.tickets set assigned_to=t.assigned_to,urgency=t.urgency,status=t.status,
    resolution_type=t.resolution_type,resolution_summary=t.resolution_summary,duplicate_of=t.duplicate_of,
    first_response_at=t.first_response_at,resolved_at=t.resolved_at,version=version+1 where id=t.id returning * into t;
  perform csirt_private.emit(t.id,event_name,note,'public',jsonb_build_object('old_status',old_t.status,'old_urgency',old_t.urgency,'old_assignee',old_t.assigned_to,'resolution_type',t.resolution_type,'summary',t.resolution_summary,'previous_resolution',old_t.resolution_summary,'previous_resolved_at',old_t.resolved_at));
  return t;
end; $$;

create function public.add_incident_message(p_id uuid,p_body text,p_visibility text,p_request_key uuid) returns public.ticket_messages language plpgsql security definer set search_path='' as $$
declare who public.profiles; t public.tickets; msg public.ticket_messages; r csirt_private.requests; payload jsonb;
begin
  who:=csirt_private.actor();
  if not public.can_view_ticket(p_id) then raise exception 'ACCESS_DENIED' using errcode='42501'; end if;
  if p_visibility not in ('public','internal') or p_visibility is null or length(btrim(coalesce(p_body,''))) not between 1 and 3000 or p_request_key is null then raise exception 'INVALID_INPUT' using errcode='22023'; end if;
  select * into strict t from public.tickets where id=p_id for update;
  if who.role='pelapor' and p_visibility<>'public' then raise exception 'ACCESS_DENIED' using errcode='42501'; end if;
  if who.role='tim_it' and p_visibility='internal' and t.assigned_to is distinct from who.id then raise exception 'ACCESS_DENIED' using errcode='42501'; end if;
  if who.role='tim_it' and who.id<>t.reporter_id and t.assigned_to is distinct from who.id then raise exception 'ACCESS_DENIED' using errcode='42501'; end if;
  payload:=jsonb_build_object('ticket_id',p_id,'body',btrim(p_body),'visibility',p_visibility);
  perform pg_advisory_xact_lock(hashtextextended(who.id::text||'message'||p_request_key::text,0));
  select * into r from csirt_private.requests where actor_id=who.id and operation='message' and request_key=p_request_key;
  if found then
    if r.payload<>payload then raise exception 'IDEMPOTENCY_CONFLICT' using errcode='40001'; end if;
    select * into strict msg from public.ticket_messages where id=r.result_id; return msg;
  end if;
  insert into public.ticket_messages(ticket_id,author_id,body,visibility) values(p_id,who.id,btrim(p_body),p_visibility) returning * into msg;
  if p_visibility='public' and who.role in ('tim_it','admin') and who.id<>t.reporter_id then
    update public.tickets set first_response_at=coalesce(first_response_at,now()) where id=p_id;
  end if;
  perform csirt_private.emit(p_id,case when p_visibility='internal' then 'Catatan internal' else 'Pesan publik' end,btrim(p_body),p_visibility,jsonb_build_object('message_id',msg.id));
  insert into csirt_private.requests values(who.id,'message',p_request_key,payload,msg.id,now());
  return msg;
end; $$;

create function public.manage_account(p_id uuid,p_role text,p_active boolean,p_reason text) returns void language plpgsql security definer set search_path='' as $$
declare who public.profiles; previous public.profiles;
begin
  who:=csirt_private.actor();
  if who.role<>'admin' then raise exception 'ACCESS_DENIED' using errcode='42501'; end if;
  if coalesce(p_role,'') not in ('pelapor','tim_it','admin') or p_active is null or length(btrim(coalesce(p_reason,''))) not between 10 and 3000 then raise exception 'INVALID_INPUT' using errcode='22023'; end if;
  perform pg_advisory_xact_lock(hashtext('csirt-admin-lifecycle'));
  select * into strict previous from public.profiles where id=p_id for update;
  if previous.role='admin' and previous.is_active and (p_role<>'admin' or not p_active) and not exists(select 1 from public.profiles where role='admin' and is_active and id<>p_id) then raise exception 'LAST_ADMIN' using errcode='22023'; end if;
  update public.profiles set role=p_role,is_active=p_active where id=p_id;
  insert into public.audit_events(actor_id,action,target_id,details) values(who.id,'Akun diperbarui',p_id::text,jsonb_build_object('old_role',previous.role,'role',p_role,'old_active',previous.is_active,'active',p_active,'reason',btrim(p_reason)));
end; $$;

create function public.update_campus(p_name text,p_app text,p_timezone text,p_contact text,p_hours text) returns void language plpgsql security definer set search_path='' as $$
declare who public.profiles;
begin
  who:=csirt_private.actor();
  if who.role<>'admin' then raise exception 'ACCESS_DENIED' using errcode='42501'; end if;
  if length(btrim(coalesce(p_name,''))) not between 3 and 150 or length(btrim(coalesce(p_app,''))) not between 3 and 100 or not exists(select 1 from pg_timezone_names where name=p_timezone) or length(coalesce(p_contact,''))>300 or length(coalesce(p_hours,''))>300 then raise exception 'INVALID_INPUT' using errcode='22023'; end if;
  update public.campus_settings set campus_name=btrim(p_name),app_name=btrim(p_app),timezone=p_timezone,support_contact=coalesce(p_contact,''),service_hours=coalesce(p_hours,''),updated_at=now() where id;
  insert into public.audit_events(actor_id,action,target_id) values(who.id,'Konfigurasi kampus diperbarui','campus');
end; $$;

-- Old public evidence is closed immediately. Legacy object inventory is handled before finalization.
update storage.buckets set public=false,file_size_limit=5242880,allowed_mime_types=array['image/jpeg','image/png','image/webp'] where id='evidence';
drop policy if exists evidence_insert on storage.objects;
drop policy if exists evidence_public_read on storage.objects;
drop policy if exists evidence_delete_staff on storage.objects;
create policy evidence_private_read on storage.objects for select to authenticated using (
  bucket_id='evidence' and exists(select 1 from public.ticket_attachments a where a.storage_path=name and a.state='finalized')
);

-- Restrict every callable function; no wildcard EXECUTE grants.
revoke all on all functions in schema csirt_private from public,anon,authenticated;
revoke all on function public.handle_new_user(),public.set_updated_at(),public.generate_ticket_number(),public.current_user_role(),public.can_view_ticket(uuid),
  public.create_incident(jsonb),public.handle_incident(uuid,integer,text,jsonb),public.add_incident_message(uuid,text,text,uuid),
  public.manage_account(uuid,text,boolean,text),public.update_campus(text,text,text,text,text) from public,anon,authenticated;
grant execute on function public.current_user_role(),public.can_view_ticket(uuid),public.create_incident(jsonb),
  public.handle_incident(uuid,integer,text,jsonb),public.add_incident_message(uuid,text,text,uuid),
  public.manage_account(uuid,text,boolean,text),public.update_campus(text,text,text,text,text) to authenticated;
