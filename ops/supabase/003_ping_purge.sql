-- Study Buddy: keep-awake ping + record of upload files deleted after processing (applied 2026-12-10)
create or replace function public.lb_ping() returns timestamptz
 language sql stable security invoker set search_path = '' as $$ select now() $$;
revoke all on function public.lb_ping() from public;
grant execute on function public.lb_ping() to anon, authenticated;

alter table public.lb_uploads add column if not exists purged_at timestamptz;
