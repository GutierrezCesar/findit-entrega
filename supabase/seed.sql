-- Local fixtures only. These Auth identities are for database tests.
-- They have no passwords and are not provisioned for interactive sign-in.
begin;

insert into findit_private.registration_email_allowlist (email) values
    ('autor-a@example.invalid'),
    ('autor-b@example.invalid'),
    ('comite-c@example.invalid'),
    ('pruebas-d@example.invalid');

insert into auth.users (id, email, raw_user_meta_data, email_confirmed_at, created_at) values
    ('a0000000-0000-4000-8000-000000000001', 'autor-a@example.invalid',
        jsonb_build_object('full_name', 'Autor A', 'student_code', '900000001'), null, '2026-12-01T12:00:00-05:00'),
    ('a0000000-0000-4000-8000-000000000002', 'autor-b@example.invalid',
        jsonb_build_object('full_name', 'Autor B', 'student_code', '900000002'), null, '2026-12-01T12:00:00-05:00'),
    ('a0000000-0000-4000-8000-000000000003', 'comite-c@example.invalid',
        jsonb_build_object('full_name', 'Comité C', 'student_code', '900000003'), null, '2026-12-01T12:00:00-05:00'),
    ('a0000000-0000-4000-8000-000000000004', 'pruebas-d@example.invalid',
        jsonb_build_object('full_name', 'Estudiante D', 'student_code', '900000004'), null, '2026-12-01T12:00:00-05:00');

-- Run the same transition that a confirmed email causes for seeded students.
update auth.users
set email_confirmed_at = created_at
where id in (
    'a0000000-0000-4000-8000-000000000001',
    'a0000000-0000-4000-8000-000000000002',
    'a0000000-0000-4000-8000-000000000003',
    'a0000000-0000-4000-8000-000000000004'
);

-- The local seed runs as a privileged database operator; public signup never assigns roles.
update public.profiles as p
set role = fixture.role,
    student_code = case when fixture.role = 'ADMIN' then null else p.student_code end,
    created_at = u.created_at
from auth.users as u
join (values
    ('autor-a@example.invalid', 'STUDENT'),
    ('autor-b@example.invalid', 'STUDENT'),
    ('comite-c@example.invalid', 'ADMIN'),
    ('pruebas-d@example.invalid', 'STUDENT')
) as fixture(email, role) on fixture.email = u.email
where p.id = u.id;

insert into public.reports (
    id, user_id, report_type, title, public_description, incident_date,
    status, catalog_visible, created_at, updated_at, recovered_at
)
select fixture.id::uuid, fixture.author::uuid, fixture.report_type, fixture.title,
    'Descripción ficticia. Lugar: biblioteca del campus.', fixture.publication_date::date,
    case when fixture.recovery_time is null then 'PUBLISHED' else 'RECOVERED' end,
    fixture.visible,
    (fixture.publication_date::date + time '12:00') at time zone 'America/Lima',
    coalesce(fixture.recovery_time::timestamptz,
        (fixture.publication_date::date + time '12:00') at time zone 'America/Lima'),
    fixture.recovery_time::timestamptz
from (values
    ('d0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000001', 'LOST', 'Libro verde', '2026-12-12', true, null),
    ('d0000000-0000-4000-8000-000000000002', 'a0000000-0000-4000-8000-000000000002', 'FOUND', 'Llaves rojas', '2026-12-13', true, '2026-12-15T11:00:00-05:00'),
    ('e0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000001', 'LOST', 'Mochila azul', '2027-01-04', true, null),
    ('e0000000-0000-4000-8000-000000000002', 'a0000000-0000-4000-8000-000000000002', 'FOUND', 'Mochila azul', '2027-01-05', true, null),
    ('e0000000-0000-4000-8000-000000000003', 'a0000000-0000-4000-8000-000000000001', 'FOUND', 'Termo gris', '2027-01-06', true, '2027-01-10T11:00:00-05:00'),
    ('e0000000-0000-4000-8000-000000000004', 'a0000000-0000-4000-8000-000000000002', 'LOST', 'Mochila negra', '2027-01-07', false, null)
) as fixture(id, author, report_type, title, publication_date, visible, recovery_time);

insert into public.conversations (id, report_id, claimant_id, created_at) values
    ('c0000000-0000-4000-8000-000000000002', 'd0000000-0000-4000-8000-000000000002', 'a0000000-0000-4000-8000-000000000001', '2026-12-14T12:00:00-05:00'),
    ('c0000000-0000-4000-8000-000000000011', 'e0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000002', '2027-01-05T13:00:00-05:00'),
    ('c0000000-0000-4000-8000-000000000013', 'e0000000-0000-4000-8000-000000000003', 'a0000000-0000-4000-8000-000000000002', '2027-01-07T12:00:00-05:00'),
    ('c0000000-0000-4000-8000-000000000014', 'e0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000004', '2027-01-05T14:00:00-05:00');

insert into public.deliveries (report_id, conversation_id, giver_id, receiver_id, created_at) values
    ('d0000000-0000-4000-8000-000000000002', 'c0000000-0000-4000-8000-000000000002', 'a0000000-0000-4000-8000-000000000002', 'a0000000-0000-4000-8000-000000000001', '2026-12-14T13:00:00-05:00'),
    ('e0000000-0000-4000-8000-000000000003', 'c0000000-0000-4000-8000-000000000013', 'a0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000002', '2027-01-07T13:00:00-05:00');

insert into public.delivery_confirmations (report_id, confirmation_type, confirmed_by, confirmed_at) values
    ('d0000000-0000-4000-8000-000000000002', 'DELIVERED', 'a0000000-0000-4000-8000-000000000002', '2026-12-15T10:00:00-05:00'),
    ('d0000000-0000-4000-8000-000000000002', 'RECEIVED', 'a0000000-0000-4000-8000-000000000001', '2026-12-15T11:00:00-05:00'),
    ('e0000000-0000-4000-8000-000000000003', 'DELIVERED', 'a0000000-0000-4000-8000-000000000001', '2027-01-10T10:00:00-05:00'),
    ('e0000000-0000-4000-8000-000000000003', 'RECEIVED', 'a0000000-0000-4000-8000-000000000002', '2027-01-10T11:00:00-05:00');

insert into public.messages (id, conversation_id, sender_id, content, created_at) values
    ('b0000000-0000-4000-8000-000000000001', 'c0000000-0000-4000-8000-000000000011',
     'a0000000-0000-4000-8000-000000000002', 'Mensaje ficticio para probar el reporte.', '2027-01-05T15:00:00-05:00');

commit;
