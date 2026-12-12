begin;

create table findit_private.registration_email_allowlist (
    email text primary key
        check (
            email = pg_catalog.lower(pg_catalog.btrim(email))
            and email ~ '^[^[:space:]@]+@[^[:space:]@]+$'
        )
);

alter table findit_private.registration_email_allowlist enable row level security;
revoke all on table findit_private.registration_email_allowlist from public, anon, authenticated, service_role;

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

commit;
