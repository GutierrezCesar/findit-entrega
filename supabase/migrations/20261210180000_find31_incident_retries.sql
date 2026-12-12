begin;

create index incidents_reporter_message on public.incidents (reported_by, message_id, created_at, id)
where incident_type = 'MESSAGE';

create policy findit_executor_evidence_lookup on storage.objects for select to findit_access_executor
    using (bucket_id = 'incident-evidence');

grant update (evidence_path) on public.incidents to findit_access_executor;

create function public.findit_my_message_report(p_chat uuid, p_message uuid)
returns table(id uuid, description text, evidence_pending boolean)
language plpgsql stable security definer set search_path = '' as $$
begin
    if findit_private.is_chat_participant(p_chat) is distinct from true then
        raise insufficient_privilege;
    end if;
    return query
        select i.id, i.description,
            i.resolved_at is null and i.evidence_path is not null and not exists (
                select 1 from storage.objects o
                where o.bucket_id = 'incident-evidence' and o.name = i.evidence_path
            )
        from public.incidents i
        where i.reported_by = findit_private.request_user_id() and i.incident_type = 'MESSAGE'
            and i.conversation_id = p_chat and i.message_id = p_message
        order by i.created_at, i.id limit 1;
end;
$$;

create or replace function public.findit_report_message(
    p_chat uuid, p_message uuid, p_description text, p_has_evidence boolean default false
)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
    if findit_private.is_chat_participant(p_chat) is distinct from true or not exists (
        select 1 from public.messages m where m.id = p_message and m.conversation_id = p_chat
            and m.sender_id <> findit_private.request_user_id()
    ) then
        raise insufficient_privilege;
    end if;
    -- Las solicitudes simultáneas para la misma denuncia comparten la decisión de inserción.
    perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(
        findit_private.request_user_id()::text || ':' || p_message::text, 0));
    select r.id into v_id from public.findit_my_message_report(p_chat, p_message) r;
    if found then
        return v_id;
    end if;
    v_id := pg_catalog.gen_random_uuid();
    insert into public.incidents (
        id, reported_by, incident_type, conversation_id, message_id, description, evidence_path
    ) values (
        v_id, findit_private.request_user_id(), 'MESSAGE', p_chat, p_message, p_description,
        case when p_has_evidence then v_id::text || '/capture' end
    );
    return v_id;
end;
$$;


-- La escritura de Storage y la renuncia se serializan aunque lleguen desde dos pestañas.
create function findit_private.lock_incident_evidence_upload()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
    perform 1 from public.incidents i
    where i.evidence_path = new.name and i.resolved_at is null for share;
    if not found then
        raise insufficient_privilege;
    end if;
    return new;
end;
$$;

create trigger findit_lock_incident_evidence_upload before insert on storage.objects
for each row when (new.bucket_id = 'incident-evidence')
execute function findit_private.lock_incident_evidence_upload();

create function public.findit_omit_incident_evidence(p_incident uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare v_path text;
begin
    if findit_private.active_role() is distinct from 'STUDENT' then
        raise insufficient_privilege;
    end if;
    select i.evidence_path into v_path from public.incidents i
    where i.id = p_incident and i.reported_by = findit_private.request_user_id()
        and i.incident_type = 'MESSAGE' for update;
    if not found then
        raise insufficient_privilege;
    end if;
    if v_path is not null and not exists (
        select 1 from storage.objects o where o.bucket_id = 'incident-evidence' and o.name = v_path
    ) then
        update public.incidents set evidence_path = null where id = p_incident and resolved_at is null;
    end if;
end;
$$;

create or replace function public.findit_resolve_incident(p_incident uuid, p_resolution text)
returns void language plpgsql security definer set search_path = '' as $$
declare v_path text;
begin
    if findit_private.active_role() is distinct from 'ADMIN' then
        raise insufficient_privilege;
    end if;
    select i.evidence_path into v_path from public.incidents i
    where i.id = p_incident and i.resolved_at is null for update;
    if not found then
        raise exception 'Incident unavailable for resolution' using errcode = '55000';
    end if;
    if v_path is not null and not exists (
        select 1 from storage.objects o where o.bucket_id = 'incident-evidence' and o.name = v_path
    ) then
        raise exception 'Captura pendiente de carga' using errcode = '55P03';
    end if;
    update public.incidents set resolved_by = findit_private.request_user_id(),
        resolved_at = clock_timestamp(), resolution = p_resolution where id = p_incident;
end;
$$;

revoke all on function public.findit_my_message_report(uuid, uuid),
    public.findit_omit_incident_evidence(uuid), findit_private.lock_incident_evidence_upload()
    from public, anon, authenticated, service_role;
grant create on schema public, findit_private to findit_access_executor;
alter function public.findit_my_message_report(uuid, uuid) owner to findit_access_executor;
alter function public.findit_omit_incident_evidence(uuid) owner to findit_access_executor;
alter function findit_private.lock_incident_evidence_upload() owner to findit_access_executor;
revoke create on schema public, findit_private from findit_access_executor;
grant execute on function public.findit_my_message_report(uuid, uuid),
    public.findit_omit_incident_evidence(uuid) to authenticated;

commit;
