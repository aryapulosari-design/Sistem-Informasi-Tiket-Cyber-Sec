alter table public.audit_events add column correlation_id uuid;
alter table public.audit_events add column event_id uuid unique references public.ticket_logs(id);
create index audit_time on public.audit_events(created_at desc,id);
create index audit_actor_time on public.audit_events(actor_id,created_at desc);
create index audit_target_time on public.audit_events(target_id,created_at desc);
-- Preserve historical time; never copy message bodies, reasons or resolution summaries.
insert into public.audit_events(actor_id,action,target_id,details,created_at,event_id)
select changed_by,action_type,ticket_id::text,
 jsonb_build_object('visibility',visibility,'old_status',details->'old_status','new_status',new_status,'old_urgency',details->'old_urgency','new_urgency',new_urgency,'old_assignee',details->'old_assignee','resolution_type',details->'resolution_type','message_id',details->'message_id','attachment_id',details->'attachment_id'),
 created_at,id from public.ticket_logs;
create function csirt_private.correlation_id() returns uuid language plpgsql set search_path='' as $$
declare value text;
begin
 value:=coalesce(nullif(current_setting('request.headers',true),''),'{}')::jsonb->>'x-correlation-id';
 if value ~* '^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$' then return value::uuid;end if;
 return gen_random_uuid();
end; $$;
create function csirt_private.audit_correlation() returns trigger language plpgsql set search_path='' as $$
begin new.correlation_id:=csirt_private.correlation_id();return new;end; $$;
create trigger audit_correlation before insert on public.audit_events for each row execute function csirt_private.audit_correlation();
create function csirt_private.audit_ticket_event() returns trigger language plpgsql security definer set search_path='' as $$
declare t public.tickets;
begin
 select * into strict t from public.tickets where id=new.ticket_id;
 insert into public.audit_events(actor_id,action,target_id,event_id,details)
 values(new.changed_by,new.action_type,new.ticket_id::text,new.id,
 jsonb_build_object('visibility',new.visibility,'before',jsonb_build_object('status',new.details->'old_status','urgency',new.details->'old_urgency','assignee',new.details->'old_assignee'),
 'after',jsonb_build_object('status',t.status,'urgency',t.urgency,'assignee',t.assigned_to,'resolution_type',t.resolution_type),
 'message_id',new.details->'message_id','attachment_id',new.details->'attachment_id'));
 return new;
end; $$;
create trigger ticket_event_audit after insert on public.ticket_logs for each row execute function csirt_private.audit_ticket_event();
revoke all on function csirt_private.correlation_id(),csirt_private.audit_correlation(),csirt_private.audit_ticket_event() from public,anon,authenticated;

create or replace function public.update_campus(p_name text,p_app text,p_timezone text,p_contact text,p_hours text) returns void language plpgsql security definer set search_path='' as $$
declare who public.profiles; previous jsonb; updated jsonb;
begin
 who:=csirt_private.actor();
 if who.role<>'admin' then raise exception 'ACCESS_DENIED' using errcode='42501';end if;
 if length(btrim(coalesce(p_name,''))) not between 3 and 150 or length(btrim(coalesce(p_app,''))) not between 3 and 100 or not exists(select 1 from pg_timezone_names where name=p_timezone) or length(coalesce(p_contact,''))>300 or length(coalesce(p_hours,''))>300 then raise exception 'INVALID_INPUT' using errcode='22023';end if;
 select jsonb_build_object('campus_name',campus_name,'app_name',app_name,'timezone',timezone,'support_contact',support_contact,'service_hours',service_hours) into previous from public.campus_settings where id for update;
 update public.campus_settings set campus_name=btrim(p_name),app_name=btrim(p_app),timezone=p_timezone,support_contact=coalesce(p_contact,''),service_hours=coalesce(p_hours,''),updated_at=now() where id
 returning jsonb_build_object('campus_name',campus_name,'app_name',app_name,'timezone',timezone,'support_contact',support_contact,'service_hours',service_hours) into updated;
 insert into public.audit_events(actor_id,action,target_id,details) values(who.id,'Konfigurasi kampus diperbarui','campus',jsonb_build_object('before',previous,'after',updated));
end; $$;

create function public.search_audit(p_filter jsonb) returns jsonb language plpgsql security invoker set search_path='' as $$
declare pg integer; ps integer; dt1 timestamptz;dt2 timestamptz;result jsonb;
begin
 if public.current_user_role() is distinct from 'admin' then raise exception 'ACCESS_DENIED' using errcode='42501';end if;
 if jsonb_typeof(p_filter) is distinct from 'object' or exists(select 1 from jsonb_object_keys(p_filter) x where x not in ('page','page_size','actor','target','action','from','to','correlation')) then raise exception 'INVALID_FILTER' using errcode='22023';end if;
 begin
 if (p_filter ? 'page' and p_filter->>'page' !~ '^[0-9]+$') or (p_filter ? 'page_size' and p_filter->>'page_size' !~ '^[0-9]+$') then raise exception 'INVALID_FILTER';end if;
 pg:=coalesce((p_filter->>'page')::integer,1);ps:=coalesce((p_filter->>'page_size')::integer,20);
 dt1:=nullif(p_filter->>'from','')::timestamptz;dt2:=nullif(p_filter->>'to','')::timestamptz;
 if pg not between 1 and 100000 or ps not between 1 and 100 or length(coalesce(p_filter->>'action',''))>150 or length(coalesce(p_filter->>'target',''))>100 or (dt1 is not null and dt2 is not null and dt1>=dt2) then raise exception 'INVALID_FILTER';end if;
 if nullif(p_filter->>'actor','') is not null then perform (p_filter->>'actor')::uuid;end if;
 if nullif(p_filter->>'correlation','') is not null then perform (p_filter->>'correlation')::uuid;end if;
 exception when others then raise exception 'INVALID_FILTER' using errcode='22023';end;
 with filtered as materialized (select e.* from public.audit_events e where
 (coalesce(p_filter->>'actor','')='' or e.actor_id::text=p_filter->>'actor') and
 (coalesce(p_filter->>'target','')='' or strpos(lower(e.target_id),lower(p_filter->>'target'))>0) and
 (coalesce(p_filter->>'action','')='' or strpos(lower(e.action),lower(p_filter->>'action'))>0) and
 (coalesce(p_filter->>'correlation','')='' or e.correlation_id::text=p_filter->>'correlation') and
 (dt1 is null or e.created_at>=dt1) and (dt2 is null or e.created_at<dt2)),
 paged as (select * from filtered order by created_at desc,id limit ps offset (pg-1)*ps)
 select jsonb_build_object('total',(select count(*) from filtered),'events',coalesce((select jsonb_agg(to_jsonb(p) order by p.created_at desc,p.id) from paged p),'[]'::jsonb)) into result;
 return result;
end; $$;
revoke all on function public.search_audit(jsonb) from public,anon,authenticated;
grant execute on function public.search_audit(jsonb) to authenticated;
