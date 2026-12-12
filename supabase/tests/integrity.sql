-- Run as local database owner after loading seed.sql. All changes roll back.
begin;

do $$
declare
    a constant uuid := 'a0000000-0000-4000-8000-000000000001';
    b constant uuid := 'a0000000-0000-4000-8000-000000000002';
    d constant uuid := 'a0000000-0000-4000-8000-000000000004';
    e1 constant uuid := 'e0000000-0000-4000-8000-000000000001';
    ce1 constant uuid := 'c0000000-0000-4000-8000-000000000011';
    ce3 constant uuid := 'c0000000-0000-4000-8000-000000000013';
    cd constant uuid := 'c0000000-0000-4000-8000-000000000014';
    first_type text;
    first_actor uuid;
    second_type text;
    second_actor uuid;
    outcome record;
    recovery_time timestamptz;
begin
    assert (select count(*) from pg_class c join pg_namespace n on n.oid = c.relnamespace
        where n.nspname = 'public' and c.relrowsecurity and c.relname in
        ('profiles', 'reports', 'conversations', 'messages', 'deliveries',
         'delivery_confirmations', 'incidents')) = 7, 'RLS must be enabled on all tables';

    assert not exists (
        select 1
        from unnest(array['anon', 'authenticated']) as roles(role_name)
        cross join unnest(array['profiles', 'reports', 'conversations', 'messages',
            'deliveries', 'delivery_confirmations', 'incidents']) as tables(table_name)
        where has_table_privilege(role_name, 'public.' || table_name,
            'SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER')
    ), 'Clients must not have table privileges';
    assert not has_function_privilege('authenticated',
        'findit_private.confirm_delivery(uuid,uuid,text)', 'EXECUTE');
    assert not has_function_privilege('anon',
        'findit_private.reserve_delivery(uuid,uuid,uuid,uuid)', 'EXECUTE');

    insert into public.reports (user_id, report_type, title, public_description, incident_date)
    values (a, 'LOST', 'Prueba válida', 'Descripción ficticia', date '2027-01-15')
    returning user_id, status into outcome;
    assert outcome.user_id = a and outcome.status = 'PUBLISHED';

    begin
        insert into public.reports (user_id, report_type, public_description, incident_date)
        values (a, 'LOST', 'Descripción ficticia', date '2027-01-15');
        raise exception 'Missing title was accepted';
    exception when not_null_violation then null;
    end;

    begin
        insert into public.deliveries (report_id, conversation_id, giver_id, receiver_id)
        values (e1, ce3, a, b);
        raise exception 'Conversation from another report was accepted';
    exception when foreign_key_violation then null;
    end;

    begin
        insert into public.incidents (reported_by, incident_type, conversation_id,
            message_id, description, status)
        values (b, 'MESSAGE', ce3, 'b0000000-0000-4000-8000-000000000001', 'Caso ficticio', 'FIXTURE');
        raise exception 'Message from another conversation was accepted';
    exception when foreign_key_violation then null;
    end;

    -- E1 has a fixed demo date that can be in the future when testing live clocks.
    update public.reports set created_at = clock_timestamp() - interval '1 day'
    where id = e1;

    foreach first_type in array array['DELIVERED', 'RECEIVED'] loop
        begin
            first_actor := case when first_type = 'DELIVERED' then b else a end;
            second_actor := case when first_actor = b then a else b end;
            second_type := case when first_type = 'DELIVERED' then 'RECEIVED' else 'DELIVERED' end;

            perform set_config('request.jwt.claim.sub', first_actor::text, true);
            perform findit_private.reserve_delivery(e1, ce1, b, a);
            assert (select status = 'PUBLISHED' and recovered_at is null
                from public.reports where id = e1);

            perform set_config('request.jwt.claim.sub', d::text, true);
            begin
                perform findit_private.reserve_delivery(e1, cd, d, a);
                raise exception 'A second conversation reserved the report';
            exception when object_not_in_prerequisite_state then null;
            end;
            begin
                perform findit_private.confirm_delivery(e1, ce1, first_type);
                raise exception 'A third party confirmed the delivery';
            exception when insufficient_privilege then null;
            end;

            perform set_config('request.jwt.claim.sub', first_actor::text, true);
            select * into strict outcome from findit_private.confirm_delivery(e1, ce1, first_type);
            assert outcome.status = 'PUBLISHED' and outcome.recovered_at is null;
            perform findit_private.confirm_delivery(e1, ce1, first_type);
            assert (select count(*) from public.delivery_confirmations where report_id = e1) = 1;

            perform set_config('request.jwt.claim.sub', second_actor::text, true);
            select * into strict outcome from findit_private.confirm_delivery(e1, ce1, second_type);
            recovery_time := outcome.recovered_at;
            assert outcome.status = 'RECOVERED' and recovery_time is not null;
            assert (select confirmed_at = recovery_time from public.delivery_confirmations
                where report_id = e1 and confirmation_type = second_type);
            select * into strict outcome from findit_private.confirm_delivery(e1, ce1, second_type);
            assert outcome.recovered_at = recovery_time;
            assert (select count(*) from public.delivery_confirmations where report_id = e1) = 2;

            raise sqlstate 'F2201' using message = 'Rollback this order before trying the next';
        exception when sqlstate 'F2201' then null;
        end;
    end loop;
end;
$$;

rollback;
