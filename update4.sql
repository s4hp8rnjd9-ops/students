-- Доступ коллег по сроку (аренда кабинета).
-- Выполнить один раз: Supabase → SQL Editor → вставить → Run.
-- Владелец (почта ниже) работает всегда. Коллега может менять свои данные,
-- только пока доступ не закончился; потом — только просмотр. Данные не удаляются.

create or replace function public.is_owner() returns boolean
language sql stable as $$
  select lower(coalesce(auth.jwt()->>'email','')) = 'petrova.y104@yandex.ru'
$$;

create table if not exists public.access (
  user_id uuid primary key references auth.users(id) on delete cascade,
  until   date,
  updated_at timestamptz not null default now()
);
grant select on public.access to authenticated;
revoke all on public.access from anon;
alter table public.access enable row level security;
drop policy if exists "access read" on public.access;
create policy "access read" on public.access for select to authenticated
  using (user_id = auth.uid() or public.is_owner());

create or replace function public.has_access() returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_owner() or exists (
    select 1 from public.access a where a.user_id = auth.uid() and a.until >= current_date)
$$;

-- Страховка: у владельца бессрочный доступ, даже если проверка почты не сработает.
insert into public.access(user_id, until)
  select id, date '2099-12-31' from auth.users where lower(email) = 'petrova.y104@yandex.ru'
  on conflict (user_id) do update set until = excluded.until;

-- Список коллег — только для владельца.
create or replace function public.colleagues()
returns table(id uuid, email text, until date, last_in timestamptz, created timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_owner() then raise exception 'only owner'; end if;
  return query
    select u.id, u.email::text, a.until, u.last_sign_in_at, u.created_at
    from auth.users u left join public.access a on a.user_id = u.id
    where u.id <> auth.uid()
    order by u.created_at;
end $$;

-- Продлить на N месяцев: от конца текущего срока, а если он уже прошёл — от сегодня.
create or replace function public.extend_access(uid uuid, months int)
returns date language plpgsql security definer set search_path = public as $$
declare base date; res date;
begin
  if not public.is_owner() then raise exception 'only owner'; end if;
  if months < 1 or months > 24 then raise exception 'months 1..24'; end if;
  select greatest(coalesce(a.until, current_date - 1), current_date - 1) into base
    from public.access a where a.user_id = uid;
  if base is null then base := current_date - 1; end if;
  res := (base + make_interval(months => months))::date;
  insert into public.access(user_id, until, updated_at) values (uid, res, now())
    on conflict (user_id) do update set until = excluded.until, updated_at = now();
  return res;
end $$;

-- Поставить точную дату (null — закрыть доступ сразу).
create or replace function public.set_access(uid uuid, d date)
returns date language plpgsql security definer set search_path = public as $$
begin
  if not public.is_owner() then raise exception 'only owner'; end if;
  insert into public.access(user_id, until, updated_at) values (uid, d, now())
    on conflict (user_id) do update set until = excluded.until, updated_at = now();
  return d;
end $$;

revoke all on function public.colleagues() from public, anon;
revoke all on function public.extend_access(uuid,int) from public, anon;
revoke all on function public.set_access(uuid,date) from public, anon;
grant execute on function public.colleagues() to authenticated;
grant execute on function public.extend_access(uuid,int) to authenticated;
grant execute on function public.set_access(uuid,date) to authenticated;
grant execute on function public.has_access() to authenticated;
grant execute on function public.is_owner() to authenticated;

-- Студенты, папки, настройки: смотреть своё можно всегда, менять — только при действующем доступе.
do $$
declare t text;
begin
  foreach t in array array['students','folders','settings'] loop
    execute format('drop policy if exists "own rows" on public.%I', t);
    execute format('drop policy if exists "own folders" on public.%I', t);
    execute format('drop policy if exists "own settings" on public.%I', t);
    execute format('drop policy if exists "own read" on public.%I', t);
    execute format('drop policy if exists "own write" on public.%I', t);
    execute format('drop policy if exists "own change" on public.%I', t);
    execute format('drop policy if exists "own remove" on public.%I', t);
    execute format('create policy "own read" on public.%I for select to authenticated using (auth.uid() = user_id)', t);
    execute format('create policy "own write" on public.%I for insert to authenticated with check (auth.uid() = user_id and public.has_access())', t);
    execute format('create policy "own change" on public.%I for update to authenticated using (auth.uid() = user_id and public.has_access()) with check (auth.uid() = user_id and public.has_access())', t);
    execute format('create policy "own remove" on public.%I for delete to authenticated using (auth.uid() = user_id and public.has_access())', t);
  end loop;
end $$;

notify pgrst, 'reload schema';
