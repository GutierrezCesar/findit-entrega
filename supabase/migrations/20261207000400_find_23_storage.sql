begin;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('report-photos', 'report-photos', false, 5242880, array['image/jpeg', 'image/png']);

insert into storage.buckets (id, name, public)
values ('incident-evidence', 'incident-evidence', false);

grant usage on schema storage to findit_access_executor;
grant select (bucket_id, name) on storage.objects to findit_access_executor;
create policy findit_executor_photo_lookup on storage.objects for select to findit_access_executor
    using (bucket_id = 'report-photos');

grant create on schema public, findit_private to findit_access_executor;

create function findit_private.can_read_object(p_bucket text, p_name text)
returns boolean language sql stable security definer set search_path = '' as $$
    select case p_bucket
        when 'report-photos' then findit_private.active_role() = 'STUDENT' and exists (
            select 1 from public.reports r where p_name = r.id::text || '/photo' and (
                r.user_id = findit_private.request_user_id()
                or (r.catalog_visible and r.status = 'PUBLISHED' and r.photo_path = p_name)
            )
        )
        when 'incident-evidence' then exists (
            select 1 from public.incidents i where i.evidence_path = p_name
                and (findit_private.active_role() = 'ADMIN'
                    or (findit_private.active_role() = 'STUDENT' and i.reported_by = findit_private.request_user_id()))
        )
        else false
    end;
$$;

create function findit_private.can_upload_object(p_bucket text, p_name text)
returns boolean language sql stable security definer set search_path = '' as $$
    select findit_private.active_role() = 'STUDENT' and case p_bucket
        when 'report-photos' then exists (
            select 1 from public.reports r where r.user_id = findit_private.request_user_id()
                and r.status = 'PUBLISHED' and r.photo_path is null and p_name = r.id::text || '/photo'
        )
        when 'incident-evidence' then exists (
            select 1 from public.incidents i where i.reported_by = findit_private.request_user_id()
                and i.resolved_at is null and i.evidence_path = p_name
        )
        else false
    end;
$$;

create function public.findit_attach_photo(p_report uuid)
returns text language plpgsql security definer set search_path = '' as $$
declare v_path text := p_report::text || '/photo';
begin
    if findit_private.active_role() is distinct from 'STUDENT' then
        raise insufficient_privilege;
    end if;
    update public.reports r set photo_path = v_path, updated_at = clock_timestamp()
    where r.id = p_report and r.user_id = findit_private.request_user_id() and r.status = 'PUBLISHED'
        and r.photo_path is null and exists (
            select 1 from storage.objects o where o.bucket_id = 'report-photos' and o.name = v_path
        );
    if not found and not exists (
        select 1 from public.reports r
        where r.id = p_report and r.user_id = findit_private.request_user_id() and r.photo_path = v_path
    ) then
        raise insufficient_privilege;
    end if;
    return v_path;
end;
$$;

revoke all on function findit_private.can_read_object(text, text),
    findit_private.can_upload_object(text, text), public.findit_attach_photo(uuid)
    from public, anon, authenticated, service_role;
alter function findit_private.can_read_object(text, text) owner to findit_access_executor;
alter function findit_private.can_upload_object(text, text) owner to findit_access_executor;
alter function public.findit_attach_photo(uuid) owner to findit_access_executor;
revoke create on schema public, findit_private from findit_access_executor;

grant execute on function findit_private.can_read_object(text, text),
    findit_private.can_upload_object(text, text), public.findit_attach_photo(uuid)
    to authenticated;

create policy findit_read_objects on storage.objects for select to authenticated
    using (bucket_id in ('report-photos', 'incident-evidence')
        and findit_private.can_read_object(bucket_id, name));
create policy findit_insert_objects on storage.objects for insert to authenticated
    with check (bucket_id in ('report-photos', 'incident-evidence')
        and findit_private.can_upload_object(bucket_id, name));

-- Limit these buckets even if another permissive policy is added later.
create policy findit_read_boundary on storage.objects as restrictive for select to authenticated
    using (bucket_id not in ('report-photos', 'incident-evidence')
        or findit_private.can_read_object(bucket_id, name));
create policy findit_insert_boundary on storage.objects as restrictive for insert to authenticated
    with check (bucket_id not in ('report-photos', 'incident-evidence')
        or findit_private.can_upload_object(bucket_id, name));
create policy findit_anonymous_boundary on storage.objects as restrictive for all to anon
    using (bucket_id not in ('report-photos', 'incident-evidence'))
    with check (bucket_id not in ('report-photos', 'incident-evidence'));
create policy findit_no_object_overwrite on storage.objects as restrictive for update to authenticated
    using (bucket_id not in ('report-photos', 'incident-evidence'))
    with check (bucket_id not in ('report-photos', 'incident-evidence'));
create policy findit_no_object_delete on storage.objects as restrictive for delete to authenticated
    using (bucket_id not in ('report-photos', 'incident-evidence'));

commit;
