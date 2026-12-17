-- Кабинет студента: код доступа, дата смены статуса и функция, которая по коду отдаёт студенту только его этап.
-- Выполните целиком в Supabase: SQL Editor → New query → вставить → Run. Повторный запуск безопасен.

alter table public.students add column if not exists scode text;
alter table public.students add column if not exists scode_pay boolean not null default true;
alter table public.students add column if not exists st_since timestamptz not null default now();
-- «Что нужно от студента»: галочки, которые вы поменяли в карточке (иначе — автоматически по статусу)
alter table public.students add column if not exists sneed jsonb not null default '{}'::jsonb;
-- один код может быть у нескольких работ одного студента
drop index if exists public.students_scode_key;
create index if not exists students_scode_idx on public.students (scode) where scode is not null;

-- Дата смены статуса ставится сама, когда статус меняется
create or replace function public.students_st_since() returns trigger
language plpgsql as $$
begin
  if tg_op = 'INSERT' or new.status is distinct from old.status then new.st_since = now(); end if;
  return new;
end $$;
drop trigger if exists students_st_since on public.students;
create trigger students_st_since before insert or update on public.students
  for each row execute function public.students_st_since();

-- Что видит студент по коду. Отдаёт только: фамилию и имя, типы работ, этапы, оплату (если разрешено),
-- даты — только если в настройках включено «Показывать студенту даты»,
-- и подпись/ссылку для связи из настроек консультанта. Контакты студента, заметки, тема, руководитель,
-- правки и другие студенты не отдаются никогда.
drop function if exists public.student_card(text);
create function public.student_card(p_code text) returns jsonb
language sql stable security definer set search_path = public as $$
  with k as (select upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g')) as code),
  w as (
    select s.* from public.students s, k
    where length(k.code) >= 8 and s.scode = k.code
  ),
  o as (select user_id, name from w order by created desc nulls last limit 1),
  st as (select x.data from public.settings x, o where x.user_id = o.user_id)
  select case when not exists (select 1 from o) then null else jsonb_build_object(
    'name', (select trim(split_part(name, ' ', 1) || ' ' || split_part(name, ' ', 2)) from o),
    'first', (select split_part(name, ' ', 2) from o),
    'statuses', (select jsonb_agg(jsonb_build_object('id', x->>'id', 'name', x->>'name')) from st, jsonb_array_elements(coalesce(st.data->'statuses', '[]'::jsonb)) x),
    'stud', (select data->'stud' from st),
    'works', (select jsonb_agg(jsonb_build_object(
        'kind', w.kind,
        'kind_name', (select x->>'name' from st, jsonb_array_elements(coalesce(st.data->'kinds', '[]'::jsonb)) x where x->>'id' = w.kind limit 1),
        'status', w.status,
        'since', w.st_since,
        'need', coalesce(w.sneed, '{}'::jsonb),
        'deadline', case when (select data->'stud'->>'dates' from st) = 'true' then w.deadline end,
        'pay', case when w.scode_pay and w.price > 0 then jsonb_build_object(
            'price', w.price,
            'paid', (select coalesce(sum((p->>'sum')::numeric), 0) from jsonb_array_elements(coalesce(w.payments, '[]'::jsonb)) p),
            'next', case when (select data->'stud'->>'dates' from st) = 'true' then (select min(x->>'d') from jsonb_array_elements(coalesce(w.steps, '[]'::jsonb)) x where coalesce((x->>'pay')::boolean, false) and not coalesce((x->>'done')::boolean, false) and coalesce(x->>'d', '') <> '') end
          ) end
      ) order by (w.status = 'done'), w.created desc nulls last)
      from w where w.user_id = (select user_id from o))
  ) end
$$;
revoke all on function public.student_card(text) from public;
grant execute on function public.student_card(text) to anon, authenticated;

-- Новогодний стиль на всём сайте: переключатель в кнопке владельца (корона).
-- Читать может любой посетитель (это просто «вкл/выкл»), менять — только владелец.
create table if not exists public.site_flags (k text primary key, v jsonb, updated_at timestamptz not null default now());
alter table public.site_flags enable row level security;
grant select on public.site_flags to anon, authenticated;
grant insert, update, delete on public.site_flags to authenticated;
drop policy if exists site_flags_read on public.site_flags;
create policy site_flags_read on public.site_flags for select using (true);
drop policy if exists site_flags_owner on public.site_flags;
create policy site_flags_owner on public.site_flags for all to authenticated using (public.is_owner()) with check (public.is_owner());
