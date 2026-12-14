-- Обновление базы для папок, истории оплат и правок.
-- Supabase → Редактор SQL → вставить всё → Выполнить. Можно запускать повторно.

alter table public.students add column if not exists folder_id text;
alter table public.students add column if not exists payments  jsonb not null default '[]'::jsonb;
alter table public.students add column if not exists fixes     jsonb not null default '[]'::jsonb;

create table if not exists public.folders (
  id       text primary key,
  user_id  uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name     text not null,
  pos      integer not null default 0,
  created  bigint
);

grant select, insert, update, delete on public.folders to authenticated;
revoke all on public.folders from anon;

alter table public.folders enable row level security;
drop policy if exists "own folders" on public.folders;
create policy "own folders" on public.folders
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

notify pgrst, 'reload schema';
