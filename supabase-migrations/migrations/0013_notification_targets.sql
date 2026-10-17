-- Snapshot recipients once so replay after reassignment cannot notify new people.
create table csirt_private.notification_batches(event_id uuid primary key references public.ticket_logs(id) on delete cascade);
create table csirt_private.notification_targets(event_id uuid not null references public.ticket_logs(id) on delete cascade,user_id uuid not null references public.profiles(id) on delete restrict,primary key(event_id,user_id));
revoke all on csirt_private.notification_batches,csirt_private.notification_targets from public,anon,authenticated;
create or replace function csirt_private.notify_event(p_event uuid) returns void language plpgsql security definer set search_path='' as $$
declare e public.ticket_logs; t public.tickets;
begin
 select * into strict e from public.ticket_logs where id=p_event for update;
 if not exists(select 1 from csirt_private.notification_batches where event_id=p_event) then
  select * into strict t from public.tickets where id=e.ticket_id;
  insert into csirt_private.notification_batches values(e.id);
  insert into csirt_private.notification_targets(event_id,user_id)
  select distinct e.id,p.id from public.profiles p where p.is_active and p.id<>e.changed_by and (
   (e.visibility='public' and p.id=t.reporter_id) or
   (p.id=t.assigned_to and p.role in ('tim_it','admin')) or
   (e.action_type='Tiket dibuat' and p.role in ('tim_it','admin')) or
   (e.visibility='public' and t.assigned_to is null and e.changed_by=t.reporter_id and p.role in ('tim_it','admin')) or
   (e.action_type='Penugasan' and p.id::text=e.details->>'old_assignee' and p.role in ('tim_it','admin'))
  );
 end if;
 insert into public.notifications(user_id,ticket_id,event_id,title,message)
 select n.user_id,e.ticket_id,e.id,e.action_type,ticket_number from csirt_private.notification_targets n join public.tickets t on t.id=e.ticket_id where n.event_id=e.id
 on conflict(event_id,user_id) where event_id is not null do nothing;
end; $$;
