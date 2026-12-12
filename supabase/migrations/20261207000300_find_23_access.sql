begin;

-- Private, non-login owner for the API functions. No client role inherits it.
do $$
begin
    if not exists (select 1 from pg_catalog.pg_roles where rolname = 'findit_access_executor') then
        create role findit_access_executor nologin noinherit;
    end if;
    if exists (
        select 1 from pg_catalog.pg_roles where rolname = 'findit_access_executor'
          and (rolcanlogin or rolinherit or rolsuper or rolbypassrls or rolcreaterole or rolcreatedb or rolreplication)
    ) or exists (
        select 1 from pg_catalog.pg_auth_members m
        join pg_catalog.pg_roles target on target.oid = m.roleid
        join pg_catalog.pg_roles member on member.oid = m.member
        where (target.rolname = 'findit_access_executor' and member.rolname <> 'postgres')
            or member.rolname = 'findit_access_executor'
    ) then
        raise exception 'Unexpected privileges on findit_access_executor';
    end if;
end;
$$;
grant findit_access_executor to postgres;
grant usage, create on schema public, findit_private to findit_access_executor;
create function findit_private.request_user_id()
returns uuid language sql stable security invoker set search_path = '' as $$
    select coalesce(
        nullif(pg_catalog.current_setting('request.jwt.claim.sub', true), ''),
        nullif(pg_catalog.current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub'
    )::uuid;
$$;

revoke all on function findit_private.request_user_id() from public, anon, authenticated, service_role;
grant execute on function findit_private.request_user_id() to findit_access_executor;
grant execute on function findit_private.reserve_delivery(uuid, uuid, uuid, uuid),
    findit_private.confirm_delivery(uuid, uuid, text) to findit_access_executor;

grant select (id, role, access_status) on public.profiles to findit_access_executor;
grant update (access_status) on public.profiles to findit_access_executor;
grant select on public.reports, public.conversations, public.deliveries,
    public.delivery_confirmations, public.incidents to findit_access_executor;
grant select (id, conversation_id, sender_id) on public.messages to findit_access_executor;
grant insert (user_id, report_type, title, public_description, incident_date) on public.reports to findit_access_executor;
grant update (status, recovered_at, updated_at, photo_path) on public.reports to findit_access_executor;
grant insert (report_id, claimant_id) on public.conversations to findit_access_executor;
grant insert (conversation_id, sender_id, content) on public.messages to findit_access_executor;
grant insert on public.deliveries, public.delivery_confirmations to findit_access_executor;
-- Resolution fields define the lifecycle while the status vocabulary is pending.
alter table public.incidents alter column status drop not null;
grant insert (id, reported_by, incident_type, conversation_id, message_id, description, evidence_path)
    on public.incidents to findit_access_executor;
grant update (resolved_by, resolved_at, resolution) on public.incidents to findit_access_executor;

create policy executor_profiles_read on public.profiles for select to findit_access_executor using (true);
create policy executor_profiles_update on public.profiles for update to findit_access_executor using (true) with check (true);
create policy executor_reports_read on public.reports for select to findit_access_executor using (true);
create policy executor_reports_insert on public.reports for insert to findit_access_executor with check (true);
create policy executor_reports_update on public.reports for update to findit_access_executor using (true) with check (true);
create policy executor_conversations_read on public.conversations for select to findit_access_executor using (true);
create policy executor_conversations_insert on public.conversations for insert to findit_access_executor with check (true);
create policy executor_messages_read on public.messages for select to findit_access_executor using (true);
create policy executor_messages_insert on public.messages for insert to findit_access_executor with check (true);
create policy executor_deliveries_read on public.deliveries for select to findit_access_executor using (true);
create policy executor_deliveries_insert on public.deliveries for insert to findit_access_executor with check (true);
create policy executor_confirmations_read on public.delivery_confirmations for select to findit_access_executor using (true);
create policy executor_confirmations_insert on public.delivery_confirmations for insert to findit_access_executor with check (true);
create policy executor_incidents_read on public.incidents for select to findit_access_executor using (true);
create policy executor_incidents_insert on public.incidents for insert to findit_access_executor with check (true);
create policy executor_incidents_update on public.incidents for update to findit_access_executor using (true) with check (true);

create function findit_private.active_role()
returns text language sql stable security definer set search_path = '' as $$
    select p.role from public.profiles p
    where p.id = findit_private.request_user_id() and p.access_status = 'ACTIVE';
$$;

create function findit_private.is_chat_participant(p_chat uuid)
returns boolean language sql stable security definer set search_path = '' as $$
    select findit_private.active_role() = 'STUDENT' and exists (
        select 1 from public.conversations c join public.reports r on r.id = c.report_id
        where c.id = p_chat and findit_private.request_user_id() in (r.user_id, c.claimant_id)
    );
$$;

create policy own_profile_read on public.profiles for select to authenticated
    using (id = (select auth.uid()) and (select findit_private.active_role()) is not null);
grant select (id, full_name, access_status) on public.profiles to authenticated;

create policy own_reports_read on public.reports for select to authenticated
    using (user_id = (select auth.uid()) and (select findit_private.active_role()) = 'STUDENT');
grant select (id, user_id, report_type, title, public_description, incident_date, status, created_at)
    on public.reports to authenticated;

create policy participant_conversations_read on public.conversations for select to authenticated
    using (findit_private.is_chat_participant(id));
grant select (id, report_id, claimant_id, created_at) on public.conversations to authenticated;

create policy participant_messages_read on public.messages for select to authenticated
    using (findit_private.is_chat_participant(conversation_id));
grant select (id, conversation_id, sender_id, content, created_at) on public.messages to authenticated;

create function public.findit_catalog()
returns table (id uuid, report_type text, title text, description text, incident_date date, photo_path text)
language sql stable security definer set search_path = '' as $$
    select r.id, r.report_type, r.title, r.public_description, r.incident_date, r.photo_path
    from public.reports r
    where findit_private.active_role() = 'STUDENT' and r.catalog_visible and r.status = 'PUBLISHED';
$$;

create function public.findit_publish(
    p_type text, p_title text, p_description text, p_date date
)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
    if findit_private.active_role() is distinct from 'STUDENT' then
        raise insufficient_privilege;
    end if;
    insert into public.reports (user_id, report_type, title, public_description, incident_date)
    values (findit_private.request_user_id(), p_type, p_title, p_description, p_date) returning id into v_id;
    return v_id;
end;
$$;

create function public.findit_open_chat(p_report uuid)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
    if findit_private.active_role() is distinct from 'STUDENT' or not exists (
        select 1 from public.reports r where r.id = p_report
            and r.user_id <> findit_private.request_user_id() and r.catalog_visible and r.status = 'PUBLISHED'
    ) then
        raise insufficient_privilege;
    end if;
    insert into public.conversations (report_id, claimant_id) values (p_report, findit_private.request_user_id())
    on conflict (report_id, claimant_id) do nothing returning id into v_id;
    if v_id is null then
        select c.id into v_id from public.conversations c
        where c.report_id = p_report and c.claimant_id = findit_private.request_user_id();
    end if;
    return v_id;
end;
$$;

create function public.findit_send_message(p_chat uuid, p_content text)
returns void language plpgsql security definer set search_path = '' as $$
begin
    if findit_private.is_chat_participant(p_chat) is distinct from true then
        raise insufficient_privilege;
    end if;
    insert into public.messages (conversation_id, sender_id, content)
    values (p_chat, findit_private.request_user_id(), p_content);
end;
$$;

create function public.findit_reserve_delivery(
    p_report uuid, p_chat uuid, p_giver uuid, p_receiver uuid
)
returns void language plpgsql security definer set search_path = '' as $$
begin
    if findit_private.is_chat_participant(p_chat) is distinct from true then
        raise insufficient_privilege;
    end if;
    -- Serialize visibility validation with the existing reservation lock.
    perform 1 from public.reports r where r.id = p_report and r.catalog_visible for update;
    if not found then
        raise insufficient_privilege;
    end if;
    perform p.id from public.profiles p where p.id in (p_giver, p_receiver)
    order by p.id for share;
    if (select count(*) from public.profiles p where p.id in (p_giver, p_receiver)
        and p.role = 'STUDENT' and p.access_status = 'ACTIVE') <> 2 then
        raise insufficient_privilege;
    end if;
    perform findit_private.reserve_delivery(p_report, p_chat, p_giver, p_receiver);
end;
$$;

create function public.findit_confirm_delivery(p_report uuid, p_chat uuid, p_type text)
returns table (status text, recovered_at timestamptz)
language plpgsql security definer set search_path = '' as $$
declare
    v_giver uuid;
    v_receiver uuid;
begin
    if findit_private.is_chat_participant(p_chat) is distinct from true then
        raise insufficient_privilege;
    end if;
    -- Match the lock order used by reservation and FIND-22.
    perform 1 from public.reports r where r.id = p_report for update;
    select d.giver_id, d.receiver_id into v_giver, v_receiver
    from public.deliveries d where d.report_id = p_report and d.conversation_id = p_chat;
    if not found then
        raise insufficient_privilege;
    end if;
    -- SHARE conflicts with a concurrent suspension's UPDATE on either profile.
    perform p.id from public.profiles p where p.id in (v_giver, v_receiver)
    order by p.id for share;
    if (select count(*) from public.profiles p where p.id in (v_giver, v_receiver)
        and p.role = 'STUDENT' and p.access_status = 'ACTIVE') <> 2 then
        raise insufficient_privilege;
    end if;
    return query select result.status, result.recovered_at
    from findit_private.confirm_delivery(p_report, p_chat, p_type) result;
end;
$$;

create function public.findit_report_message(
    p_chat uuid, p_message uuid, p_description text, p_has_evidence boolean default false
)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_id uuid := pg_catalog.gen_random_uuid();
begin
    if findit_private.is_chat_participant(p_chat) is distinct from true or not exists (
        select 1 from public.messages m where m.id = p_message and m.conversation_id = p_chat
    ) then
        raise insufficient_privilege;
    end if;
    insert into public.incidents (
        id, reported_by, incident_type, conversation_id, message_id, description, evidence_path
    ) values (
        v_id, findit_private.request_user_id(), 'MESSAGE', p_chat, p_message, p_description,
        case when p_has_evidence then v_id::text || '/capture' end
    );
    return v_id;
end;
$$;

create function public.findit_committee_incidents()
returns table (id uuid, description text, evidence_path text, created_at timestamptz,
    resolved_at timestamptz, resolution text)
language sql stable security definer set search_path = '' as $$
    select i.id, i.description, i.evidence_path, i.created_at, i.resolved_at, i.resolution
    from public.incidents i where findit_private.active_role() = 'ADMIN';
$$;

create function public.findit_resolve_incident(p_incident uuid, p_resolution text)
returns void language plpgsql security definer set search_path = '' as $$
begin
    if findit_private.active_role() is distinct from 'ADMIN' then
        raise insufficient_privilege;
    end if;
    update public.incidents i set resolved_by = findit_private.request_user_id(),
        resolved_at = clock_timestamp(), resolution = p_resolution
    where i.id = p_incident and i.resolved_at is null;
    if not found then
        raise exception 'Incident unavailable for resolution' using errcode = '55000';
    end if;
end;
$$;

create function public.findit_suspend_reported_student(p_incident uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
    if findit_private.active_role() is distinct from 'ADMIN' then
        raise insufficient_privilege;
    end if;
    update public.profiles p set access_status = 'SUSPENDED'
    from public.incidents i join public.messages m
        on (m.id, m.conversation_id) = (i.message_id, i.conversation_id)
    where i.id = p_incident and i.incident_type = 'MESSAGE'
        and p.id = m.sender_id and p.role = 'STUDENT';
    if not found then
        raise exception 'No student is associated with the reported message' using errcode = '55000';
    end if;
end;
$$;

-- Revoke default EXECUTE before making any endpoint available.
revoke all on function findit_private.active_role(), findit_private.is_chat_participant(uuid),
    public.findit_catalog(), public.findit_publish(text, text, text, date),
    public.findit_open_chat(uuid), public.findit_send_message(uuid, text),
    public.findit_reserve_delivery(uuid, uuid, uuid, uuid),
    public.findit_confirm_delivery(uuid, uuid, text),
    public.findit_report_message(uuid, uuid, text, boolean),
    public.findit_committee_incidents(), public.findit_resolve_incident(uuid, text),
    public.findit_suspend_reported_student(uuid)
    from public, anon, authenticated, service_role;

alter function findit_private.active_role() owner to findit_access_executor;
alter function findit_private.is_chat_participant(uuid) owner to findit_access_executor;
alter function public.findit_catalog() owner to findit_access_executor;
alter function public.findit_publish(text, text, text, date) owner to findit_access_executor;
alter function public.findit_open_chat(uuid) owner to findit_access_executor;
alter function public.findit_send_message(uuid, text) owner to findit_access_executor;
alter function public.findit_reserve_delivery(uuid, uuid, uuid, uuid) owner to findit_access_executor;
alter function public.findit_confirm_delivery(uuid, uuid, text) owner to findit_access_executor;
alter function public.findit_report_message(uuid, uuid, text, boolean) owner to findit_access_executor;
alter function public.findit_committee_incidents() owner to findit_access_executor;
alter function public.findit_resolve_incident(uuid, text) owner to findit_access_executor;
alter function public.findit_suspend_reported_student(uuid) owner to findit_access_executor;
revoke create on schema public, findit_private from findit_access_executor;

grant execute on function findit_private.active_role(), findit_private.is_chat_participant(uuid),
    public.findit_catalog(), public.findit_publish(text, text, text, date),
    public.findit_open_chat(uuid), public.findit_send_message(uuid, text),
    public.findit_reserve_delivery(uuid, uuid, uuid, uuid),
    public.findit_confirm_delivery(uuid, uuid, text),
    public.findit_report_message(uuid, uuid, text, boolean),
    public.findit_committee_incidents(), public.findit_resolve_incident(uuid, text),
    public.findit_suspend_reported_student(uuid)
    to authenticated;

commit;
