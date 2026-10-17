create function public.consume_login_budget(p_subject text) returns boolean
language plpgsql security definer set search_path='' as $$
declare w timestamptz; n integer;
begin
  if p_subject is null or p_subject !~ '^[a-f0-9]{64}$' then raise exception 'INVALID_INPUT' using errcode='22023'; end if;
  w:=to_timestamp(floor(extract(epoch from now())/900)*900);
  insert into csirt_private.auth_mail_windows(subject,window_start,attempts) values('login:'||p_subject,w,1)
  on conflict(subject,window_start) do update set attempts=csirt_private.auth_mail_windows.attempts+1 returning attempts into n;
  delete from csirt_private.auth_mail_windows where window_start<now()-interval '1 day';
  return n<=10;
end; $$;
revoke all on function public.consume_login_budget(text) from public,anon,authenticated;
grant execute on function public.consume_login_budget(text) to service_role;
