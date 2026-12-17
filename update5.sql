-- Кабинет студента: код доступа, дата смены статуса и функция, которая по коду отдаёт студенту только его этап.
-- Выполните целиком в Supabase: SQL Editor → New query → вставить → Run. Повторный запуск безопасен.

alter table public.students add column if not exists scode text;
alter table public.students add column if not exists scode_pay boolean not null default true;
alter table public.students add column if not exists st_since timestamptz not null default now();
create unique index if not exists students_scode_key on public.students (scode) where scode is not null;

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

-- Что видит студент по коду. Отдаёт только: фамилию и имя, тип работы, этап, даты и (если разрешено) оплату.
-- Контакты, заметки, тема, руководитель, правки и другие студенты не отдаются никогда.
create or replace function public.student_card(p_code text) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'name', trim(split_part(s.name, ' ', 1) || ' ' || split_part(s.name, ' ', 2)),
    'kind', s.kind,
    'kind_name', (select x->>'name' from jsonb_array_elements(coalesce(st.data->'kinds', '[]'::jsonb)) x where x->>'id' = s.kind limit 1),
    'status', s.status,
    'since', s.st_since,
    'statuses', (select jsonb_agg(jsonb_build_object('id', x->>'id', 'name', x->>'name')) from jsonb_array_elements(coalesce(st.data->'statuses', '[]'::jsonb)) x),
    'stud', st.data->'stud',
    'pay', case when s.scode_pay and s.price > 0 then jsonb_build_object(
        'price', s.price,
        'paid', (select coalesce(sum((p->>'sum')::numeric), 0) from jsonb_array_elements(s.payments) p),
        'next', (select min(x->>'d') from jsonb_array_elements(coalesce(s.steps, '[]'::jsonb)) x where (x->>'pay')::boolean and not coalesce((x->>'done')::boolean, false) and coalesce(x->>'d', '') <> '')
      ) end
  )
  from public.students s
  left join public.settings st on st.user_id = s.user_id
  where s.scode is not null
    and s.scode = upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'))
  limit 1
$$;
revoke all on function public.student_card(text) from public;
grant execute on function public.student_card(text) to anon, authenticated;
