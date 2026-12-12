begin;

create or replace function findit_private.provision_findit_registration()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_email text;
    v_name text;
    v_code text;
begin
    -- Public signup metadata is never an authorization signal: every Auth insert is checked.
    v_email := pg_catalog.lower(pg_catalog.btrim(new.email));
    v_name := nullif(pg_catalog.btrim(new.raw_user_meta_data ->> 'full_name'), '');
    v_code := pg_catalog.btrim(new.raw_user_meta_data ->> 'student_code');

    if v_email is null or not exists (
        select 1
        from findit_private.registration_email_allowlist a
        where a.email = v_email
    ) then
        raise exception using errcode = '23514', message = 'Registration email is not authorized';
    end if;
    if v_name is null then
        raise exception using errcode = '23514', message = 'Full name is required';
    end if;
    if v_code is null or v_code !~ '^[0-9]{9}$' then
        raise exception using errcode = '23514', message = 'Student code must contain exactly nine digits';
    end if;

    perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext(v_code)::bigint);
    if exists (select 1 from public.profiles p where p.student_code = v_code) then
        raise exception using errcode = '23505', message = 'student_code already registered';
    end if;

    insert into public.profiles (id, full_name, student_code, role, access_status)
    values (new.id, v_name, v_code, 'STUDENT', 'PENDING_EMAIL');
    return new;
end;
$$;
alter function findit_private.provision_findit_registration() owner to postgres;
revoke all on function findit_private.provision_findit_registration() from public, anon, authenticated, service_role;

create or replace function public.findit_current_profile()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
    select pg_catalog.jsonb_build_object('role', p.role, 'access_status', p.access_status)
    from public.profiles p
    where p.id = (select auth.uid());
$$;
alter function public.findit_current_profile() owner to postgres;
revoke all on function public.findit_current_profile() from public, anon, authenticated, service_role;
grant execute on function public.findit_current_profile() to authenticated;

commit;
