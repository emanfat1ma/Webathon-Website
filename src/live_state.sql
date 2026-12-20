-- Run once in Supabase > SQL editor
create table if not exists live_state (
  id int primary key,
  data jsonb not null,
  updated_at timestamptz default now()
);
alter table live_state enable row level security;
create policy "anyone can read live state" on live_state for select using (true);
create policy "admins can write live state" on live_state for insert to authenticated with check (true);
create policy "admins can update live state" on live_state for update to authenticated using (true);
alter publication supabase_realtime add table live_state;