-- Forward fix: intentional business conflicts use HTTP 409, not serialization failures that gateways may retry.
create or replace function public.create_incident(p_input jsonb) returns public.tickets language plpgsql security definer set search_path='' as $$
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
    if r.payload<>p_input then raise exception 'IDEMPOTENCY_CONFLICT' using errcode='PT409'; end if;
    select * into strict t from public.tickets where id=r.result_id; return t;
  end if;
  insert into public.tickets(reporter_id,title,category,description,incident_time,incident_time_unknown)
  values(who.id,btrim(p_input->>'title'),p_input->>'category',btrim(p_input->>'description'),nullif(p_input->>'incident_time','')::timestamptz,(p_input->>'incident_time_unknown')::boolean) returning * into t;
  perform csirt_private.emit(t.id,'Tiket dibuat','Tiket dibuat oleh pelapor.');
  insert into csirt_private.requests values(who.id,'create',k,p_input,t.id,now());
  return t;
end; $$;

create or replace function public.handle_incident(p_id uuid,p_version integer,p_operation text,p_input jsonb) returns public.tickets language plpgsql security definer set search_path='' as $$
declare who public.profiles; t public.tickets; old_t public.tickets; note text; target uuid; event_name text;
begin
  who:=csirt_private.actor();
  if who.role not in ('tim_it','admin') then raise exception 'ACCESS_DENIED' using errcode='42501'; end if;
  select * into t from public.tickets where id=p_id for update;
  if not found then raise exception 'NOT_FOUND' using errcode='P0002'; end if;
  if p_version is null or t.version<>p_version then raise exception 'VERSION_CONFLICT' using errcode='PT409'; end if;
  old_t:=t; note:=btrim(coalesce(p_input->>'note',''));
  if length(note) not between 10 and 3000 then raise exception 'INVALID_NOTE' using errcode='22023'; end if;
  if p_operation='claim' then
    if exists(select 1 from jsonb_object_keys(p_input) x where x<>'note') then raise exception 'INVALID_FIELD' using errcode='22023'; end if;
    if who.role<>'tim_it' or t.assigned_to is not null or t.status='Selesai' then raise exception 'CLAIM_CONFLICT' using errcode='PT409'; end if;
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

create or replace function public.add_incident_message(p_id uuid,p_body text,p_visibility text,p_request_key uuid) returns public.ticket_messages language plpgsql security definer set search_path='' as $$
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
    if r.payload<>payload then raise exception 'IDEMPOTENCY_CONFLICT' using errcode='PT409'; end if;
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
