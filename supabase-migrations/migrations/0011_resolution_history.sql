-- Keep references and outcome types for every cycle, including after reopen.
do $$ declare definition text; marker text:='''previous_resolution'',old_t.resolution_summary';
begin
  definition:=pg_get_functiondef('public.handle_incident(uuid,integer,text,jsonb)'::regprocedure);
  if strpos(definition,marker)=0 then raise exception 'Unexpected handle_incident definition'; end if;
  execute replace(definition,marker,'''duplicate_of'',t.duplicate_of,''previous_resolution_type'',old_t.resolution_type,''previous_duplicate_of'',old_t.duplicate_of,''previous_resolution'',old_t.resolution_summary');
end; $$;
