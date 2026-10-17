alter table public.ticket_attachments add column request_key uuid;
alter table public.ticket_attachments add column sha256 text;
create unique index attachment_request_key on public.ticket_attachments(uploader_id,request_key);
-- Upload only from the trusted validator. Regular users retain RLS protected reads.
create function public.reserve_evidence(p_actor uuid,p_ticket uuid,p_key uuid,p_sha text,p_size bigint,p_mime text)
returns public.ticket_attachments language plpgsql security definer set search_path='' as $$
declare who public.profiles; t public.tickets; a public.ticket_attachments; n bigint; b bigint; ext text;
begin
  select * into who from public.profiles where id=p_actor and is_active;
  select * into t from public.tickets where id=p_ticket for update;
  if who.id is null or t.id is null or not (who.id=t.reporter_id or who.role='admin' or (who.role='tim_it' and t.assigned_to=who.id)) then raise exception 'ACCESS_DENIED' using errcode='42501'; end if;
  if p_key is null or p_sha !~ '^[a-f0-9]{64}$' or p_sha is null or p_size not between 1 and 5242880 or p_size is null or p_mime not in ('image/jpeg','image/png','image/webp') or p_mime is null then raise exception 'INVALID_INPUT' using errcode='22023'; end if;
  select * into a from public.ticket_attachments where uploader_id=p_actor and request_key=p_key;
  if found then
    if a.ticket_id<>p_ticket or a.sha256<>p_sha or a.size_bytes<>p_size or a.mime_type<>p_mime or a.state='cleanup' then raise exception 'IDEMPOTENCY_CONFLICT' using errcode='PT409'; end if;
    return a;
  end if;
  select count(*),coalesce(sum(size_bytes),0) into n,b from public.ticket_attachments where ticket_id=p_ticket and state in ('pending','finalized');
  if n>=10 or b+p_size>52428800 then raise exception 'ATTACHMENT_LIMIT' using errcode='22023'; end if;
  ext:=case p_mime when 'image/jpeg' then 'jpg' when 'image/png' then 'png' else 'webp' end;
  a.id:=gen_random_uuid();
  insert into public.ticket_attachments(id,ticket_id,uploader_id,storage_path,mime_type,size_bytes,request_key,sha256)
  values(a.id,p_ticket,p_actor,p_ticket::text||'/'||a.id::text||'.'||ext,p_mime,p_size,p_key,p_sha) returning * into a;
  return a;
end; $$;
create function public.finalize_evidence(p_actor uuid,p_id uuid) returns public.ticket_attachments
language plpgsql security definer set search_path='' as $$
declare a public.ticket_attachments; t public.tickets; who public.profiles;
begin
  select ticket_id into a.ticket_id from public.ticket_attachments where id=p_id;
  select * into t from public.tickets where id=a.ticket_id for update;
  select * into a from public.ticket_attachments where id=p_id for update;
  select * into who from public.profiles where id=p_actor and is_active;
  if who.id is null or a.uploader_id<>p_actor or a.id is null or not (t.reporter_id=who.id or who.role='admin' or (who.role='tim_it' and t.assigned_to=who.id)) then raise exception 'ACCESS_DENIED' using errcode='42501'; end if;
  if a.state='finalized' then return a; end if;
  if a.state<>'pending' or not exists(select 1 from storage.objects where bucket_id='evidence' and name=a.storage_path and (metadata->>'size')::bigint=a.size_bytes and metadata->>'mimetype'=a.mime_type) then raise exception 'UPLOAD_REQUIRED' using errcode='22023'; end if;
  update public.ticket_attachments set state='finalized' where id=p_id returning * into a;
  -- The service validator is the only caller; actor must be attributed to the verified uploader.
  insert into public.ticket_logs(ticket_id,changed_by,action_type,action_note,visibility,details)
  values(a.ticket_id,who.id,'Lampiran ditambahkan','Gambar bukti ditambahkan.','public',jsonb_build_object('attachment_id',a.id));
  return a;
end; $$;
revoke all on function public.reserve_evidence(uuid,uuid,uuid,text,bigint,text),public.finalize_evidence(uuid,uuid) from public,anon,authenticated;
grant execute on function public.reserve_evidence(uuid,uuid,uuid,text,bigint,text),public.finalize_evidence(uuid,uuid) to service_role;
