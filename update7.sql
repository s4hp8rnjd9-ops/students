-- Комментарий для студента: вы пишете его в карточке («Кабинет студента»), студент видит у себя в кабинете.
-- Выполните целиком в Supabase: SQL Editor → New query → вставить → Run. Повторный запуск безопасен.
-- Нужен update5.sql (кабинет студента), он должен быть запущен раньше.

alter table public.students add column if not exists smsg text not null default '';

create or replace function public.student_card(p_code text) returns jsonb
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
        'msg', nullif(trim(coalesce(w.smsg, '')), ''),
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
