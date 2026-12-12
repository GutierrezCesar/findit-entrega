begin;

create table public.profiles (
    id uuid primary key references auth.users (id) on delete restrict,
    full_name text not null check (btrim(full_name) <> ''),
    student_code text,
    role text not null default 'STUDENT' check (role in ('STUDENT', 'ADMIN')),
    access_status text not null default 'ACTIVE' check (access_status in ('ACTIVE', 'SUSPENDED')),
    created_at timestamptz not null default now(),
    check (role <> 'STUDENT' or (student_code is not null and btrim(student_code) <> ''))
);

create table public.reports (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references public.profiles (id) on delete restrict,
    report_type text not null check (report_type in ('LOST', 'FOUND')),
    title text not null check (btrim(title) <> ''),
    public_description text not null check (btrim(public_description) <> ''),
    incident_date date not null,
    status text not null default 'PUBLISHED' check (status in ('PUBLISHED', 'RECOVERED')),
    catalog_visible boolean not null default true,
    photo_path text unique check (btrim(photo_path) <> ''),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    recovered_at timestamptz,
    check ((status = 'RECOVERED') = (recovered_at is not null)),
    check (recovered_at >= created_at)
);

create table public.conversations (
    id uuid primary key default gen_random_uuid(),
    report_id uuid not null references public.reports (id) on delete restrict,
    claimant_id uuid not null references public.profiles (id) on delete restrict,
    created_at timestamptz not null default now(),
    unique (report_id, claimant_id),
    unique (id, report_id)
);

create table public.messages (
    id uuid primary key default gen_random_uuid(),
    conversation_id uuid not null references public.conversations (id) on delete restrict,
    sender_id uuid not null references public.profiles (id) on delete restrict,
    content text not null check (btrim(content) <> ''),
    created_at timestamptz not null default now(),
    unique (id, conversation_id)
);

create table public.deliveries (
    report_id uuid primary key references public.reports (id) on delete restrict,
    conversation_id uuid not null,
    giver_id uuid not null references public.profiles (id) on delete restrict,
    receiver_id uuid not null references public.profiles (id) on delete restrict,
    created_at timestamptz not null default now(),
    foreign key (conversation_id, report_id)
        references public.conversations (id, report_id) on delete restrict,
    check (giver_id <> receiver_id)
);

create table public.delivery_confirmations (
    report_id uuid not null references public.deliveries (report_id) on delete restrict,
    confirmation_type text not null check (confirmation_type in ('DELIVERED', 'RECEIVED')),
    confirmed_by uuid not null references public.profiles (id) on delete restrict,
    confirmed_at timestamptz not null default now(),
    primary key (report_id, confirmation_type)
);

create table public.incidents (
    id uuid primary key default gen_random_uuid(),
    reported_by uuid not null references public.profiles (id) on delete restrict,
    incident_type text not null check (incident_type in ('MESSAGE', 'TECHNICAL')),
    conversation_id uuid references public.conversations (id) on delete restrict,
    message_id uuid,
    description text not null check (btrim(description) <> ''),
    evidence_path text,
    status text not null check (btrim(status) <> ''),
    created_at timestamptz not null default now(),
    resolved_by uuid references public.profiles (id) on delete restrict,
    resolved_at timestamptz,
    resolution text,
    foreign key (message_id, conversation_id)
        references public.messages (id, conversation_id) on delete restrict,
    check (
        (incident_type = 'MESSAGE' and conversation_id is not null)
        or (incident_type = 'TECHNICAL' and conversation_id is null and message_id is null)
    ),
    check (
        (resolved_by is null and resolved_at is null and resolution is null)
        or (resolved_by is not null and resolved_at is not null
            and resolution is not null and btrim(resolution) <> '')
    ),
    check (resolved_at >= created_at)
);

create index reports_visible_type_date on public.reports (report_type, created_at)
    where catalog_visible;
create index reports_author_date on public.reports (user_id, created_at);
create index reports_publication_date on public.reports (created_at);
create index reports_recovery_date on public.reports (recovered_at)
    where recovered_at is not null;
create index messages_conversation_date on public.messages (conversation_id, created_at);

alter table public.profiles enable row level security;
alter table public.reports enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.deliveries enable row level security;
alter table public.delivery_confirmations enable row level security;
alter table public.incidents enable row level security;

revoke all on table public.profiles, public.reports, public.conversations,
    public.messages, public.deliveries, public.delivery_confirmations, public.incidents
    from public, anon, authenticated;

commit;
