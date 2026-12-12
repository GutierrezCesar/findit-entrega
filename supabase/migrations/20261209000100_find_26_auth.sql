begin;

alter table public.profiles
    drop constraint profiles_access_status_check;
alter table public.profiles
    add constraint profiles_access_status_check
    check (access_status in ('ACTIVE', 'SUSPENDED', 'PENDING_EMAIL'));

create table findit_private.registration_policy (
    singleton boolean primary key default true check (singleton),
    email_domain text not null check (email_domain ~ '^[a-z0-9][a-z0-9.-]*[a-z0-9]$')
);
insert into findit_private.registration_policy (singleton, email_domain)
values (true, 'alumnos.findit.test');
revoke all on findit_private.registration_policy from public, anon, authenticated, service_role;

create function public.findit_registration_domain()
returns text language sql stable security definer set search_path = '' as $$
    select p.email_domain
    from findit_private.registration_policy p
    where p.singleton;
$$;
revoke all on function public.findit_registration_domain() from public, anon, authenticated, service_role;
grant execute on function public.findit_registration_domain() to anon, authenticated;

create function public.findit_current_account_status()
returns text language plpgsql stable security definer set search_path = '' as $$
declare v_status text;
begin
    select p.access_status into v_status
    from public.profiles p
    where p.id = auth.uid();
    if v_status is null then
        raise exception using errcode = 'P0002', message = 'Account profile not found';
    end if;
    return v_status;
end;
$$;
revoke all on function public.findit_current_account_status() from public, anon, authenticated, service_role;
grant execute on function public.findit_current_account_status() to authenticated;

create function findit_private.provision_findit_registration()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
    v_domain text;
    v_name text;
    v_code text;
begin
    if coalesce(new.raw_user_meta_data ->> 'findit_registration', 'false') <> 'true' then
        return new;
    end if;

    select p.email_domain into v_domain
    from findit_private.registration_policy p
    where p.singleton;
    v_name := nullif(pg_catalog.btrim(new.raw_user_meta_data ->> 'full_name'), '');
    v_code := pg_catalog.btrim(new.raw_user_meta_data ->> 'student_code');

    if new.email is null or pg_catalog.lower(pg_catalog.split_part(new.email, '@', 2)) is distinct from v_domain then
        raise exception using errcode = '23514', message = 'Institutional email domain is not allowed';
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

    insert into public.profiles (id, full_name, student_code, access_status)
    values (new.id, v_name, v_code, 'PENDING_EMAIL');
    return new;
end;
$$;
alter function findit_private.provision_findit_registration() owner to postgres;
revoke all on function findit_private.provision_findit_registration() from public, anon, authenticated, service_role;
create trigger findit_auth_registration_profile
    after insert on auth.users
    for each row execute function findit_private.provision_findit_registration();

create function findit_private.activate_confirmed_findit_registration()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
    if old.email_confirmed_at is null and new.email_confirmed_at is not null then
        update public.profiles
        set access_status = 'ACTIVE'
        where id = new.id and role = 'STUDENT' and access_status = 'PENDING_EMAIL';
    end if;
    return new;
end;
$$;
alter function findit_private.activate_confirmed_findit_registration() owner to postgres;
revoke all on function findit_private.activate_confirmed_findit_registration() from public, anon, authenticated, service_role;
create trigger findit_auth_email_confirmation_profile
    after update of email_confirmed_at on auth.users
    for each row execute function findit_private.activate_confirmed_findit_registration();

commit;
