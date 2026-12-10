-- Study Buddy: question reports + question-bank uploads (replaces public GitHub issues).
-- Applied to Supabase project cambridge-academy (gsszlmvuxmdpunyidgpk) as migration learning_buddy_reports_uploads.
-- Only NEW lb_* objects; nothing else in the project is touched.

-- 1) Question reports: anyone may send (no sign-in needed); signed-in users can read their own.
create table public.lb_reports(
  id bigint generated always as identity primary key,
  user_id uuid default auth.uid() references auth.users(id) on delete set null,
  qid text not null check (qid ~ '^[0-9]{1,2}-[0-9]{1,5}$'),
  kind text not null check (kind in ('repA','repQ','repO')),
  note text not null default '' check (char_length(note) <= 300),
  app_v text check (char_length(app_v) <= 12),
  status text not null default 'open' check (status in ('open','fixed','rejected','needs-check')),
  reply text check (char_length(reply) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now());
create index lb_reports_user on public.lb_reports(user_id);
create index lb_reports_open on public.lb_reports(status) where status in ('open','needs-check');
alter table public.lb_reports enable row level security;
revoke all on public.lb_reports from anon, authenticated;
grant insert (qid, kind, note, app_v) on public.lb_reports to anon, authenticated;
grant select on public.lb_reports to authenticated;
create policy lb_reports_insert_anon on public.lb_reports for insert to anon with check (user_id is null);
create policy lb_reports_insert_auth on public.lb_reports for insert to authenticated with check (user_id = (select auth.uid()));
create policy lb_reports_select_own on public.lb_reports for select to authenticated using (user_id = (select auth.uid()));

-- 2) Uploads: signed-in users only; files live in the private bucket under <user id>/...
create table public.lb_uploads(
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  std int not null check (std between 0 and 12),
  subject text not null check (char_length(subject) between 1 and 60),
  note text not null default '' check (char_length(note) <= 200),
  files jsonb not null check (jsonb_typeof(files) = 'array' and jsonb_array_length(files) between 1 and 10),
  app_v text check (char_length(app_v) <= 12),
  status text not null default 'new' check (status in ('new','processing','added','needs-help','rejected')),
  added int not null default 0,
  reply text check (char_length(reply) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now());
create index lb_uploads_user on public.lb_uploads(user_id);
create index lb_uploads_todo on public.lb_uploads(status) where status in ('new','processing');
alter table public.lb_uploads enable row level security;
revoke all on public.lb_uploads from anon, authenticated;
grant insert (std, subject, note, files, app_v) on public.lb_uploads to authenticated;
grant select on public.lb_uploads to authenticated;
create policy lb_uploads_insert_own on public.lb_uploads for insert to authenticated
  with check (user_id = (select auth.uid())
    and not exists (select 1 from jsonb_array_elements_text(files) f where f not like (select auth.uid())::text || '/%' or f like '%..%'));
create policy lb_uploads_select_own on public.lb_uploads for select to authenticated using (user_id = (select auth.uid()));

-- 3) Abuse limits (reports: 30/hour per signed-in user and 300/hour overall from anonymous; uploads: 10/day per user).
create or replace function public.lb_limits() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_table_name = 'lb_reports' then
    if new.user_id is null and (select count(*) from public.lb_reports where user_id is null and created_at > now() - interval '1 hour') >= 300 then
      raise exception 'too many reports, try later'; end if;
    if new.user_id is not null and (select count(*) from public.lb_reports where user_id = new.user_id and created_at > now() - interval '1 hour') >= 30 then
      raise exception 'too many reports, try later'; end if;
  else
    if (select count(*) from public.lb_uploads where user_id = new.user_id and created_at > now() - interval '1 day') >= 10 then
      raise exception 'too many uploads today'; end if;
  end if;
  return new;
end $$;
revoke execute on function public.lb_limits() from public, anon, authenticated;
create trigger lb_reports_limit before insert on public.lb_reports for each row execute function public.lb_limits();
create trigger lb_uploads_limit before insert on public.lb_uploads for each row execute function public.lb_limits();

create or replace function public.lb_touch() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end $$;
revoke execute on function public.lb_touch() from public, anon, authenticated;
create trigger lb_reports_touch before update on public.lb_reports for each row execute function public.lb_touch();
create trigger lb_uploads_touch before update on public.lb_uploads for each row execute function public.lb_touch();

-- 4) Private file bucket: 30 MB per file, PDF / PNG / JPEG / WEBP only; users write and read only their own folder.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('lb-uploads', 'lb-uploads', false, 31457280, array['application/pdf','image/png','image/jpeg','image/webp']);
create policy lb_uploads_files_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'lb-uploads' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy lb_uploads_files_select on storage.objects for select to authenticated
  using (bucket_id = 'lb-uploads' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- 5) One-time tokens for the owner's daily job to get short-lived download links (edge function lb-files).
create table public.lb_job_tokens(token text primary key check (char_length(token) >= 32), expires_at timestamptz not null);
alter table public.lb_job_tokens enable row level security;   -- no policies: only the service role / database owner can use it
revoke all on public.lb_job_tokens from anon, authenticated;
