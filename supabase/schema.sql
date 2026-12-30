-- 학습용 공개 데모 전용 테이블. 실제 개인정보/업무 데이터는 저장하지 마세요.
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(btrim(title)) between 1 and 100),
  description text not null check (char_length(btrim(description)) between 1 and 1000),
  status text not null default 'todo' check (status in ('todo','doing','done')),
  priority text not null default 'normal' check (priority in ('low','normal','high')),
  due_date date,
  created_at timestamptz not null default now()
);

alter table public.tasks enable row level security;
revoke select, insert, update, delete on public.tasks from anon;
grant select, insert, update, delete on public.tasks to authenticated;
drop policy if exists "demo tasks access" on public.tasks;
drop policy if exists "authenticated tasks access" on public.tasks;
create policy "authenticated tasks access" on public.tasks for all to authenticated using (true) with check (true);
