begin;

do $$
declare
    v_id uuid := gen_random_uuid();
    v_duplicate uuid := gen_random_uuid();
    v_bad_code uuid := gen_random_uuid();
    v_unauthorized uuid := gen_random_uuid();
    v_unauthorized_code uuid := gen_random_uuid();
    v_normalized uuid := gen_random_uuid();
    v_false_marker uuid := gen_random_uuid();
    v_no_marker uuid := gen_random_uuid();
    v_status text;
    v_profile jsonb;
begin
    if (select count(*) from auth.users where email in (
        'autor-a@example.invalid', 'autor-b@example.invalid',
        'comite-c@example.invalid', 'pruebas-d@example.invalid'
    )) <> 4 then
        raise exception 'Seed Auth fixture set is incomplete';
    end if;
    if (select count(*) from public.profiles p join auth.users u on u.id = p.id
        where u.email in (
            'autor-a@example.invalid', 'autor-b@example.invalid',
            'comite-c@example.invalid', 'pruebas-d@example.invalid'
        )) <> 4 then
        raise exception 'Seed must use the trigger-created profiles without duplicates';
    end if;
    if exists (
        select 1 from auth.users u join public.profiles p on p.id = u.id
        where (u.email in ('autor-a@example.invalid', 'autor-b@example.invalid', 'pruebas-d@example.invalid')
                and (p.role <> 'STUDENT' or p.access_status <> 'ACTIVE'
                    or p.student_code is null or p.student_code !~ '^[0-9]{9}$'
                    or u.email_confirmed_at is null))
            or (u.email = 'comite-c@example.invalid'
                and (p.role <> 'ADMIN' or p.access_status <> 'ACTIVE'
                    or p.student_code is not null or u.email_confirmed_at is null))
    ) then
        raise exception 'Seed fixture roles, codes, or confirmed account statuses are inconsistent';
    end if;

    insert into findit_private.registration_email_allowlist (email)
    values ('authorized@example.invalid'), ('normalized@sample.invalid'),
        ('bad-code@else.invalid'), ('duplicate@example.invalid'), ('false-marker@example.invalid'),
        ('no-marker@example.invalid');

    if exists (
        select 1
        from unnest(array['anon', 'authenticated', 'service_role']) as role_name
        where has_table_privilege(role_name, 'findit_private.registration_email_allowlist', 'SELECT')
            or has_table_privilege(role_name, 'findit_private.registration_email_allowlist', 'INSERT')
            or has_table_privilege(role_name, 'findit_private.registration_email_allowlist', 'UPDATE')
            or has_table_privilege(role_name, 'findit_private.registration_email_allowlist', 'DELETE')
    ) then
        raise exception 'Common roles can read or modify the registration email allowlist';
    end if;
    if not (select c.relrowsecurity from pg_catalog.pg_class c
        where c.oid = 'findit_private.registration_email_allowlist'::regclass) then
        raise exception 'Registration email allowlist does not have RLS enabled';
    end if;
    if not has_function_privilege('authenticated', 'public.findit_current_profile()', 'EXECUTE')
        or has_function_privilege('anon', 'public.findit_current_profile()', 'EXECUTE')
        or has_function_privilege('service_role', 'public.findit_current_profile()', 'EXECUTE') then
        raise exception 'Profile-role RPC has an unexpected execution grant';
    end if;
    if has_column_privilege('authenticated', 'public.profiles', 'role', 'SELECT')
        or has_column_privilege('authenticated', 'public.profiles', 'role', 'UPDATE') then
        raise exception 'Authenticated clients can read or change profile roles directly';
    end if;

    insert into auth.users (id, email, raw_user_meta_data, created_at)
    values (v_id, 'authorized@example.invalid',
        '{"findit_registration":true,"full_name":"Estudiante Ficticio","student_code":"123456789","role":"ADMIN","access_status":"ACTIVE"}'::jsonb,
        now());
    if not exists (
        select 1 from public.profiles
        where id = v_id and role = 'STUDENT' and access_status = 'PENDING_EMAIL' and student_code = '123456789'
    ) then
        raise exception 'Registration did not create a protected pending student profile';
    end if;

    insert into auth.users (id, email, raw_user_meta_data, created_at)
    values (v_normalized, '  NORMALIZED@SAMPLE.INVALID  ',
        '{"findit_registration":false,"full_name":"Estudiante Normalizada","student_code":"111111111"}'::jsonb,
        now());
    if not exists (select 1 from public.profiles where id = v_normalized and access_status = 'PENDING_EMAIL') then
        raise exception 'Normalized allowlisted email was not accepted';
    end if;

    insert into auth.users (id, email, raw_user_meta_data, created_at)
    values (v_no_marker, 'no-marker@example.invalid',
        '{"full_name":"Sin Marca","student_code":"987654323"}'::jsonb, now());
    if not exists (select 1 from public.profiles where id = v_no_marker and role = 'STUDENT' and access_status = 'PENDING_EMAIL') then
        raise exception 'Missing marker bypassed provisioning for an authorized public signup';
    end if;

    begin
        insert into auth.users (id, email, raw_user_meta_data, created_at)
        values (v_duplicate, 'duplicate@example.invalid',
            '{"findit_registration":true,"full_name":"Estudiante Duplicado","student_code":"123456789"}'::jsonb,
            now());
        raise exception 'Duplicate student code was accepted';
    exception when unique_violation then
        null;
    end;
    if exists (select 1 from auth.users where id = v_duplicate)
        or exists (select 1 from public.profiles where id = v_duplicate) then
        raise exception 'Duplicate code rejection left a partial user or profile';
    end if;

    begin
        insert into auth.users (id, email, raw_user_meta_data, created_at)
        values (v_unauthorized, 'second@example.invalid',
            '{"findit_registration":false,"full_name":"Estudiante No Autorizada","student_code":"222222222"}'::jsonb,
            now());
        raise exception 'Unallowlisted email at a shared provider was accepted';
    exception when check_violation then
        if exists (select 1 from auth.users where id = v_unauthorized)
            or exists (select 1 from public.profiles where id = v_unauthorized) then
            raise exception 'Rejected email left a partial Auth user or profile';
        end if;
    end;

    begin
        insert into auth.users (id, email, raw_user_meta_data, created_at)
        values (v_unauthorized_code, 'unlisted@else.invalid',
            '{"full_name":"No Autorizada","student_code":"bad"}'::jsonb,
            now());
        raise exception 'Unallowlisted email was accepted despite an invalid student code';
    exception when check_violation then
        null;
    end;
    if exists (select 1 from auth.users where id = v_unauthorized_code)
        or exists (select 1 from public.profiles where id = v_unauthorized_code) then
        raise exception 'Unauthorized code attempt left a partial user or profile';
    end if;

    begin
        insert into auth.users (id, email, raw_user_meta_data, created_at)
        values (v_bad_code, 'bad-code@else.invalid',
            '{"findit_registration":true,"full_name":"Código Inválido","student_code":"1234"}'::jsonb,
            now());
        raise exception 'Malformed student code was accepted';
    exception when check_violation then
        null;
    end;
    if exists (select 1 from auth.users where id = v_bad_code)
        or exists (select 1 from public.profiles where id = v_bad_code) then
        raise exception 'Invalid code rejection left a partial user or profile';
    end if;

    insert into auth.users (id, email, raw_user_meta_data, created_at)
    values (v_false_marker, 'false-marker@example.invalid',
        '{"findit_registration":false,"full_name":"Estudiante Marcador Falso","student_code":"987654322"}'::jsonb,
        now());
    if not exists (select 1 from public.profiles where id = v_false_marker and role = 'STUDENT' and access_status = 'PENDING_EMAIL') then
        raise exception 'False marker prevented a valid authorized signup';
    end if;

    update auth.users set email_confirmed_at = now() where id = v_id;
    if (select access_status from public.profiles where id = v_id) <> 'ACTIVE' then
        raise exception 'Email confirmation did not activate the pending student';
    end if;

    perform pg_catalog.set_config('request.jwt.claim.sub', v_id::text, true);
    v_status := public.findit_current_account_status();
    if v_status <> 'ACTIVE' then
        raise exception 'Own account-status RPC returned an unexpected value';
    end if;
    v_profile := public.findit_current_profile();
    if v_profile ->> 'role' <> 'STUDENT' or v_profile ->> 'access_status' <> 'ACTIVE' then
        raise exception 'Trusted profile RPC returned an unexpected role or status';
    end if;
end;
$$;

rollback;
