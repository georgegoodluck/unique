-- Run ONCE in Supabase → SQL Editor.

alter table messages
  add column if not exists read boolean not null default false;

create policy "admin update" on messages
  for update to authenticated using (true) with check (true);

create policy "admin delete" on messages
  for delete to authenticated using (true);
