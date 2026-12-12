-- Store only lesson completion markers after an explicit user choice.
-- Quiz answers and scores are intentionally never persisted.
create table if not exists public.academy_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_slug text not null check (lesson_slug in ('fake-job', 'bank-impersonation', 'delivery-fee')),
  completed_at timestamptz not null default now(),
  consented_at timestamptz not null default now(),
  primary key (user_id, lesson_slug)
);

alter table public.academy_progress enable row level security;
revoke all on public.academy_progress from anon, authenticated;
grant select, insert, update, delete on public.academy_progress to authenticated;
grant all on public.academy_progress to service_role;

create policy "Users read own academy progress"
  on public.academy_progress for select to authenticated
  using (auth.uid() = user_id);
create policy "Users insert own academy progress"
  on public.academy_progress for insert to authenticated
  with check (auth.uid() = user_id);
create policy "Users update own academy progress"
  on public.academy_progress for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
create policy "Users delete own academy progress"
  on public.academy_progress for delete to authenticated
  using (auth.uid() = user_id);

comment on table public.academy_progress is
  'Optional account-owned lesson completion only; no quiz responses or scores. Deleted on user request or account deletion.';
