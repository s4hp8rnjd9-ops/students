-- Таблица студентов для сайта «Учёт студентов».
-- Выполните целиком в Supabase: SQL Editor → New query → вставить → Run.

create table if not exists public.students (
  id         text primary key,
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name       text not null,
  grp        text default '',
  contact    text default '',
  topic      text default '',
  status     text not null default 'new',
  deadline   date,
  price      numeric not null default 0,
  paid       numeric not null default 0,
  note       text default '',
  folder_id  text,
  payments   jsonb not null default '[]'::jsonb,
  fixes      jsonb not null default '[]'::jsonb,
  kind       text not null default '',
  steps      jsonb not null default '[]'::jsonb,
  created    bigint,
  updated_at timestamptz not null default now()
);

-- Доступ к таблице через API только для вошедших пользователей
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.students to authenticated;
revoke all on public.students from anon;

-- Каждый видит и меняет только свои записи
alter table public.students enable row level security;

drop policy if exists "own rows" on public.students;
create policy "own rows" on public.students
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Время последнего изменения
create or replace function public.touch_students() returns trigger
language plpgsql as $$ begin new.updated_at = now(); return new; end $$;

drop trigger if exists students_touch on public.students;
create trigger students_touch before update on public.students
  for each row execute function public.touch_students();

-- Папки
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
