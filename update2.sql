-- Обновление 2: тип работы и этапы со сроками (отправить версию, правки, защита).
-- Supabase → SQL Editor (Редактор SQL) → вставить → Run (Выполнить). Безопасно запускать повторно.
alter table public.students add column if not exists kind text not null default '';
alter table public.students add column if not exists steps jsonb not null default '[]'::jsonb;
notify pgrst, 'reload schema';
