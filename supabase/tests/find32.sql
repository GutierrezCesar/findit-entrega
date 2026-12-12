-- Ejecutar sobre Supabase local con seed.sql. Todo se revierte.
begin;
insert into public.reports (id,user_id,report_type,title,public_description,incident_date)
values ('32000000-0000-4000-8000-000000000001','a0000000-0000-4000-8000-000000000001','LOST','Objeto 32','Prueba',current_date);
insert into public.conversations (id,report_id,claimant_id) values
('32000000-0000-4000-8000-000000000002','32000000-0000-4000-8000-000000000001','a0000000-0000-4000-8000-000000000002'),
('32000000-0000-4000-8000-000000000004','32000000-0000-4000-8000-000000000001','a0000000-0000-4000-8000-000000000004');
set local role authenticated;
do $$
declare
  r uuid := '32000000-0000-4000-8000-000000000001';
  chat uuid := '32000000-0000-4000-8000-000000000002';
  other_chat uuid := '32000000-0000-4000-8000-000000000004';
  state record;
  stamp timestamptz;
begin
  perform set_config('request.jwt.claim.sub','a0000000-0000-4000-8000-000000000001',true);
  select * into strict state from public.findit_delivery_status(r,chat);
  assert state.my_action='RECEIVED' and not state.received and not state.delivered;
  begin
    perform public.findit_confirm_delivery_auto(r,chat,'DELIVERED');
    raise exception 'Rol incorrecto aceptado';
  exception when insufficient_privilege then null; end;
  perform public.findit_confirm_delivery_auto(r,chat,'RECEIVED');
  perform public.findit_confirm_delivery_auto(r,chat,'RECEIVED');
  select * into strict state from public.findit_delivery_status(r,chat);
  assert state.received and not state.delivered and not state.recovered;
  perform set_config('request.jwt.claim.sub','a0000000-0000-4000-8000-000000000004',true);
  select * into strict state from public.findit_delivery_status(r,other_chat);
  assert state.unavailable and not state.received and not state.delivered;
  begin
    perform public.findit_delivery_status(r,chat);
    raise exception 'Lectura ajena';
  exception when insufficient_privilege then null; end;
  foreach chat in array array[chat,other_chat] loop
    begin
      perform public.findit_confirm_delivery_auto(r,chat,'DELIVERED');
      raise exception 'Se permitió confirmar a un tercero';
    exception when insufficient_privilege then null; end;
  end loop;
  chat := '32000000-0000-4000-8000-000000000002';
  perform set_config('request.jwt.claim.sub','a0000000-0000-4000-8000-000000000002',true);
  select recovered_at into strict stamp from public.findit_confirm_delivery_auto(r,chat,'DELIVERED');
  assert stamp is not null;
  assert (select recovered_at from public.findit_confirm_delivery_auto(r,chat,'DELIVERED')) = stamp;
  select * into strict state from public.findit_delivery_status(r,chat);
  assert state.recovered and state.delivered and state.received;
end;
$$;
reset role;
do $$ begin
  assert (select count(*) from public.delivery_confirmations where report_id='32000000-0000-4000-8000-000000000001')=2;
end $$;
rollback;
