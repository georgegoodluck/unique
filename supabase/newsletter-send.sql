-- Run ONCE in Supabase → SQL Editor.

alter table newsletter_issues
  add column if not exists campaign_id text,
  add column if not exists sent_at timestamptz;
