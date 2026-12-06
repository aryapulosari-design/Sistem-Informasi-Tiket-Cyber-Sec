-- Role comes from the authenticated session; personal-view parameters cannot grant operational metadata.
create or replace function public.incident_assignees() returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare who public.profiles;
begin
 who:=csirt_private.actor();
 return (select coalesce(jsonb_agg(case when who.role='pelapor' then jsonb_build_object('id',p.id,'full_name',p.full_name) else jsonb_build_object('id',p.id,'full_name',p.full_name,'is_active',p.is_active,'eligible',p.is_active and p.role='tim_it') end order by p.full_name,p.id),'[]'::jsonb)
 from public.profiles p where
 (who.role in ('tim_it','admin') and p.role='tim_it') or exists(
 select 1 from public.tickets t where t.assigned_to=p.id and (who.role in ('tim_it','admin') or t.reporter_id=who.id)));
end; $$;
revoke all on function public.incident_assignees() from public,anon;
grant execute on function public.incident_assignees() to authenticated;

create or replace function public.search_incidents(p_filter jsonb) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare result jsonb; pg integer; ps integer; sr text; st text; ur text; cat text; ass text;
 dt1 timestamptz; dt2 timestamptz; ordering text; own boolean; people jsonb;
begin
 if public.current_user_role() is null then raise exception 'ACCESS_DENIED' using errcode='42501'; end if;
 if p_filter is null or jsonb_typeof(p_filter)<>'object' or exists(select 1 from jsonb_object_keys(p_filter) x where x not in ('page','page_size','search','status','urgency','category','assignee','from','to','sort','own')) then raise exception 'INVALID_FIELD' using errcode='22023'; end if;
 if coalesce(p_filter->>'page','1') !~ '^[0-9]{1,6}$' or coalesce(p_filter->>'page_size','20') !~ '^[0-9]{1,3}$' or (p_filter?'own' and jsonb_typeof(p_filter->'own')<>'boolean') then raise exception 'INVALID_FILTER' using errcode='22023'; end if;
 pg:=coalesce((p_filter->>'page')::int,1);ps:=coalesce((p_filter->>'page_size')::int,20);
 own:=coalesce((p_filter->>'own')::boolean,false);sr:=btrim(coalesce(p_filter->>'search',''));
 st:=coalesce(p_filter->>'status',case when own or public.current_user_role()='pelapor' then '' else 'active' end);
 ur:=coalesce(p_filter->>'urgency','');cat:=coalesce(p_filter->>'category','');ass:=coalesce(p_filter->>'assignee','');
 begin dt1:=nullif(p_filter->>'from','')::timestamptz;dt2:=nullif(p_filter->>'to','')::timestamptz;
 exception when invalid_datetime_format or datetime_field_overflow then raise exception 'INVALID_FILTER' using errcode='22023'; end;
 ordering:=coalesce(p_filter->>'sort','priority');
 if pg not between 1 and 100000 or ps not between 1 and 100 or length(sr)>100
 or st not in ('','active','Diterima','Diproses','Selesai')
 or ur not in ('','Belum Ditentukan','Rendah','Sedang','Tinggi','Kritis')
 or cat not in ('','Phishing / Penipuan','Akun Diretas / Akses Ilegal','Malware / Virus','Website Error / Defaced','Kebocoran Data','Lainnya')
 or (ass not in ('','unassigned','me','inactive') and ass !~ '^[a-fA-F0-9]{8}-[a-fA-F0-9]{4}-[a-fA-F0-9]{4}-[a-fA-F0-9]{4}-[a-fA-F0-9]{12}$')
 or ordering not in ('priority','oldest','newest') or (dt1 is not null and dt2 is not null and dt1>=dt2)
 then raise exception 'INVALID_FILTER' using errcode='22023'; end if;
 if public.current_user_role()='pelapor' and ass in ('inactive','me') then raise exception 'ACCESS_DENIED' using errcode='42501'; end if;
 people:=public.incident_assignees();
 with filtered as materialized (
 select t.*,coalesce((person.data->>'eligible')::boolean,false) as assignee_eligible
 from public.tickets t left join jsonb_array_elements(people) as person(data) on person.data->>'id'=t.assigned_to::text where
 (not own or t.reporter_id=auth.uid()) and (sr='' or strpos(lower(t.title||' '||t.ticket_number),lower(sr))>0)
 and (st='' or (st='active' and t.status<>'Selesai') or t.status=st)
 and (ur='' or t.urgency=ur) and (cat='' or t.category=cat)
 and (ass='' or (ass='unassigned' and t.assigned_to is null) or (ass='me' and t.assigned_to=auth.uid())
 or (ass='inactive' and t.assigned_to is not null and not coalesce((person.data->>'eligible')::boolean,false)) or t.assigned_to::text=ass)
 and (dt1 is null or t.created_at>=dt1) and (dt2 is null or t.created_at<dt2)
 ), ranked as (
 select f.*,row_number() over(order by case when ordering='priority' then f.queue_priority end,
 case when ordering='newest' then f.created_at end desc,f.created_at,f.id) as position from filtered f
 ), paged as (select * from ranked order by position limit ps offset (pg-1)*ps)
 select jsonb_build_object('total',(select count(*) from filtered),'page_size',ps,'assignees',people,
 'tickets',coalesce((select jsonb_agg(to_jsonb(p)-array['evidence_url','reporter_additional_notes','position','assignee_eligible'] order by position) from paged p),'[]'::jsonb),
 'stats',(select jsonb_build_object('total',count(*),'received',count(*) filter(where status='Diterima'),
 'waiting',count(*) filter(where status<>'Selesai' and urgency='Belum Ditentukan'),'processing',count(*) filter(where status='Diproses'),
 'resolved',count(*) filter(where status='Selesai'),'critical',count(*) filter(where status<>'Selesai' and urgency='Kritis'),
 'unassigned',count(*) filter(where status<>'Selesai' and assigned_to is null),
 'mine_active',count(*) filter(where status<>'Selesai' and assigned_to=auth.uid()),
 'needs_reassignment',count(*) filter(where status<>'Selesai' and assigned_to is not null and not assignee_eligible),
 'by_urgency',coalesce((select jsonb_object_agg(urgency,n) from (select urgency,count(*) n from filtered group by urgency) g),'{}'::jsonb),
 'by_category',coalesce((select jsonb_object_agg(category,n) from (select category,count(*) n from filtered group by category) g),'{}'::jsonb)) from filtered)) into result;
 if public.current_user_role()='pelapor' then result:=jsonb_set(result,'{stats}',(result->'stats')-'needs_reassignment'); end if;
 return result;
end; $$;
