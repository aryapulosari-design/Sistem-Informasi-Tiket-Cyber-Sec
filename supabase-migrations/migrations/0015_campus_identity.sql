create function public.campus_identity() returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('campus_name',campus_name,'app_name',app_name,'timezone',timezone,'support_contact',support_contact,'service_hours',service_hours) from public.campus_settings where id;
$$;
revoke all on function public.campus_identity() from public;
grant execute on function public.campus_identity() to anon,authenticated;
create function public.incident_people(p_id uuid) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb;
begin
 if not public.can_view_ticket(p_id) then raise exception 'ACCESS_DENIED' using errcode='42501'; end if;
 select coalesce(jsonb_object_agg(p.id::text,p.full_name),'{}'::jsonb) into result from public.profiles p where p.id in (
  select reporter_id from public.tickets where id=p_id union select assigned_to from public.tickets where id=p_id
  union select changed_by from public.ticket_logs where ticket_id=p_id and (visibility='public' or public.current_user_role() in ('tim_it','admin'))
  union select author_id from public.ticket_messages where ticket_id=p_id and (visibility='public' or public.current_user_role() in ('tim_it','admin'))
 );
 return result;
end; $$;
revoke all on function public.incident_people(uuid) from public,anon;
grant execute on function public.incident_people(uuid) to authenticated;
