create table csirt_private.auth_mail_windows (
  subject text not null, window_start timestamptz not null, attempts integer not null,
  primary key(subject,window_start)
);
create function public.consume_auth_mail_budget(p_subject text) returns boolean language plpgsql security definer set search_path='' as $$
declare w timestamptz; n integer;
begin
  if p_subject is null or p_subject !~ '^[a-f0-9]{64}$' then raise exception 'INVALID_INPUT' using errcode='22023'; end if;
  w:=to_timestamp(floor(extract(epoch from now())/900)*900);
  insert into csirt_private.auth_mail_windows(subject,window_start,attempts) values(p_subject,w,1)
  on conflict(subject,window_start) do update set attempts=csirt_private.auth_mail_windows.attempts+1 returning attempts into n;
  delete from csirt_private.auth_mail_windows where window_start<now()-interval '1 day';
  return n<=5;
end; $$;
revoke all on function public.consume_auth_mail_budget(text) from public,anon,authenticated;
grant execute on function public.consume_auth_mail_budget(text) to service_role;
create function public.record_account_invitation(p_id uuid) returns void language plpgsql security definer set search_path='' as $$
declare who public.profiles;
begin
  who:=csirt_private.actor();
  if who.role<>'admin' then raise exception 'ACCESS_DENIED' using errcode='42501'; end if;
  if not exists(select 1 from public.profiles where id=p_id and is_active) then raise exception 'INVALID_ACCOUNT' using errcode='22023'; end if;
  insert into public.audit_events(actor_id,action,target_id) values(who.id,'Tautan akun dikirim',p_id::text);
end; $$;
revoke all on function public.record_account_invitation(uuid) from public,anon,authenticated;
grant execute on function public.record_account_invitation(uuid) to authenticated;
