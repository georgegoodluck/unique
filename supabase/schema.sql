-- ============ TABLES ============
create table
    if not exists projects (
        id uuid primary key default gen_random_uuid (),
        slug text unique not null,
        title text not null,
        summary text not null default '',
        category text not null default 'Impact',
        year int,
        cover_url text,
        body text not null default '',
        outcomes jsonb not null default '[]',
        featured boolean not null default false,
        published boolean not null default false,
        sort_order int not null default 0,
        created_at timestamptz not null default now ()
    );

create table
    if not exists gallery_items (
        id uuid primary key default gen_random_uuid (),
        image_url text not null,
        caption text,
        category text not null default 'Community',
        published boolean not null default true,
        sort_order int not null default 0,
        created_at timestamptz not null default now ()
    );

create table
    if not exists speaking (
        id uuid primary key default gen_random_uuid (),
        title text not null,
        event_name text not null,
        location text,
        event_date date,
        link text,
        image_url text,
        published boolean not null default true,
        created_at timestamptz not null default now ()
    );

create table
    if not exists events (
        id uuid primary key default gen_random_uuid (),
        title text not null,
        description text,
        location text,
        event_date timestamptz not null,
        link text,
        image_url text,
        published boolean not null default true,
        created_at timestamptz not null default now ()
    );

create table
    if not exists reviews (
        id uuid primary key default gen_random_uuid (),
        quote text not null,
        author text not null,
        role text,
        published boolean not null default true,
        sort_order int not null default 0,
        created_at timestamptz not null default now ()
    );

create table
    if not exists stats (
        id uuid primary key default gen_random_uuid (),
        label text not null,
        value text not null,
        published boolean not null default true,
        sort_order int not null default 0
    );

create table
    if not exists recognitions (
        id uuid primary key default gen_random_uuid (),
        title text not null,
        source text not null,
        kind text not null default 'award' check (kind in ('award', 'press', 'publication')),
        link text,
        year int,
        published boolean not null default true,
        created_at timestamptz not null default now ()
    );

create table
    if not exists documents (
        id uuid primary key default gen_random_uuid (),
        title text not null,
        description text,
        file_url text not null,
        published boolean not null default true,
        sort_order int not null default 0,
        created_at timestamptz not null default now ()
    );

-- Written only by API routes (service role). No public access at all.
create table
    if not exists newsletter_subscribers (
        id uuid primary key default gen_random_uuid (),
        email text unique not null,
        created_at timestamptz not null default now ()
    );

create table
    if not exists messages (
        id uuid primary key default gen_random_uuid (),
        kind text not null default 'contact' check (kind in ('contact', 'speaking')),
        name text not null,
        email text not null,
        organisation text,
        subject text,
        message text not null,
        event_date text,
        created_at timestamptz not null default now ()
    );

-- ============ ROW LEVEL SECURITY ============
alter table projects enable row level security;

alter table gallery_items enable row level security;

alter table speaking enable row level security;

alter table events enable row level security;

alter table reviews enable row level security;

alter table stats enable row level security;

alter table recognitions enable row level security;

alter table documents enable row level security;

alter table newsletter_subscribers enable row level security;

alter table messages enable row level security;

-- Public can read published content
create policy "public read" on projects for
select
    using (published);

create policy "public read" on gallery_items for
select
    using (published);

create policy "public read" on speaking for
select
    using (published);

create policy "public read" on events for
select
    using (published);

create policy "public read" on reviews for
select
    using (published);

create policy "public read" on stats for
select
    using (published);

create policy "public read" on recognitions for
select
    using (published);

create policy "public read" on documents for
select
    using (published);

-- The logged-in admin can do everything (disable public sign-ups, see note)
create policy "admin all" on projects for all to authenticated using (true)
with
    check (true);

create policy "admin all" on gallery_items for all to authenticated using (true)
with
    check (true);

create policy "admin all" on speaking for all to authenticated using (true)
with
    check (true);

create policy "admin all" on events for all to authenticated using (true)
with
    check (true);

create policy "admin all" on reviews for all to authenticated using (true)
with
    check (true);

create policy "admin all" on stats for all to authenticated using (true)
with
    check (true);

create policy "admin all" on recognitions for all to authenticated using (true)
with
    check (true);

create policy "admin all" on documents for all to authenticated using (true)
with
    check (true);

create policy "admin read" on newsletter_subscribers for
select
    to authenticated using (true);

create policy "admin read" on messages for
select
    to authenticated using (true);

-- ============ STORAGE ============
insert into
    storage.buckets (id, name, public)
values
    ('media', 'media', true),
    ('documents', 'documents', true) on conflict (id) do nothing;

create policy "public read files" on storage.objects for
select
    using (bucket_id in ('media', 'documents'));

create policy "admin write files" on storage.objects for all to authenticated using (bucket_id in ('media', 'documents'))
with
    check (bucket_id in ('media', 'documents'));

-- ============ PLACEHOLDER STATS (hidden until real numbers are added) ============
insert into
    stats (label, value, published, sort_order)
values
    ('Young people reached', 'TBD', false, 1),
    ('Initiatives built', 'TBD', false, 2),
    ('Communities served', 'TBD', false, 3),
    ('Speaking engagements', 'TBD', false, 4);