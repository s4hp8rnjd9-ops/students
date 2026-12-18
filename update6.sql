-- Реферальная программа в кабинете студента.
-- Студент вводит «код для друзей» друга → друг подтверждает у себя → скидка считается сама:
--   +5% пригласившему за каждые 3 подтвердивших друга; +5% «по рекомендации от Марии Галкиной» — галочка в карточке студента.
-- Выполните целиком в Supabase: SQL Editor → New query → вставить → Run. Повторный запуск безопасен.
-- Нужен update5.sql (кабинет студента), он должен быть запущен раньше.

-- галочка «по рекомендации от Марии Галкиной» в карточке студента
alter table public.students add column if not exists ref_mg boolean not null default false;

create table if not exists public.refs (
  id bigserial primary key,
  owner uuid not null,                 -- консультант, у которого оба студента
  from_code text not null,             -- кто пригласил (код кабинета)
  to_code text not null,               -- кого пригласили (код кабинета)
  status text not null default 'wait' check (status in ('wait', 'ok', 'no')),
  created_at timestamptz not null default now(),
  decided_at timestamptz,
  check (from_code <> to_code)
);
-- у друга может быть только один пригласивший (ожидающий или подтверждённый)
create unique index if not exists refs_to_active on public.refs (to_code) where status in ('wait', 'ok');
create index if not exists refs_from_idx on public.refs (from_code);
alter table public.refs enable row level security;
-- консультант видит приглашения своих студентов и может удалить ошибочное; студенты работают только через функции ниже
grant select, delete on public.refs to authenticated;
drop policy if exists refs_owner_read on public.refs;
create policy refs_owner_read on public.refs for select to authenticated using (owner = auth.uid());
drop policy if exists refs_owner_del on public.refs;
create policy refs_owner_del on public.refs for delete to authenticated using (owner = auth.uid());

-- «Код для друзей»: 6 знаков, по нему нельзя войти в чужой кабинет
create or replace function public.ref_code(p_owner uuid, p_scode text) returns text
language sql immutable as $$ select upper(substr(md5(p_owner::text || ':' || p_scode), 1, 6)) $$;

-- «Мария О.» — имя и первая буква фамилии
create or replace function public.ref_short(p_owner uuid, p_scode text) returns text
language sql stable security definer set search_path = public as $$
  select trim(split_part(s.name, ' ', 2) || ' ' || left(split_part(s.name, ' ', 1), 1) || '.')
  from public.students s where s.user_id = p_owner and s.scode = p_scode order by s.created desc nulls last limit 1
$$;
revoke all on function public.ref_short(uuid, text) from public;

-- Что видит студент в «Реферальной программе»
create or replace function public.student_ref(p_code text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare c text := upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g')); o uuid; n int; items jsonb := '[]'::jsonb;
begin
  if length(c) < 8 then return null; end if;
  select user_id into o from public.students where scode = c order by created desc nulls last limit 1;
  if o is null then return null; end if;
  if exists (select 1 from public.students where user_id = o and scode = c and ref_mg) then
    items := items || jsonb_build_array(jsonb_build_object('p', 5, 't', 'по рекомендации от Марии Галкиной'));
  end if;
  select count(*) into n from public.refs where from_code = c and owner = o and status = 'ok';
  if n >= 3 then items := items || jsonb_build_array(jsonb_build_object('p', (n / 3) * 5, 't', 'пригласили ' || n || ' ' || case when n % 10 = 1 and n % 100 <> 11 then 'друга' else 'друзей' end)); end if;
  return jsonb_build_object(
    'code', public.ref_code(o, c),
    'disc', (select coalesce(sum((x->>'p')::int), 0) from jsonb_array_elements(items) x),
    'items', items,
    'okn', n,
    'out', coalesce((select jsonb_agg(jsonb_build_object('name', public.ref_short(o, r.to_code), 'status', r.status) order by r.created_at desc)
             from public.refs r where r.from_code = c and r.owner = o), '[]'::jsonb),
    'in', (select jsonb_build_object('id', r.id, 'name', public.ref_short(o, r.from_code), 'status', r.status)
             from public.refs r where r.to_code = c and r.owner = o and r.status in ('wait', 'ok') limit 1)
  );
end $$;
revoke all on function public.student_ref(text) from public;
grant execute on function public.student_ref(text) to anon, authenticated;

-- «Пригласить друга»: студент вводит код друга
create or replace function public.ref_invite(p_code text, p_friend text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare c text := upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));
        f text := upper(regexp_replace(coalesce(p_friend, ''), '[^A-Za-z0-9]', '', 'g')); o uuid; t text;
begin
  if length(c) < 8 then return jsonb_build_object('err', 'Войдите в кабинет заново'); end if;
  select user_id into o from public.students where scode = c order by created desc nulls last limit 1;
  if o is null then return jsonb_build_object('err', 'Войдите в кабинет заново'); end if;
  if length(f) <> 6 then return jsonb_build_object('err', 'В коде друга 6 знаков'); end if;
  select s.scode into t from public.students s where s.user_id = o and s.scode is not null and public.ref_code(o, s.scode) = f limit 1;
  if t is null then return jsonb_build_object('err', 'Такой код не найден. Проверьте его у друга'); end if;
  if t = c then return jsonb_build_object('err', 'Это ваш собственный код'); end if;
  if exists (select 1 from public.refs where to_code = t and status in ('wait', 'ok')) then
    return jsonb_build_object('err', 'Этого друга уже пригласили'); end if;
  if (select count(*) from public.refs where from_code = c and status = 'wait') >= 10 then
    return jsonb_build_object('err', 'Дождитесь, пока друзья подтвердят прошлые приглашения'); end if;
  insert into public.refs (owner, from_code, to_code) values (o, c, t);
  return jsonb_build_object('ok', true, 'name', public.ref_short(o, t));
end $$;
revoke all on function public.ref_invite(text, text) from public;
grant execute on function public.ref_invite(text, text) to anon, authenticated;

-- Друг подтверждает или отклоняет приглашение у себя в кабинете
create or replace function public.ref_answer(p_code text, p_id bigint, p_ok boolean) returns jsonb
language plpgsql security definer set search_path = public as $$
declare c text := upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));
begin
  update public.refs set status = case when p_ok then 'ok' else 'no' end, decided_at = now()
   where id = p_id and to_code = c and status = 'wait' and length(c) >= 8;
  if not found then return jsonb_build_object('err', 'Приглашение не найдено'); end if;
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.ref_answer(text, bigint, boolean) from public;
grant execute on function public.ref_answer(text, bigint, boolean) to anon, authenticated;
