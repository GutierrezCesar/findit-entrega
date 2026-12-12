-- Requires the six migrations and the local seed. All fixture changes are rolled back.
begin;
set local plpgsql.check_asserts = on;

-- The reporter is A and the author of the reported message is B.
insert into public.incidents (id, reported_by, incident_type, conversation_id, message_id, description)
values (
    'f3700000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000001', 'MESSAGE',
    'c0000000-0000-4000-8000-000000000011', 'b0000000-0000-4000-8000-000000000001',
    'Descripción ficticia autorizada'
);
insert into public.incidents (id, reported_by, incident_type, description)
values (
    'f3700000-0000-4000-8000-000000000002', 'a0000000-0000-4000-8000-000000000002', 'TECHNICAL',
    'Un reporte técnico no identifica al autor de un mensaje'
);

set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"a0000000-0000-4000-8000-000000000003","role":"authenticated"}', true);

do $$
declare
    a constant uuid := 'a0000000-0000-4000-8000-000000000001';
    b constant uuid := 'a0000000-0000-4000-8000-000000000002';
    c constant uuid := 'a0000000-0000-4000-8000-000000000003';
    incident constant uuid := 'f3700000-0000-4000-8000-000000000001';
    actual jsonb;
begin
    assert (select count(*) from public.findit_admin_search_students()) = 3;
    assert (select array_agg(s.id) from public.findit_admin_search_students(' AUTOR ', 1, 1) s) = array[b];
    assert not exists (select 1 from public.findit_admin_search_students('%'));
    assert not exists (select 1 from public.findit_admin_student_profile(c));
    assert not exists (select 1 from public.findit_admin_student_profile(null));

    select to_jsonb(p) into strict actual from public.findit_admin_student_profile(b) p;
    assert actual = jsonb_build_object('id', b, 'full_name', 'Autor B', 'access_status', 'ACTIVE');

    select to_jsonb(i) into strict actual from public.findit_admin_student_incidents(b) i;
    assert actual ->> 'id' = incident::text and actual ->> 'description' = 'Descripción ficticia autorizada';
    assert not (actual ?| array['conversation_id', 'message_id', 'sender_id', 'reported_by', 'content']);
    assert not exists (select 1 from public.findit_admin_student_incidents(a));
    assert not exists (select 1 from public.messages);
    assert not exists (select 1 from public.profiles p where p.id = b);

    begin
        perform public.findit_admin_search_students('', 101, 0);
        raise exception 'Accepted an invalid limit';
    exception when invalid_parameter_value then null;
    end;

    perform public.findit_suspend_reported_student(incident);
    assert (select p.access_status from public.findit_admin_student_profile(b) p) = 'SUSPENDED';
    assert (select p.access_status from public.findit_admin_student_profile(a) p) = 'ACTIVE';
end;
$$;

reset role;
-- Verify that an existing administrative session loses access when its profile is suspended.
update public.profiles set access_status = 'SUSPENDED'
where id = 'a0000000-0000-4000-8000-000000000003';
set local role authenticated;

do $$
declare
    actor uuid;
    student constant uuid := 'a0000000-0000-4000-8000-000000000002';
    incident constant uuid := 'f3700000-0000-4000-8000-000000000001';
begin
    -- A: active student. B: suspended student. C: suspended administrator.
    foreach actor in array array[
        'a0000000-0000-4000-8000-000000000001'::uuid, student,
        'a0000000-0000-4000-8000-000000000003'::uuid
    ] loop
        perform set_config('request.jwt.claims', jsonb_build_object('sub', actor, 'role', 'authenticated')::text, true);
        begin
            perform public.findit_admin_search_students();
            raise exception 'Unauthorized registry search';
        exception when insufficient_privilege then null;
        end;
        begin
            perform public.findit_admin_student_profile(student);
            raise exception 'Unauthorized profile read';
        exception when insufficient_privilege then null;
        end;
        begin
            perform public.findit_admin_student_incidents(student);
            raise exception 'Unauthorized incident read';
        exception when insufficient_privilege then null;
        end;
        begin
            perform public.findit_suspend_reported_student(incident);
            raise exception 'Unauthorized suspension';
        exception when insufficient_privilege then null;
        end;
    end loop;
end;
$$;

reset role;
do $$
declare
    endpoint text;
begin
    foreach endpoint in array array[
        'public.findit_admin_search_students(text,integer,integer)',
        'public.findit_admin_student_profile(uuid)',
        'public.findit_admin_student_incidents(uuid,integer,integer)'
    ] loop
        assert has_function_privilege('authenticated', endpoint, 'EXECUTE');
        assert not has_function_privilege('anon', endpoint, 'EXECUTE');
        assert not has_function_privilege('service_role', endpoint, 'EXECUTE');
        assert exists (
            select 1 from pg_proc p
            where p.oid = endpoint::regprocedure
              and p.prosecdef
              and p.proowner = 'findit_access_executor'::regrole
              and 'search_path=""' = any(p.proconfig)
        );
    end loop;
    assert not has_column_privilege('authenticated', 'public.profiles', 'role', 'UPDATE');
    assert not has_column_privilege('authenticated', 'public.profiles', 'access_status', 'UPDATE');
    assert not has_column_privilege('findit_access_executor', 'public.messages', 'content', 'SELECT');
    assert not has_schema_privilege('findit_access_executor', 'public', 'CREATE');
end;
$$;

rollback;
