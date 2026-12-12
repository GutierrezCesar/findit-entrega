-- Base local descartable con seed y migraciones hasta 20261210180000.
-- Aplicar con psql -X -v ON_ERROR_STOP=1 -f supabase/tests/find32_upgrade.sql.
set plpgsql.check_asserts = on;
create temporary table upgrade_cases (
  id uuid default gen_random_uuid(), chat uuid default gen_random_uuid(),
  kind text, scenario text, before_state jsonb
);
insert into upgrade_cases(kind,scenario)
select kind,scenario from unnest(array['FOUND','LOST']) kind
cross join unnest(array['empty','inverted','wrong_actor','valid_pending','valid_pending_received','valid_complete','invalid_complete']) scenario;
insert into public.reports(id,user_id,report_type,title,public_description,incident_date,created_at,status,recovered_at)
select id,'a0000000-0000-4000-8000-000000000001',kind,'Upgrade ficticio',scenario,current_date,'2026-11-29T10:00:00Z',
 case when scenario like '%complete' then 'RECOVERED' else 'PUBLISHED' end,
 case when scenario like '%complete' then '2026-12-01T12:00:00Z'::timestamptz end
from upgrade_cases;
insert into public.conversations(id,report_id,claimant_id)
select chat,id,'a0000000-0000-4000-8000-000000000002' from upgrade_cases;
insert into public.deliveries(report_id,conversation_id,giver_id,receiver_id,created_at)
select id,chat,
 case when (kind='FOUND') <> (scenario in ('inverted','invalid_complete'))
 then 'a0000000-0000-4000-8000-000000000001'::uuid else 'a0000000-0000-4000-8000-000000000002'::uuid end,
 case when (kind='FOUND') <> (scenario in ('inverted','invalid_complete'))
 then 'a0000000-0000-4000-8000-000000000002'::uuid else 'a0000000-0000-4000-8000-000000000001'::uuid end,
 '2026-11-30T10:00:00Z' from upgrade_cases;
insert into public.delivery_confirmations(report_id,confirmation_type,confirmed_by,confirmed_at)
select u.id,case when scenario='valid_pending_received' then 'RECEIVED' else 'DELIVERED' end,
 case when scenario in ('wrong_actor','valid_pending_received') then d.receiver_id else d.giver_id end,
 '2026-12-01T10:00:00Z'
from upgrade_cases u join public.deliveries d on d.report_id=u.id where scenario <> 'empty';
insert into public.delivery_confirmations(report_id,confirmation_type,confirmed_by,confirmed_at)
select u.id,'RECEIVED',d.receiver_id,'2026-12-01T12:00:00Z'
from upgrade_cases u join public.deliveries d on d.report_id=u.id where scenario like '%complete';
create function pg_temp.upgrade_snapshot(p_report uuid) returns jsonb language sql as $$
 select jsonb_build_array(to_jsonb(r),to_jsonb(d),
 (select jsonb_agg(to_jsonb(f) order by confirmation_type) from public.delivery_confirmations f where report_id=r.id))
 from public.reports r left join public.deliveries d on d.report_id=r.id where r.id=p_report;
$$;
update upgrade_cases set before_state=pg_temp.upgrade_snapshot(id);

\ir ../migrations/20261210230000_find32_delivery_status.sql

do $$
declare u record; actor uuid; stamp timestamptz; first_stamp timestamptz; action text;
begin
 assert not has_function_privilege('authenticated','public.findit_confirm_delivery(uuid,uuid,text)','EXECUTE');
 assert not has_function_privilege('anon','public.findit_confirm_delivery(uuid,uuid,text)','EXECUTE');
 assert not has_function_privilege('service_role','public.findit_confirm_delivery(uuid,uuid,text)','EXECUTE');
 assert has_function_privilege('findit_access_executor','public.findit_confirm_delivery(uuid,uuid,text)','EXECUTE');
 assert not has_table_privilege('authenticated','findit_private.find32_legacy_delivery_archive','SELECT');
 assert not has_table_privilege('service_role','findit_private.find32_legacy_delivery_archive','SELECT');
 for u in select * from upgrade_cases loop
   if u.scenario in ('empty','inverted','wrong_actor') then
     assert not exists(select 1 from public.deliveries where report_id=u.id);
     assert exists(select 1 from findit_private.find32_legacy_delivery_archive a where a.report_id=u.id
       and a.delivery=u.before_state->1
       and a.confirmations=coalesce(nullif(u.before_state->2,'null'::jsonb),'[]'::jsonb));
     assert (select to_jsonb(r)=u.before_state->0 from public.reports r where r.id=u.id);
     -- La liberación permite elegir otra conversación con una primera acción válida.
     insert into public.conversations(report_id,claimant_id)
       values(u.id,'a0000000-0000-4000-8000-000000000004') returning id into u.chat;
     actor := case when u.kind='FOUND' then 'a0000000-0000-4000-8000-000000000001'::uuid
       else 'a0000000-0000-4000-8000-000000000004'::uuid end;
     perform set_config('request.jwt.claim.sub',actor::text,false);
     set local role authenticated;
     perform public.findit_confirm_delivery_auto(u.id,u.chat,'DELIVERED');
     reset role;
   else
     assert pg_temp.upgrade_snapshot(u.id)=u.before_state, 'Se alteró historial válido o recuperado';
     assert not exists(select 1 from findit_private.find32_legacy_delivery_archive where report_id=u.id);
     if u.scenario='invalid_complete' then continue; end if;
     action := case when u.scenario='valid_pending_received' then 'DELIVERED' else 'RECEIVED' end;
     actor := case when (u.kind='FOUND') <> (action='DELIVERED') then 'a0000000-0000-4000-8000-000000000002'::uuid
       else 'a0000000-0000-4000-8000-000000000001'::uuid end;
     perform set_config('request.jwt.claim.sub',actor::text,false);
     set local role authenticated;
     select recovered_at into stamp from public.findit_confirm_delivery_auto(u.id,u.chat,action);
     select recovered_at into first_stamp from public.findit_confirm_delivery_auto(u.id,u.chat,action);
     reset role;
     assert stamp=first_stamp and stamp is not null;
     if u.scenario='valid_complete' then
       assert pg_temp.upgrade_snapshot(u.id)=u.before_state, 'Reintento cambió fechas históricas';
     else
       assert (select confirmed_at='2026-12-01T10:00:00Z'::timestamptz
         from public.delivery_confirmations where report_id=u.id and confirmation_type<>action);
       assert (select recovered_at=(select max(confirmed_at) from public.delivery_confirmations where report_id=u.id)
         from public.reports where id=u.id);
     end if;
   end if;
 end loop;
end;
$$;
