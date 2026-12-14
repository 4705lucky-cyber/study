-- STUDY ACHIEVE: run this file in the Supabase SQL Editor.
create table if not exists public.study_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  task_date date not null default current_date,
  subject text not null,
  title text not null,
  minutes integer not null default 20 check (minutes between 1 and 1440),
  completed boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists study_tasks_user_date_idx on public.study_tasks(user_id, task_date);
alter table public.study_tasks enable row level security;
drop policy if exists "Users can read own study tasks" on public.study_tasks;
create policy "Users can read own study tasks" on public.study_tasks for select using (auth.uid() = user_id);
drop policy if exists "Users can insert own study tasks" on public.study_tasks;
create policy "Users can insert own study tasks" on public.study_tasks for insert with check (auth.uid() = user_id);
drop policy if exists "Users can update own study tasks" on public.study_tasks;
create policy "Users can update own study tasks" on public.study_tasks for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Users can delete own study tasks" on public.study_tasks;
create policy "Users can delete own study tasks" on public.study_tasks for delete using (auth.uid() = user_id);

create table if not exists public.study_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  note_date date not null default current_date,
  content text not null default '',
  updated_at timestamptz not null default now(),
  unique(user_id, note_date)
);
alter table public.study_notes enable row level security;
drop policy if exists "Users manage own study notes" on public.study_notes;
create policy "Users manage own study notes" on public.study_notes for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create table if not exists public.study_grades (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subject text not null,
  score integer not null check (score between 0 and 100),
  updated_at timestamptz not null default now(),
  unique(user_id, subject)
);
alter table public.study_grades enable row level security;
drop policy if exists "Users manage own study grades" on public.study_grades;
create policy "Users manage own study grades" on public.study_grades for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
