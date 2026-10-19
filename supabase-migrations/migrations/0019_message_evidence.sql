-- Trusted validator only. Finalization, public message, event and link share one transaction.
create function public.finalize_message_evidence(p_actor uuid,p_id uuid,p_body text) returns public.ticket_attachments language plpgsql security definer set search_path='' as $$
declare a public.ticket_attachments;t public.tickets;m public.ticket_messages;
begin
 if length(btrim(coalesce(p_body,''))) not between 1 and 3000 then raise exception 'INVALID_INPUT' using errcode='22023';end if;
 a:=public.finalize_evidence(p_actor,p_id);
 if a.message_id is not null then
  select * into strict m from public.ticket_messages where id=a.message_id;
  if m.body<>btrim(p_body) then raise exception 'IDEMPOTENCY_CONFLICT' using errcode='PT409';end if;
  return a;
 end if;
 insert into public.ticket_messages(ticket_id,author_id,body,visibility) values(a.ticket_id,p_actor,btrim(p_body),'public') returning * into m;
 update public.ticket_attachments set message_id=m.id where id=a.id returning * into a;
 select * into strict t from public.tickets where id=a.ticket_id;
 update public.tickets set first_response_at=coalesce(first_response_at,now()) where id=t.id and reporter_id<>p_actor and exists(select 1 from public.profiles where id=p_actor and role in ('tim_it','admin'));
 insert into public.ticket_logs(ticket_id,changed_by,action_type,action_note,visibility,details,new_status,new_urgency)
 values(a.ticket_id,p_actor,'Pesan publik',m.body,'public',jsonb_build_object('message_id',m.id,'attachment_id',a.id),t.status,t.urgency);
 return a;
end; $$;
revoke all on function public.finalize_message_evidence(uuid,uuid,text) from public,anon,authenticated;
grant execute on function public.finalize_message_evidence(uuid,uuid,text) to service_role;
