begin;

grant create on schema public to findit_access_executor;

create function public.findit_admin_monthly_statistics(p_month integer, p_year integer)
returns table (periodo text, perdidos bigint, encontrados bigint, recuperados bigint)
language plpgsql stable security definer set search_path = '' as $$
declare
    v_month timestamp;
begin
    if findit_private.active_role() is distinct from 'ADMIN' then
        raise insufficient_privilege;
    end if;
    if p_month is null or p_month not between 1 and 12
        or p_year is null or p_year not between 1 and 9999 then
        raise exception 'Invalid month or year' using errcode = '22023';
    end if;

    v_month := pg_catalog.make_date(p_year, p_month, 1);

    -- FIND-21 demo scope: Lima calendar, including reports outside the catalog.
    return query
        with months(label, starts_at) as (
            values ('actual'::text, v_month),
                   ('anterior'::text, v_month - interval '1 month')
        ), bounds as (
            select m.label, m.starts_at at time zone 'America/Lima' as lower_bound,
                (m.starts_at + interval '1 month') at time zone 'America/Lima' as upper_bound
            from months m
        )
        select b.label, published.lost, published.found, recovered.total
        from bounds b
        cross join lateral (
            select count(*) filter (where r.report_type = 'LOST') as lost,
                count(*) filter (where r.report_type = 'FOUND') as found
            from public.reports r
            where r.created_at >= b.lower_bound and r.created_at < b.upper_bound
        ) published
        cross join lateral (
            select count(*) as total
            from public.reports r
            where r.recovered_at >= b.lower_bound and r.recovered_at < b.upper_bound
        ) recovered;
end;
$$;

revoke all on function public.findit_admin_monthly_statistics(integer, integer)
    from public, anon, authenticated, service_role;
alter function public.findit_admin_monthly_statistics(integer, integer) owner to findit_access_executor;
revoke create on schema public from findit_access_executor;
grant execute on function public.findit_admin_monthly_statistics(integer, integer) to authenticated;

commit;
