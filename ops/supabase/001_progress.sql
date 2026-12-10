-- Applied to Supabase project cambridge-academy (gsszlmvuxmdpunyidgpk) on 2026-12-10 as migration learning_buddy_cloud_backup.
-- Cloud backup for Learning Buddy. One row per user (the whole app state as JSON),
-- plus a daily snapshot history (last 30 days), so even a bad sync can be rolled back.
create table if not exists public.lb_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null,
  app_v text,
  updated_at timestamptz not null default now()
);
create table if not exists public.lb_progress_snapshots (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  data jsonb not null,
  saved_at timestamptz not null default now(),
  primary key (user_id, day)
);
alter table public.lb_progress enable row level security;
alter table public.lb_progress_snapshots enable row level security;
-- Each user can only see and change their own row.
create policy "own progress select" on public.lb_progress for select to authenticated using ((select auth.uid()) = user_id);
create policy "own progress insert" on public.lb_progress for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "own progress update" on public.lb_progress for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own snapshots select" on public.lb_progress_snapshots for select to authenticated using ((select auth.uid()) = user_id);
-- Keep updated_at fresh and save yesterday's copy as a snapshot (one per day, 30 days kept).
create or replace function public.lb_progress_touch() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.updated_at := now();
  if tg_op = 'UPDATE' then
    insert into public.lb_progress_snapshots(user_id, day, data) values (old.user_id, current_date, old.data)
      on conflict (user_id, day) do nothing;
    delete from public.lb_progress_snapshots where user_id = old.user_id and day < current_date - 30;
  end if;
  return new;
end $$;
revoke execute on function public.lb_progress_touch() from public, anon, authenticated;
drop trigger if exists lb_progress_touch on public.lb_progress;
create trigger lb_progress_touch before insert or update on public.lb_progress for each row execute function public.lb_progress_touch();
