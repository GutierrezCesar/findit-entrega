begin;

-- Corte transaccional: esperar operaciones anteriores y bloquear reservas nuevas
-- hasta completar archivo, liberación y revocaciones con el mismo snapshot.
lock table public.reports, public.deliveries, public.delivery_confirmations in access exclusive mode;

-- Conservar evidencia íntegra antes de liberar reservas abiertas no utilizables.
-- Los recuperados, incluso inconsistentes, requieren revisión humana y no se alteran.
create table findit_private.find32_legacy_delivery_archive (
  report_id uuid primary key,
  delivery jsonb not null,
  confirmations jsonb not null,
  archived_at timestamptz not null default now()
);
revoke all on findit_private.find32_legacy_delivery_archive from public, anon, authenticated, service_role;
insert into findit_private.find32_legacy_delivery_archive(report_id,delivery,confirmations)
select d.report_id,to_jsonb(d),coalesce((select jsonb_agg(to_jsonb(f))
  from public.delivery_confirmations f where f.report_id=d.report_id),'[]'::jsonb)
from public.deliveries d
join public.reports r on r.id=d.report_id
join public.conversations c on c.id=d.conversation_id
where r.status='PUBLISHED' and (
  d.giver_id is distinct from case when r.report_type='FOUND' then r.user_id else c.claimant_id end
  or d.receiver_id is distinct from case when r.report_type='FOUND' then c.claimant_id else r.user_id end
  or not exists(select 1 from public.delivery_confirmations f where f.report_id=d.report_id)
  or exists(select 1 from public.delivery_confirmations f where f.report_id=d.report_id
    and f.confirmed_by is distinct from case when f.confirmation_type='DELIVERED'
      then d.giver_id else d.receiver_id end));
delete from public.delivery_confirmations where report_id in
  (select report_id from findit_private.find32_legacy_delivery_archive);
delete from public.deliveries where report_id in
  (select report_id from findit_private.find32_legacy_delivery_archive);

-- Only disclose the caller's action and the state of this specific conversation.
create function public.findit_delivery_status(p_report uuid, p_chat uuid)
returns table(my_action text, delivered boolean, received boolean, recovered boolean, unavailable boolean)
language plpgsql stable security definer set search_path = '' as $$
begin
  if findit_private.is_chat_participant(p_chat) is distinct from true then
    raise insufficient_privilege;
  end if;
  return query
  select case when findit_private.request_user_id() = coalesce(d.giver_id,
                case when r.report_type='FOUND' then r.user_id else c.claimant_id end)
              then 'DELIVERED' else 'RECEIVED' end,
         exists(select 1 from public.delivery_confirmations f
                where f.report_id=d.report_id and f.confirmation_type='DELIVERED'),
         exists(select 1 from public.delivery_confirmations f
                where f.report_id=d.report_id and f.confirmation_type='RECEIVED'),
         d.report_id is not null and r.status='RECOVERED',
         d.report_id is null and (r.status <> 'PUBLISHED' or exists(
           select 1 from public.deliveries other where other.report_id=r.id))
  from public.reports r
  join public.conversations c on c.report_id=r.id and c.id=p_chat
  left join public.deliveries d on d.report_id=r.id and d.conversation_id=c.id
  where r.id=p_report and r.catalog_visible;
  if not found then raise insufficient_privilege; end if;
end;
$$;

-- La reserva queda disponible solo para el ejecutor interno de la confirmación.
-- Los roles se derivan del tipo de reporte, no de parámetros del cliente.
create or replace function public.findit_reserve_delivery(
  p_report uuid, p_chat uuid, p_giver uuid, p_receiver uuid
)
returns void language plpgsql security definer set search_path = '' as $$
declare
  expected_giver uuid;
  expected_receiver uuid;
begin
  if findit_private.is_chat_participant(p_chat) is distinct from true then
    raise insufficient_privilege;
  end if;
  select case when r.report_type='FOUND' then r.user_id else c.claimant_id end,
         case when r.report_type='FOUND' then c.claimant_id else r.user_id end
    into expected_giver, expected_receiver
    from public.reports r join public.conversations c on c.report_id=r.id
    where r.id=p_report and c.id=p_chat and r.catalog_visible for update of r;
  if not found or p_giver is distinct from expected_giver
    or p_receiver is distinct from expected_receiver then
    raise insufficient_privilege;
  end if;
  perform p.id from public.profiles p where p.id in (p_giver,p_receiver)
    order by p.id for share;
  if (select count(*) from public.profiles p where p.id in (p_giver,p_receiver)
      and p.role='STUDENT' and p.access_status='ACTIVE') <> 2 then
    raise insufficient_privilege;
  end if;
  perform findit_private.reserve_delivery(p_report,p_chat,p_giver,p_receiver);
end;
$$;

-- Reservation and confirmation share a transaction. A rejected action cannot reserve a chat.
create function public.findit_confirm_delivery_auto(p_report uuid, p_chat uuid, p_type text)
returns table(status text, recovered_at timestamptz)
language plpgsql security definer set search_path = '' as $$
declare
  giver uuid;
  receiver uuid;
begin
  if findit_private.is_chat_participant(p_chat) is distinct from true then
    raise insufficient_privilege;
  end if;
  select case when r.report_type='FOUND' then r.user_id else c.claimant_id end,
         case when r.report_type='FOUND' then c.claimant_id else r.user_id end
    into giver, receiver
    from public.reports r join public.conversations c on c.report_id=r.id
    where r.id=p_report and c.id=p_chat and r.catalog_visible for update of r;
  if not found then raise insufficient_privilege; end if;
  if p_type is null or p_type not in ('DELIVERED','RECEIVED') then
    raise exception 'Invalid confirmation type' using errcode='22023';
  end if;
  if findit_private.request_user_id() is distinct from
    (case when p_type='DELIVERED' then giver else receiver end) then
    raise insufficient_privilege;
  end if;
  if exists(select 1 from public.deliveries d where d.report_id=p_report
    and (d.conversation_id<>p_chat or d.giver_id<>giver or d.receiver_id<>receiver)) then
    raise insufficient_privilege;
  end if;
  if not exists(select 1 from public.deliveries d where d.report_id=p_report) then
    perform public.findit_reserve_delivery(p_report,p_chat,giver,receiver);
  end if;
  return query select * from public.findit_confirm_delivery(p_report,p_chat,p_type);
end;
$$;

grant create on schema public to findit_access_executor;
alter function public.findit_delivery_status(uuid,uuid) owner to findit_access_executor;
alter function public.findit_confirm_delivery_auto(uuid,uuid,text) owner to findit_access_executor;
revoke create on schema public from findit_access_executor;
revoke all on function public.findit_delivery_status(uuid,uuid),
  public.findit_confirm_delivery_auto(uuid,uuid,text) from public, anon, authenticated, service_role;
grant execute on function public.findit_delivery_status(uuid,uuid),
  public.findit_confirm_delivery_auto(uuid,uuid,text) to authenticated;
revoke all on function public.findit_reserve_delivery(uuid,uuid,uuid,uuid)
  from public, anon, authenticated, service_role;
revoke all on function public.findit_confirm_delivery(uuid,uuid,text)
  from public, anon, authenticated, service_role;
grant execute on function public.findit_confirm_delivery(uuid,uuid,text)
  to findit_access_executor;
notify pgrst, 'reload schema';
commit;
