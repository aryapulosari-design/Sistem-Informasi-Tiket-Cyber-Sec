-- Every event, including evidence finalization, produces notifications in its transaction.
create function csirt_private.notify_event(p_event uuid) returns void language plpgsql security definer set search_path='' as $$
declare e public.ticket_logs; t public.tickets;
begin
 select * into strict e from public.ticket_logs where id=p_event;
 select * into strict t from public.tickets where id=e.ticket_id;
 insert into public.notifications(user_id,ticket_id,event_id,title,message)
 select distinct p.id,t.id,e.id,e.action_type,t.ticket_number from public.profiles p
 where p.is_active and p.id<>e.changed_by and (
  (e.visibility='public' and p.id=t.reporter_id) or
  (p.id=t.assigned_to and p.role in ('tim_it','admin')) or
  (e.action_type='Tiket dibuat' and p.role in ('tim_it','admin')) or
  (e.visibility='public' and t.assigned_to is null and e.changed_by=t.reporter_id and p.role in ('tim_it','admin')) or
  (e.action_type='Penugasan' and p.id::text=e.details->>'old_assignee' and p.role in ('tim_it','admin'))
 ) on conflict(event_id,user_id) where event_id is not null do nothing;
end; $$;
create function csirt_private.notify_event_trigger() returns trigger language plpgsql security definer set search_path='' as $$
begin perform csirt_private.notify_event(new.id);return new;end; $$;
create trigger event_notifications after insert on public.ticket_logs for each row execute function csirt_private.notify_event_trigger();
create or replace function csirt_private.emit(p_ticket uuid,p_action text,p_note text,p_visibility text default 'public',p_details jsonb default '{}')
returns uuid language plpgsql security definer set search_path='' as $$
declare e uuid; t public.tickets; who public.profiles;
begin
 who:=csirt_private.actor();select * into strict t from public.tickets where id=p_ticket;
 insert into public.ticket_logs(ticket_id,changed_by,action_type,action_note,visibility,details,new_status,new_urgency)
 values(p_ticket,who.id,p_action,p_note,p_visibility,p_details,t.status,t.urgency) returning id into e;
 return e;
end; $$;
revoke all on function csirt_private.notify_event(uuid),csirt_private.notify_event_trigger(),csirt_private.emit(uuid,text,text,text,jsonb) from public,anon,authenticated;
