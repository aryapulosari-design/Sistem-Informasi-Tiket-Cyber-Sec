-- Avoid collision between the PL/pgSQL ticket variable and a SQL table alias.
do $$ declare definition text; marker text:='select n.user_id,e.ticket_id,e.id,e.action_type,ticket_number from csirt_private.notification_targets n join public.tickets t on t.id=e.ticket_id where n.event_id=e.id';
begin
 definition:=pg_get_functiondef('csirt_private.notify_event(uuid)'::regprocedure);
 if strpos(definition,marker)=0 then raise exception 'Unexpected notify_event definition'; end if;
 execute replace(definition,marker,'select n.user_id,e.ticket_id,e.id,e.action_type,q.ticket_number from csirt_private.notification_targets n join public.tickets q on q.id=e.ticket_id where n.event_id=e.id');
end; $$;
