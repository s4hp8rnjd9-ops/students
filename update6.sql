-- Реферальная программа в кабинете студента.
-- Студент вводит «код для друзей» друга → друг подтверждает у себя → скидка считается сама:
--   +5% пригласившему за каждые 3 друга, которые подтвердили и внесли первую оплату;
--   +5% «по рекомендации» — галочка в карточке студента; общий потолок скидки задаётся в кабинете (по умолчанию 20%).
-- Выполните целиком в Supabase: SQL Editor → New query → вставить → Run. Повторный запуск безопасен.
-- Нужен update5.sql (кабинет студента), он должен быть запущен раньше.

-- галочка «по рекомендации от Марии Галкиной» в карточке студента
alter table public.students add column if not exists ref_mg boolean not null default false;

create table if not exists public.refs (
  id bigserial primary key,
  owner uuid not null,                 -- консультант, у которого оба студента
  from_code text not null,             -- кто пригласил (код кабинета)
  to_code text not null,               -- кого пригласили (код кабинета)
  status text not null default 'wait',   -- wait ждёт · ok подтвердил · no отклонил · exp не ответил за 14 дней · del отменено консультантом
  created_at timestamptz not null default now(),
  decided_at timestamptz,
  check (from_code <> to_code)
);
-- у друга может быть только один пригласивший (ожидающий или подтверждённый)
create unique index if not exists refs_to_active on public.refs (to_code) where status in ('wait', 'ok');
create index if not exists refs_from_idx on public.refs (from_code);
alter table public.refs drop constraint if exists refs_status_check;
alter table public.refs add constraint refs_status_check check (status in ('wait', 'ok', 'no', 'exp', 'del'));
alter table public.refs enable row level security;
-- консультант видит приглашения своих студентов и может отменить ошибочное (кнопка «Отменить» в карточке); студенты работают только через функции ниже
grant select, update, delete on public.refs to authenticated;
drop policy if exists refs_owner_read on public.refs;
create policy refs_owner_read on public.refs for select to authenticated using (owner = auth.uid());
drop policy if exists refs_owner_upd on public.refs;
create policy refs_owner_upd on public.refs for update to authenticated using (owner = auth.uid()) with check (owner = auth.uid());
drop policy if exists refs_owner_del on public.refs;
create policy refs_owner_del on public.refs for delete to authenticated using (owner = auth.uid());

-- «Код для друзей»: 6 знаков, по нему нельзя войти в чужой кабинет
create or replace function public.ref_code(p_owner uuid, p_scode text) returns text
language sql immutable as $$ select upper(substr(md5(p_owner::text || ':' || p_scode), 1, 6)) $$;

-- Включена ли программа: тумблер «Реферальная программа» в меню консультанта
create or replace function public.ref_on(p_owner uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select (data->>'ref')::boolean from public.settings where user_id = p_owner), false)
$$;
revoke all on function public.ref_on(uuid) from public;

-- «Мария О.» — имя и первая буква фамилии
create or replace function public.ref_short(p_owner uuid, p_scode text) returns text
language sql stable security definer set search_path = public as $$
  select trim(split_part(s.name, ' ', 2) || ' ' || left(split_part(s.name, ' ', 1), 1) || '.')
  from public.students s where s.user_id = p_owner and s.scode = p_scode order by s.created desc nulls last limit 1
$$;
revoke all on function public.ref_short(uuid, text) from public;

-- Что видит студент в «Реферальной программе»
-- Друг засчитывается только после его первой оплаты
create or replace function public.ref_paid(p_owner uuid, p_scode text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.students s, jsonb_array_elements(coalesce(s.payments, '[]'::jsonb)) p
                 where s.user_id = p_owner and s.scode = p_scode and coalesce((p->>'sum')::numeric, 0) > 0)
$$;
revoke all on function public.ref_paid(uuid, text) from public;

-- Что видит студент в «Реферальной программе»
create or replace function public.student_ref(p_code text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare c text := upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g')); o uuid; n int; items jsonb := '[]'::jsonb;
        st jsonb; mx int; rec text; tot int;
begin
  if length(c) < 8 then return null; end if;
  select user_id into o from public.students where scode = c order by created desc nulls last limit 1;
  if o is null then return null; end if;
  if not public.ref_on(o) then return null; end if;   -- программа выключена в меню консультанта
  st := coalesce((select data from public.settings where user_id = o), '{}'::jsonb);
  mx := case when coalesce(st->>'refMax', '') ~ '^[0-9]{1,3}$' then (st->>'refMax')::int else 20 end;   -- потолок скидки
  rec := nullif(trim(coalesce(st->>'refRec', '')), '');
  if exists (select 1 from public.students where user_id = o and scode = c and ref_mg) then
    items := items || jsonb_build_array(jsonb_build_object('p', 5, 't', case when rec is null then 'по рекомендации' else 'по рекомендации от ' || rec end));
  end if;
  select count(*) into n from public.refs r where r.from_code = c and r.owner = o and r.status = 'ok' and public.ref_paid(o, r.to_code);
  if n >= 3 then items := items || jsonb_build_array(jsonb_build_object('p', (n / 3) * 5, 't', 'пригласили ' || n || ' ' || case when n % 10 = 1 and n % 100 <> 11 then 'друга' else 'друзей' end)); end if;
  tot := (select coalesce(sum((x->>'p')::int), 0) from jsonb_array_elements(items) x);
  return jsonb_build_object(
    'code', public.ref_code(o, c),
    'disc', least(tot, mx),
    'sum', tot,
    'max', mx,
    'items', items,
    'okn', n,
    'out', coalesce((select jsonb_agg(jsonb_build_object('name', public.ref_short(o, r.to_code),
               'status', case when r.status = 'wait' and r.created_at < now() - interval '14 days' then 'exp'
                              when r.status = 'ok' and not public.ref_paid(o, r.to_code) then 'okw' else r.status end) order by r.created_at desc)
             from public.refs r where r.from_code = c and r.owner = o), '[]'::jsonb),
    'in', (select jsonb_build_object('id', r.id, 'name', public.ref_short(o, r.from_code), 'status', r.status)
             from public.refs r where r.to_code = c and r.owner = o and (r.status = 'ok' or (r.status = 'wait' and r.created_at > now() - interval '14 days')) limit 1)
  );
end $$;
revoke all on function public.student_ref(text) from public;
grant execute on function public.student_ref(text) to anon, authenticated;

-- Неудачные попытки ввести код друга: не больше 10 в час (защита от перебора)
create table if not exists public.ref_tries (code text not null, at timestamptz not null default now());
create index if not exists ref_tries_idx on public.ref_tries (code, at);
alter table public.ref_tries enable row level security;   -- политик нет: читать и писать могут только функции ниже

-- «Пригласить друга»: студент вводит код друга
create or replace function public.ref_invite(p_code text, p_friend text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare c text := upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));
        f text := upper(regexp_replace(coalesce(p_friend, ''), '[^A-Za-z0-9]', '', 'g'));
        o uuid; t text; mine bigint; his bigint; nowms bigint := (extract(epoch from now()) * 1000)::bigint;
begin
  if length(c) < 8 then return jsonb_build_object('err', 'Войдите в кабинет заново'); end if;
  select user_id into o from public.students where scode = c order by created desc nulls last limit 1;
  if o is null then return jsonb_build_object('err', 'Войдите в кабинет заново'); end if;
  if not public.ref_on(o) then return jsonb_build_object('err', 'Реферальная программа сейчас недоступна'); end if;
  -- приглашения без ответа дольше 14 дней сгорают
  update public.refs set status = 'exp', decided_at = now() where owner = o and status = 'wait' and created_at < now() - interval '14 days';
  delete from public.ref_tries where at < now() - interval '1 day';
  if (select count(*) from public.ref_tries where code = c and at > now() - interval '1 hour') >= 10 then
    return jsonb_build_object('err', 'Слишком много неверных попыток. Попробуйте через час'); end if;
  if length(f) <> 6 then return jsonb_build_object('err', 'В коде друга 6 знаков'); end if;
  select s.scode into t from public.students s where s.user_id = o and s.scode is not null and public.ref_code(o, s.scode) = f limit 1;
  if t is null then
    insert into public.ref_tries (code) values (c);
    return jsonb_build_object('err', 'Такой код не найден. Проверьте его у друга'); end if;
  if t = c then return jsonb_build_object('err', 'Это ваш собственный код'); end if;
  -- приглашать можно только тех, кто пришёл позже вас и не раньше чем 30 дней назад
  select min(created) into mine from public.students where user_id = o and scode = c;
  select min(created) into his  from public.students where user_id = o and scode = t;
  if his is null or mine is null or his <= mine or his < nowms - 30::bigint * 86400000 then
    return jsonb_build_object('err', 'Пригласить можно только того, кто начал заниматься позже вас и не больше 30 дней назад'); end if;
  if exists (select 1 from public.refs where owner = o and from_code = t and to_code = c and status in ('wait', 'ok')) then
    return jsonb_build_object('err', 'Этот друг уже пригласил вас — пригласить его в ответ нельзя'); end if;
  if exists (select 1 from public.refs where owner = o and from_code = c and to_code = t and status = 'no') then
    return jsonb_build_object('err', 'Этот друг уже отклонил ваше приглашение'); end if;
  if exists (select 1 from public.refs where owner = o and from_code = c and to_code = t and status = 'del') then
    return jsonb_build_object('err', 'Это приглашение отменено консультантом'); end if;
  if exists (select 1 from public.refs where owner = o and to_code = t and status in ('wait', 'ok')) then
    return jsonb_build_object('err', 'Этого друга уже пригласили'); end if;
  if (select count(*) from public.refs where owner = o and from_code = c and status = 'wait') >= 10 then
    return jsonb_build_object('err', 'Дождитесь, пока друзья подтвердят прошлые приглашения'); end if;
  insert into public.refs (owner, from_code, to_code) values (o, c, t);
  return jsonb_build_object('ok', true, 'name', public.ref_short(o, t));
end $$;
revoke all on function public.ref_invite(text, text) from public;
grant execute on function public.ref_invite(text, text) to anon, authenticated;

-- Следим за студентами: новый код, удаление, совпадение «кодов для друзей»
create or replace function public.ref_students_trg() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'DELETE' then
    -- удалили последнюю работу студента → его приглашения больше не считаются
    if old.scode is not null and not exists (select 1 from public.students where user_id = old.user_id and scode = old.scode) then
      delete from public.refs where owner = old.user_id and (from_code = old.scode or to_code = old.scode);
    end if;
    return old;
  end if;
  if new.scode is not null and new.scode is distinct from old.scode then
    -- у другого студента такой же «код для друзей» → просим сделать код заново
    if exists (select 1 from public.students s where s.user_id = new.user_id and s.scode is not null and s.scode <> new.scode
               and public.ref_code(new.user_id, s.scode) = public.ref_code(new.user_id, new.scode)) then
      raise exception 'REFDUP: код для друзей совпал, сделайте код заново';
    end if;
  end if;
  if tg_op = 'UPDATE' and old.scode is not null and new.scode is not null and old.scode <> new.scode then
    -- «Сделать новый код»: приглашения переезжают на новый код
    update public.refs set from_code = new.scode where owner = new.user_id and from_code = old.scode;
    update public.refs set to_code = new.scode where owner = new.user_id and to_code = old.scode
      and not exists (select 1 from public.refs r2 where r2.to_code = new.scode and r2.status in ('wait', 'ok'));
  end if;
  return new;
end $$;
revoke all on function public.ref_students_trg() from public;
drop trigger if exists ref_students_upd on public.students;
create trigger ref_students_upd before insert or update of scode on public.students
  for each row execute function public.ref_students_trg();
drop trigger if exists ref_students_del on public.students;
create trigger ref_students_del after delete on public.students
  for each row execute function public.ref_students_trg();

-- Друг подтверждает или отклоняет приглашение у себя в кабинете
create or replace function public.ref_answer(p_code text, p_id bigint, p_ok boolean) returns jsonb
language plpgsql security definer set search_path = public as $$
declare c text := upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));
begin
  update public.refs set status = case when p_ok then 'ok' else 'no' end, decided_at = now()
   where id = p_id and to_code = c and status = 'wait' and length(c) >= 8 and public.ref_on(owner)
     and created_at > now() - interval '14 days';
  if not found then return jsonb_build_object('err', 'Приглашение не найдено'); end if;
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.ref_answer(text, bigint, boolean) from public;
grant execute on function public.ref_answer(text, bigint, boolean) to anon, authenticated;
