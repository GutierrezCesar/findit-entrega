begin;

-- The public catalog and detail RPCs may expose the author's display name, never profile data.
grant select (id, full_name, role, access_status) on public.profiles to findit_access_executor;

-- RETURNS TABLE cannot be changed with CREATE OR REPLACE; replace the existing
-- contract while preserving its public columns and adding only schema-backed
-- status and display-name fields required by FIND-12/FIND-28.
drop function public.findit_catalog();
create function public.findit_catalog()
returns table (
    id uuid,
    report_type text,
    title text,
    description text,
    incident_date date,
    status text,
    full_name text,
    photo_path text
)
language sql stable security definer set search_path = '' as $$
    select r.id, r.report_type, r.title, r.public_description, r.incident_date,
        r.status, p.full_name, r.photo_path
    from public.reports r
    join public.profiles p on p.id = r.user_id
    where findit_private.active_role() = 'STUDENT'
        and r.catalog_visible
        and r.status = 'PUBLISHED'
        and p.access_status = 'ACTIVE';
$$;

-- Expose single-report public fields via SECURITY DEFINER RPC so other students
-- never gain direct table SELECT privileges on public.reports (such as user_id).
create function public.findit_report_detail(p_report uuid)
returns table (
    id uuid,
    report_type text,
    title text,
    description text,
    incident_date date,
    status text,
    full_name text,
    photo_path text
)
language sql stable security definer set search_path = '' as $$
    select r.id, r.report_type, r.title, r.public_description, r.incident_date,
        r.status, p.full_name, r.photo_path
    from public.reports r
    join public.profiles p on p.id = r.user_id
    where findit_private.active_role() = 'STUDENT'
        and r.id = p_report
        and (
            r.user_id = findit_private.request_user_id()
            or (
                r.catalog_visible
                and r.status = 'PUBLISHED'
                and p.access_status = 'ACTIVE'
            )
        );
$$;

-- ALTER FUNCTION requires CREATE in the target schema for its new owner.
-- Grant it only for the ownership transfer; the executor remains non-creating.
grant create on schema public to findit_access_executor;
alter function public.findit_catalog() owner to findit_access_executor;
alter function public.findit_report_detail(uuid) owner to findit_access_executor;
revoke create on schema public from findit_access_executor;

revoke all on function public.findit_catalog(), public.findit_report_detail(uuid)
    from public, anon, authenticated, service_role;
grant execute on function public.findit_catalog(), public.findit_report_detail(uuid)
    to authenticated;

commit;
