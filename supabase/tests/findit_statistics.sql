-- Requires the local seed and the FIND-38 migration.
begin;
set local plpgsql.check_asserts = on;
set local time zone 'UTC';

do $$
declare
    rpc constant text := 'public.findit_admin_monthly_statistics(integer,integer)';
begin
    assert has_function_privilege('authenticated', rpc, 'EXECUTE');
    assert not has_function_privilege('anon', rpc, 'EXECUTE');
    assert not has_function_privilege('service_role', rpc, 'EXECUTE');
    assert not has_schema_privilege('findit_access_executor', 'public', 'CREATE');
    assert exists (
        select 1 from pg_catalog.pg_proc p
        join pg_catalog.pg_roles r on r.oid = p.proowner
        where p.oid = rpc::regprocedure and p.prosecdef and p.provolatile = 's'
            and r.rolname = 'findit_access_executor' and not r.rolbypassrls and not r.rolsuper
            and 'search_path=""' = any(p.proconfig)
    ), 'Statistics must run under the restricted executor with a fixed search path';
end;
$$;

-- Four instants immediately around the limits of January in America/Lima.
insert into public.reports (
    user_id, report_type, title, public_description, incident_date,
    created_at, updated_at, status, recovered_at, catalog_visible
)
select 'a0000000-0000-4000-8000-000000000001', 'LOST', 'Ficticio', 'Ficticio', date '2039-12-01',
       event_time, event_time, 'RECOVERED', event_time, false
from unnest(array[
    '2040-01-01 04:59:59.999999+00'::timestamptz, '2040-01-01 05:00:00+00',
    '2040-02-01 04:59:59.999999+00', '2040-02-01 05:00:00+00'
]) as events(event_time);

set local role authenticated;
select set_config('request.jwt.claim.sub', 'a0000000-0000-4000-8000-000000000003', true);

do $$
begin
    assert (select to_jsonb(r) from public.findit_admin_monthly_statistics(1, 2027) r where periodo = 'actual')
        = '{"periodo":"actual","perdidos":2,"encontrados":2,"recuperados":1}'::jsonb;
    assert (select (perdidos, encontrados, recuperados) = (1, 1, 1)
        from public.findit_admin_monthly_statistics(1, 2027) where periodo = 'anterior');
    assert (select (perdidos, encontrados, recuperados) = (2, 0, 2)
        from public.findit_admin_monthly_statistics(1, 2040) where periodo = 'actual');
    assert (select (perdidos, encontrados, recuperados) = (1, 0, 1)
        from public.findit_admin_monthly_statistics(1, 2040) where periodo = 'anterior');
    assert (select (perdidos, encontrados, recuperados) = (1, 0, 1)
        from public.findit_admin_monthly_statistics(2, 2040) where periodo = 'actual');
    assert (select count(*) from public.findit_admin_monthly_statistics(4, 2040)
        where (perdidos, encontrados, recuperados) = (0, 0, 0)) = 2;

    begin
        perform public.findit_admin_monthly_statistics(null, 2027);
        raise exception 'Invalid period was accepted';
    exception when invalid_parameter_value then null;
    end;
end;
$$;

reset role;
-- Keep E1 eligible for a real confirmation even before the date in the seed.
update public.reports set created_at = '2000-01-01 12:00:00-05', updated_at = '2000-01-01 12:00:00-05'
where id = 'e0000000-0000-4000-8000-000000000001';
set local role authenticated;

do $$
declare
    a constant text := 'a0000000-0000-4000-8000-000000000001';
    b constant text := 'a0000000-0000-4000-8000-000000000002';
    c constant text := 'a0000000-0000-4000-8000-000000000003';
    e1 constant uuid := 'e0000000-0000-4000-8000-000000000001';
    chat constant uuid := 'c0000000-0000-4000-8000-000000000011';
    local_now timestamp := clock_timestamp() at time zone 'America/Lima';
    mes integer := extract(month from local_now);
    anio integer := extract(year from local_now);
    antes record;
    despues record;
begin
    perform set_config('request.jwt.claim.sub', c, true);
    select * into strict antes from public.findit_admin_monthly_statistics(mes, anio) where periodo = 'actual';
    perform set_config('request.jwt.claim.sub', b, true);
    perform public.findit_confirm_delivery_auto(e1, chat, 'DELIVERED');
    perform set_config('request.jwt.claim.sub', c, true);
    select * into strict despues from public.findit_admin_monthly_statistics(mes, anio) where periodo = 'actual';
    assert to_jsonb(antes) = to_jsonb(despues), 'First confirmation must preserve the totals';
    perform set_config('request.jwt.claim.sub', a, true);
    perform public.findit_confirm_delivery_auto(e1, chat, 'RECEIVED');
    perform set_config('request.jwt.claim.sub', c, true);
    select * into strict despues from public.findit_admin_monthly_statistics(mes, anio) where periodo = 'actual';
    assert (despues.perdidos, despues.encontrados, despues.recuperados)
        = (antes.perdidos, antes.encontrados, antes.recuperados + 1);

    perform set_config('request.jwt.claim.sub', a, true);
    perform public.findit_confirm_delivery_auto(e1, chat, 'RECEIVED');
    perform set_config('request.jwt.claim.sub', c, true);
    assert (select to_jsonb(r) from public.findit_admin_monthly_statistics(mes, anio) r where periodo = 'actual')
        = to_jsonb(despues), 'Retrying the confirmation must not add another recovery';
end;
$$;

reset role;
update public.profiles set access_status = 'SUSPENDED' where id in (
    'a0000000-0000-4000-8000-000000000003', 'a0000000-0000-4000-8000-000000000004'
);
set local role authenticated;

do $$
declare
    actor text;
begin
    foreach actor in array array['', 'a0000000-0000-4000-8000-000000000001',
        'a0000000-0000-4000-8000-000000000003', 'a0000000-0000-4000-8000-000000000004'] loop
        perform set_config('request.jwt.claim.sub', actor, true);
        begin
            perform public.findit_admin_monthly_statistics(1, 2027);
            raise exception 'Unauthorized statistics read';
        exception when insufficient_privilege then null;
        end;
    end loop;
end;
$$;

set local role anon;
do $$
begin
    begin
        perform public.findit_admin_monthly_statistics(1, 2027);
        raise exception 'Anonymous statistics read';
    exception when insufficient_privilege then null;
    end;
end;
$$;

rollback;
