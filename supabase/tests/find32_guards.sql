-- Ejecutar con seed.sql en una base local desechable. Todo se revierte.
begin;
set local plpgsql.check_asserts = on;

create function pg_temp.delivery_snapshot() returns jsonb language sql as $$
  select jsonb_build_array(
    (select jsonb_agg(to_jsonb(r) order by r.id) from public.reports r),
    (select jsonb_agg(to_jsonb(d) order by d.report_id) from public.deliveries d),
    (select jsonb_agg(to_jsonb(c) order by c.report_id,c.confirmation_type)
     from public.delivery_confirmations c));
$$;

create function pg_temp.reject_delivery(call_sql text, actor uuid,
  expected_code text default '42501', caller_role text default 'authenticated')
returns void language plpgsql as $$
declare before_state jsonb := pg_temp.delivery_snapshot(); rejected boolean := false;
begin
  perform set_config('request.jwt.claim.sub', actor::text, true);
  begin
    execute format('set local role %I', caller_role);
    execute call_sql;
  exception when others then
    if sqlstate <> expected_code then raise; end if;
    rejected := true;
  end;
  reset role;
  assert rejected, 'Se aceptó una operación no autorizada: ' || call_sql;
  assert pg_temp.delivery_snapshot() = before_state,
    'Un rechazo modificó reportes, reservas o confirmaciones';
end;
$$;

do $$
declare
  a uuid := 'a0000000-0000-4000-8000-000000000001';
  b uuid := 'a0000000-0000-4000-8000-000000000002';
  d uuid := 'a0000000-0000-4000-8000-000000000004';
  r uuid; chat uuid; other_chat uuid; giver uuid; receiver uuid;
  kind text; first_action text; second_action text; first_actor uuid; second_actor uuid;
  stamp timestamptz; caller_role text;
begin
  assert not has_function_privilege('authenticated','public.findit_confirm_delivery(uuid,uuid,text)','EXECUTE'), 'RPC antigua ejecutable por clientes';
  foreach kind in array array['FOUND','LOST'] loop
    foreach first_action in array array['DELIVERED','RECEIVED'] loop
      r := gen_random_uuid(); chat := gen_random_uuid(); other_chat := gen_random_uuid();
      insert into public.reports(id,user_id,report_type,title,public_description,incident_date)
      values(r,a,kind,'Objeto ficticio','Prueba de permisos',current_date);
      insert into public.conversations(id,report_id,claimant_id)
      values(chat,r,b),(other_chat,r,d);
      giver := case when kind='FOUND' then a else b end;
      receiver := case when kind='FOUND' then b else a end;
      foreach caller_role in array array['anon','authenticated','service_role'] loop
        perform pg_temp.reject_delivery(format(
          'select public.findit_confirm_delivery(%L,%L,%L)',r,chat,'DELIVERED'),giver,
          '42501',caller_role);
      end loop;
      -- Ni los roles correctos permiten reservar sin una primera confirmación.
      perform pg_temp.reject_delivery(format(
        'select public.findit_reserve_delivery(%L,%L,%L,%L)',r,chat,giver,receiver),a);
      perform pg_temp.reject_delivery(format(
        'select public.findit_reserve_delivery(%L,%L,%L,%L)',r,chat,receiver,giver),a);
      -- La defensa interna también rechaza roles invertidos al usar el ejecutor.
      perform pg_temp.reject_delivery(format(
        'select public.findit_reserve_delivery(%L,%L,%L,%L)',r,chat,receiver,giver),a,
        '42501','findit_access_executor');
      perform pg_temp.reject_delivery(format(
        'select public.findit_confirm_delivery_auto(%L,%L,%L)',r,chat,'DELIVERED'),receiver);
      perform pg_temp.reject_delivery(format(
        'select public.findit_confirm_delivery_auto(%L,%L,%L)',r,chat,'RECEIVED'),giver);
      perform pg_temp.reject_delivery(format(
        'select public.findit_confirm_delivery_auto(%L,%L,%L)',r,chat,'INVALID'),giver,'22023');
      perform pg_temp.reject_delivery(format(
        'select public.findit_confirm_delivery_auto(%L,%L,null)',r,chat),giver,'22023');
      perform pg_temp.reject_delivery(format(
        'select public.findit_confirm_delivery_auto(%L,%L,%L)',r,chat,'DELIVERED'),d);
      perform pg_temp.reject_delivery(format(
        'select public.findit_confirm_delivery_auto(%L,%L,%L)',r,chat,'DELIVERED'),giver,
        '42501','anon');
      perform pg_temp.reject_delivery(format(
        'select public.findit_confirm_delivery_auto(%L,%L,%L)',r,chat,'DELIVERED'),giver,
        '42501','service_role');
      update public.profiles set access_status='SUSPENDED' where id=b;
      perform pg_temp.reject_delivery(format(
        'select public.findit_confirm_delivery_auto(%L,%L,%L)',r,chat,
        case when kind='FOUND' then 'DELIVERED' else 'RECEIVED' end),a);
      update public.profiles set access_status='ACTIVE' where id=b;
      update public.reports set catalog_visible=false where id=r;
      perform pg_temp.reject_delivery(format(
        'select public.findit_confirm_delivery_auto(%L,%L,%L)',r,chat,'DELIVERED'),giver);
      update public.reports set catalog_visible=true where id=r;

      first_actor := case when first_action='DELIVERED' then giver else receiver end;
      second_action := case when first_action='DELIVERED' then 'RECEIVED' else 'DELIVERED' end;
      second_actor := case when second_action='DELIVERED' then giver else receiver end;
      perform set_config('request.jwt.claim.sub',first_actor::text,true);
      set local role authenticated;
      perform public.findit_confirm_delivery_auto(r,chat,first_action);
      perform public.findit_confirm_delivery_auto(r,chat,first_action);
      reset role;
      assert (select count(*) from public.deliveries where report_id=r)=1;
      assert (select count(*) from public.delivery_confirmations where report_id=r)=1;
      assert (select status='PUBLISHED' and recovered_at is null from public.reports where id=r);
      assert exists(select 1 from public.deliveries
        where report_id=r and conversation_id=chat and giver_id=giver and receiver_id=receiver);
      perform pg_temp.reject_delivery(format(
        'select public.findit_confirm_delivery_auto(%L,%L,%L)',r,other_chat,
        case when kind='FOUND' then 'RECEIVED' else 'DELIVERED' end),d);
      perform set_config('request.jwt.claim.sub',second_actor::text,true);
      set local role authenticated;
      select recovered_at into strict stamp from public.findit_confirm_delivery_auto(r,chat,second_action);
      assert stamp is not null;
      assert (select recovered_at from public.findit_confirm_delivery_auto(r,chat,second_action))=stamp;
      reset role;
      assert (select count(*) from public.delivery_confirmations where report_id=r)=2;
      assert (select status='RECOVERED' and recovered_at=stamp from public.reports where id=r);
    end loop;
  end loop;
end;
$$;
rollback;
