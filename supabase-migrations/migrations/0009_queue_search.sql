alter table public.tickets add column queue_priority integer generated always as
(case when status='Selesai' then 9 when urgency='Belum Ditentukan' then 0 when urgency='Kritis' then 1 when urgency='Tinggi' then 2 when urgency='Sedang' then 3 else 4 end) stored;
create index tickets_priority_queue on public.tickets(queue_priority,created_at,id);
create function public.search_incidents(p_filter jsonb) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare result jsonb; pg integer; sr text; st text; ur text; cat text; ass text; dt1 timestamptz; dt2 timestamptz; ordering text; own boolean;
begin
 if public.current_user_role() is null then raise exception 'ACCESS_DENIED' using errcode='42501'; end if;
 if exists(select 1 from jsonb_object_keys(p_filter) x where x not in ('page','search','status','urgency','category','assignee','from','to','sort','own')) then raise exception 'INVALID_FIELD' using errcode='22023'; end if;
 pg:=coalesce((p_filter->>'page')::int,1);sr:=coalesce(p_filter->>'search','');st:=nullif(p_filter->>'status','');ur:=nullif(p_filter->>'urgency','');cat:=nullif(p_filter->>'category','');ass:=nullif(p_filter->>'assignee','');
 dt1:=nullif(p_filter->>'from','')::timestamptz;dt2:=nullif(p_filter->>'to','')::timestamptz;
 ordering:=coalesce(p_filter->>'sort','priority');own:=coalesce((p_filter->>'own')::boolean,false);
 if pg not between 1 and 100000 or length(sr)>100 or (st is not null and st not in ('Diterima','Diproses','Selesai')) or (ur is not null and ur not in ('Belum Ditentukan','Rendah','Sedang','Tinggi','Kritis')) or ordering not in ('priority','oldest','newest') or (dt1 is not null and dt2 is not null and dt1>=dt2) then raise exception 'INVALID_FILTER' using errcode='22023'; end if;
 with filtered as materialized (
  select t.* from public.tickets t where
  (not own or t.reporter_id=auth.uid()) and (sr='' or strpos(lower(t.title||' '||t.ticket_number),lower(sr))>0) and
  (st is null or t.status=st) and (ur is null or t.urgency=ur) and (cat is null or t.category=cat) and
  (ass is null or (ass='unassigned' and t.assigned_to is null) or (ass<>'unassigned' and t.assigned_to::text=ass)) and
  (dt1 is null or t.created_at>=dt1) and (dt2 is null or t.created_at<dt2)
 ), paged as (
  select f.* from filtered f order by
   case when ordering='priority' then f.queue_priority end,
   case when ordering='newest' then f.created_at end desc,
   f.created_at,f.id limit 10 offset (pg-1)*10
 )
 select jsonb_build_object('total',(select count(*) from filtered),'tickets',coalesce((select jsonb_agg(to_jsonb(p)-array['evidence_url','reporter_additional_notes']) from paged p),'[]'::jsonb),
 'stats',(select jsonb_build_object('total',count(*),'waiting',count(*) filter(where status<>'Selesai' and urgency='Belum Ditentukan'),'processing',count(*) filter(where status='Diproses'),'resolved',count(*) filter(where status='Selesai'),'critical',count(*) filter(where status<>'Selesai' and urgency='Kritis')) from filtered))
 into result;
 return result;
end; $$;
revoke all on function public.search_incidents(jsonb) from public,anon;
grant execute on function public.search_incidents(jsonb) to authenticated;
