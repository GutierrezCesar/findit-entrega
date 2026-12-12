begin;

update storage.buckets set file_size_limit = 5242880, allowed_mime_types = array['image/jpeg', 'image/png']
where id = 'incident-evidence';

create or replace function public.findit_report_message(
    p_chat uuid, p_message uuid, p_description text, p_has_evidence boolean default false
)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_id uuid := pg_catalog.gen_random_uuid();
begin
    if findit_private.is_chat_participant(p_chat) is distinct from true or not exists (
        select 1 from public.messages m where m.id = p_message and m.conversation_id = p_chat
            and m.sender_id <> findit_private.request_user_id()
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


-- The executor can read the selected evidence without gaining SELECT on messages.content.
create view findit_private.reported_message_context with (security_barrier = true) as
select i.id as incident_id, r.title as report_title, m.content as message_content, m.sender_id
from public.incidents i
join public.messages m on (m.id, m.conversation_id) = (i.message_id, i.conversation_id)
join public.conversations c on c.id = i.conversation_id
join public.reports r on r.id = c.report_id
where i.incident_type = 'MESSAGE';

revoke all on findit_private.reported_message_context from public, anon, authenticated, service_role;
grant select on findit_private.reported_message_context to findit_access_executor;

create function public.findit_incident_context(p_incident uuid)
returns table(report_title text, message_content text, sender_id uuid)
language plpgsql stable security definer set search_path = '' as $$
begin
    if findit_private.active_role() is distinct from 'ADMIN' then
        raise insufficient_privilege;
    end if;
    return query select evidence.report_title, evidence.message_content, evidence.sender_id
        from findit_private.reported_message_context evidence
        where evidence.incident_id = p_incident;
end;
$$;

revoke all on function public.findit_incident_context(uuid) from public, anon, authenticated, service_role;
grant create on schema public to findit_access_executor;
alter function public.findit_incident_context(uuid) owner to findit_access_executor;
revoke create on schema public from findit_access_executor;
grant execute on function public.findit_incident_context(uuid) to authenticated;

commit;
