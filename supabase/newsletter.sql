-- Run ONCE in Supabase → SQL Editor.

alter table newsletter_subscribers
  add column if not exists first_name text,
  add column if not exists source text not null default 'website',
  add column if not exists status text not null default 'subscribed',
  add column if not exists synced boolean not null default false,
  add column if not exists sync_error text;

alter table newsletter_subscribers
  drop constraint if exists newsletter_subscribers_status_check;
alter table newsletter_subscribers
  add constraint newsletter_subscribers_status_check
  check (status in ('pending', 'subscribed', 'unsubscribed'));

create table if not exists newsletter_issues (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  excerpt text not null default '',
  body text not null default '',
  cover_url text,
  issue_number int,
  issue_date date,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

alter table newsletter_issues enable row level security;

create policy "public read" on newsletter_issues
  for select using (published);

create policy "admin all" on newsletter_issues
  for all to authenticated using (true) with check (true);
