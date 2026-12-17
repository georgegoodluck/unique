-- Run ONCE in Supabase → SQL Editor.

create table if not exists conversations (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  guest text,
  summary text not null default '',
  link text,
  cover_url text,
  conversation_date date,
  published boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

alter table conversations enable row level security;

create policy "public read" on conversations
  for select using (published);

create policy "admin all" on conversations
  for all to authenticated using (true) with check (true);
