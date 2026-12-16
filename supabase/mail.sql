-- Run ONCE in Supabase → SQL Editor.

alter table messages
  add column if not exists notified boolean not null default false,
  add column if not exists notify_error text;
