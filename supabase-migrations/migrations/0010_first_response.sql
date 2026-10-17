-- A public action, not opening a page, starts the first-response clock.
create function csirt_private.record_first_public_response() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.visibility='public' and new.action_type<>'Tiket dibuat' then
  update public.tickets t set first_response_at=coalesce(t.first_response_at,new.created_at)
  where t.id=new.ticket_id and t.reporter_id<>new.changed_by
    and exists(select 1 from public.profiles p where p.id=new.changed_by and p.role in ('tim_it','admin'));
 end if;
 return new;
end; $$;
revoke all on function csirt_private.record_first_public_response() from public,anon,authenticated;
create trigger first_public_response after insert on public.ticket_logs for each row execute function csirt_private.record_first_public_response();
update public.tickets t set first_response_at=x.first_at from (
 select e.ticket_id,min(e.created_at) first_at from public.ticket_logs e join public.profiles p on p.id=e.changed_by join public.tickets q on q.id=e.ticket_id
 where e.visibility='public' and e.action_type<>'Tiket dibuat' and p.role in ('tim_it','admin') and q.reporter_id<>p.id group by e.ticket_id
) x where t.id=x.ticket_id and (t.first_response_at is null or t.first_response_at>x.first_at);
