begin;

create schema findit_private;
revoke all on schema findit_private from public, anon, authenticated;

create function findit_private.reserve_delivery(
    p_report_id uuid, p_conversation_id uuid, p_giver_id uuid, p_receiver_id uuid
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
    v_actor uuid := auth.uid();
    v_report public.reports%rowtype;
    v_claimant uuid;
    v_delivery public.deliveries%rowtype;
begin
    if not exists (
        select 1 from public.profiles
        where id = v_actor and role = 'STUDENT' and access_status = 'ACTIVE'
    ) then
        raise exception 'An active student session is required' using errcode = '42501';
    end if;

    select * into v_report from public.reports
    where id = p_report_id for update;
    if not found then
        raise exception 'Delivery is unavailable' using errcode = '42501';
    end if;

    select claimant_id into v_claimant from public.conversations
    where id = p_conversation_id and report_id = p_report_id;
    if not found or v_claimant = v_report.user_id
        or (v_actor <> v_claimant and v_actor <> v_report.user_id) then
        raise exception 'Delivery is unavailable' using errcode = '42501';
    end if;

    if p_giver_id is null or p_receiver_id is null or not (
        (p_giver_id = v_claimant and p_receiver_id = v_report.user_id)
        or (p_receiver_id = v_claimant and p_giver_id = v_report.user_id)
    ) then
        raise exception 'Delivery actors must match the conversation' using errcode = '22023';
    end if;

    if v_report.status <> 'PUBLISHED' then
        raise exception 'Report is no longer open' using errcode = '55000';
    end if;

    select * into v_delivery from public.deliveries where report_id = p_report_id;
    if found then
        if v_delivery.conversation_id <> p_conversation_id
            or v_delivery.giver_id <> p_giver_id or v_delivery.receiver_id <> p_receiver_id then
            raise exception 'Report already has a delivery reservation' using errcode = '55000';
        end if;
        return;
    end if;

    insert into public.deliveries (report_id, conversation_id, giver_id, receiver_id)
    values (p_report_id, p_conversation_id, p_giver_id, p_receiver_id);
end;
$$;

create function findit_private.confirm_delivery(
    p_report_id uuid, p_conversation_id uuid, p_confirmation_type text
)
returns table (status text, recovered_at timestamptz)
language plpgsql
security invoker
set search_path = ''
as $$
declare
    v_actor uuid := auth.uid();
    v_report public.reports%rowtype;
    v_delivery public.deliveries%rowtype;
    v_confirmed_by uuid;
    v_confirmed_at timestamptz;
begin
    if not exists (
        select 1 from public.profiles
        where id = v_actor and role = 'STUDENT' and access_status = 'ACTIVE'
    ) then
        raise exception 'An active student session is required' using errcode = '42501';
    end if;
    if p_confirmation_type is null or p_confirmation_type not in ('DELIVERED', 'RECEIVED') then
        raise exception 'Invalid confirmation type' using errcode = '22023';
    end if;

    select r.* into v_report from public.reports as r
    where r.id = p_report_id for update;
    if not found then
        raise exception 'Delivery is unavailable' using errcode = '42501';
    end if;

    select * into v_delivery from public.deliveries where report_id = p_report_id;
    if not found or v_delivery.conversation_id is distinct from p_conversation_id
        or v_actor <> (case when p_confirmation_type = 'DELIVERED'
            then v_delivery.giver_id else v_delivery.receiver_id end) then
        raise exception 'Confirmation is unavailable for this session' using errcode = '42501';
    end if;

    select confirmed_by into v_confirmed_by from public.delivery_confirmations
    where report_id = p_report_id and confirmation_type = p_confirmation_type;
    if found then
        if v_confirmed_by <> v_actor then
            raise exception 'Confirmation is unavailable for this session' using errcode = '42501';
        end if;
        return query select v_report.status, v_report.recovered_at;
        return;
    end if;
    if v_report.status <> 'PUBLISHED' then
        raise exception 'Report is no longer open' using errcode = '55000';
    end if;

    v_confirmed_at := clock_timestamp();
    insert into public.delivery_confirmations (report_id, confirmation_type, confirmed_by, confirmed_at)
    values (p_report_id, p_confirmation_type, v_actor, v_confirmed_at);

    if (select count(*) from public.delivery_confirmations where report_id = p_report_id) = 2 then
        update public.reports as r
        set status = 'RECOVERED', recovered_at = v_confirmed_at, updated_at = v_confirmed_at
        where r.id = p_report_id
        returning r.* into v_report;
    end if;
    return query select v_report.status, v_report.recovered_at;
end;
$$;

revoke all on function findit_private.reserve_delivery(uuid, uuid, uuid, uuid)
    from public, anon, authenticated;
revoke all on function findit_private.confirm_delivery(uuid, uuid, text)
    from public, anon, authenticated;

commit;
