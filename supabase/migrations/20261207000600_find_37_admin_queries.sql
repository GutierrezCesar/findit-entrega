begin;

-- Reuse FIND-23's restricted executor and its existing read policies.
grant select (full_name) on public.profiles to findit_access_executor;
grant create on schema public to findit_access_executor;

create function public.findit_admin_search_students(
    p_query text default '', p_limit integer default 25, p_offset integer default 0
)
returns table (id uuid, full_name text, access_status text)
language plpgsql stable security definer set search_path = '' as $$
declare
    v_query text := pg_catalog.lower(pg_catalog.btrim(coalesce(p_query, '')));
begin
    if findit_private.active_role() is distinct from 'ADMIN' then
        raise insufficient_privilege;
    end if;
    if p_limit is null or p_limit not between 1 and 100 or p_offset is null or p_offset < 0 then
        raise exception 'Invalid pagination' using errcode = '22023';
    end if;

    return query
        select p.id, p.full_name, p.access_status
        from public.profiles p
        where p.role = 'STUDENT'
          and (v_query = '' or pg_catalog.strpos(pg_catalog.lower(p.full_name), v_query) > 0)
        order by p.full_name, p.id
        limit p_limit offset p_offset;
end;
$$;

create function public.findit_admin_student_profile(p_student uuid)
returns table (id uuid, full_name text, access_status text)
language plpgsql stable security definer set search_path = '' as $$
begin
    if findit_private.active_role() is distinct from 'ADMIN' then
        raise insufficient_privilege;
    end if;

    return query
        select p.id, p.full_name, p.access_status
        from public.profiles p
        where p.id = p_student and p.role = 'STUDENT';
end;
$$;

create function public.findit_admin_student_incidents(
    p_student uuid, p_limit integer default 25, p_offset integer default 0
)
returns table (
    id uuid, description text, evidence_path text, created_at timestamptz,
    resolved_at timestamptz, resolution text
)
language plpgsql stable security definer set search_path = '' as $$
begin
    if findit_private.active_role() is distinct from 'ADMIN' then
        raise insufficient_privilege;
    end if;
    if p_limit is null or p_limit not between 1 and 100 or p_offset is null or p_offset < 0 then
        raise exception 'Invalid pagination' using errcode = '22023';
    end if;

    -- Same association as findit_suspend_reported_student: the reported sender.
    return query
        select i.id, i.description, i.evidence_path, i.created_at, i.resolved_at, i.resolution
        from public.incidents i
        join public.messages m on (m.id, m.conversation_id) = (i.message_id, i.conversation_id)
        join public.profiles p on p.id = m.sender_id
        where p.id = p_student and p.role = 'STUDENT' and i.incident_type = 'MESSAGE'
        order by i.created_at desc, i.id
        limit p_limit offset p_offset;
end;
$$;

revoke all on function public.findit_admin_search_students(text, integer, integer),
    public.findit_admin_student_profile(uuid), public.findit_admin_student_incidents(uuid, integer, integer)
    from public, anon, authenticated, service_role;

alter function public.findit_admin_search_students(text, integer, integer) owner to findit_access_executor;
alter function public.findit_admin_student_profile(uuid) owner to findit_access_executor;
alter function public.findit_admin_student_incidents(uuid, integer, integer) owner to findit_access_executor;
revoke create on schema public from findit_access_executor;

grant execute on function public.findit_admin_search_students(text, integer, integer),
    public.findit_admin_student_profile(uuid), public.findit_admin_student_incidents(uuid, integer, integer)
    to authenticated;

commit;
