-- Server-owned policy; normal roles cannot change limits or timestamps.
create table csirt_private.abuse_policy(operation text primary key, max_attempts integer not null check(max_attempts between 1 and 10000),window_seconds integer not null check(window_seconds between 1 and 86400));
insert into csirt_private.abuse_policy values('login',5,900),('ticket',10,3600),('message',30,600);
revoke all on csirt_private.abuse_policy from public,anon,authenticated;
create index tickets_reporter_rate on public.tickets(reporter_id,created_at);
create index messages_author_rate on public.ticket_messages(author_id,created_at);
create function csirt_private.business_budget() returns trigger language plpgsql security definer set search_path='' as $$
declare subject uuid; v_operation text; policy csirt_private.abuse_policy; n bigint;
begin
 if tg_table_name='tickets' then subject:=new.reporter_id;v_operation:='ticket';else subject:=new.author_id;v_operation:='message';end if;
 select * into strict policy from csirt_private.abuse_policy p where p.operation=v_operation;
 perform pg_advisory_xact_lock(hashtextextended('business:'||v_operation||':'||subject::text,0));
 if v_operation='ticket' then select count(*) into n from public.tickets where reporter_id=subject and created_at>now()-make_interval(secs=>policy.window_seconds);
 else select count(*) into n from public.ticket_messages where author_id=subject and created_at>now()-make_interval(secs=>policy.window_seconds);end if;
 if n>=policy.max_attempts then raise exception 'BUSINESS_RATE_LIMIT' using errcode='PT429';end if;
 return new;
end; $$;
revoke all on function csirt_private.business_budget() from public,anon,authenticated;
create trigger ticket_business_budget before insert on public.tickets for each row execute function csirt_private.business_budget();
create trigger message_business_budget before insert on public.ticket_messages for each row execute function csirt_private.business_budget();

create table csirt_private.login_attempts(id uuid primary key default gen_random_uuid(),subjects text[] not null,attempted_at timestamptz not null default now(),failed boolean);
create index login_attempts_time on csirt_private.login_attempts(attempted_at);
create index login_attempts_subjects on csirt_private.login_attempts using gin(subjects);
revoke all on csirt_private.login_attempts from public,anon,authenticated;
create function public.reserve_login_attempt(p_email text,p_ip text) returns uuid language plpgsql security definer set search_path='' as $$
declare subject text; attempt uuid; policy csirt_private.abuse_policy;
begin
 if p_email is null or p_ip is null or p_email !~ '^[a-f0-9]{64}$' or p_ip !~ '^[a-f0-9]{64}$' then raise exception 'INVALID_INPUT' using errcode='22023';end if;
 select * into strict policy from csirt_private.abuse_policy where operation='login';
 for subject in select distinct unnest(array[p_email,p_ip]) order by 1 loop
  perform pg_advisory_xact_lock(hashtextextended('login:'||subject,0));
 end loop;
 for subject in select distinct unnest(array[p_email,p_ip]) loop
  if (select count(*) from csirt_private.login_attempts where subjects @> array[subject] and failed is distinct from false and attempted_at>now()-make_interval(secs=>policy.window_seconds))>=policy.max_attempts then return null;end if;
 end loop;
 insert into csirt_private.login_attempts(subjects) values(array[p_email,p_ip]) returning id into attempt;
 delete from csirt_private.login_attempts where attempted_at<now()-interval '1 day';
 return attempt;
end; $$;
create function public.finish_login_attempt(p_id uuid,p_failed boolean) returns void language plpgsql security definer set search_path='' as $$
begin
 if p_id is null or p_failed is null then raise exception 'INVALID_INPUT' using errcode='22023';end if;
 update csirt_private.login_attempts set failed=p_failed where id=p_id and failed is null;
end; $$;
revoke all on function public.reserve_login_attempt(text,text),public.finish_login_attempt(uuid,boolean) from public,anon,authenticated;
grant execute on function public.reserve_login_attempt(text,text),public.finish_login_attempt(uuid,boolean) to service_role;
-- Superseded entry point cannot bypass the failed-attempt policy.
drop function public.consume_login_budget(text);
