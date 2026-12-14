create table if not exists public.settings (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb
);
grant select, insert, update, delete on public.settings to authenticated;
revoke all on public.settings from anon;
alter table public.settings enable row level security;
drop policy if exists "own settings" on public.settings;
create policy "own settings" on public.settings for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
alter table public.students add column if not exists sup text not null default '';
alter table public.students add column if not exists upd bigint not null default 0;
notify pgrst, 'reload schema';
