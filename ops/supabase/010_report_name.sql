-- Study Buddy v2.27: optional "your name" on question reports + reports for TNPSC / GS questions.
-- Applied to Supabase project cambridge-academy as migration learning_buddy_report_name. Only lb_* objects.

-- 1) Optional nickname typed by the reporter (shown only in the admin console).
alter table public.lb_reports add column if not exists nick text check (char_length(nick) <= 40);
grant insert (nick) on public.lb_reports to anon, authenticated;

-- 2) Allow TNPSC (tn-g4-2019-68) and GS (gs-g4-2025-101) question ids as well as school ids (6-123).
alter table public.lb_reports drop constraint if exists lb_reports_qid_check;
alter table public.lb_reports add constraint lb_reports_qid_check
  check (qid ~ '^[0-9]{1,2}-[0-9]{1,5}$' or qid ~ '^(tn|gs)-[a-z0-9]{1,6}-[0-9]{4}-[0-9]{1,4}$');

-- 3) Admin queue also returns the nickname.
create or replace function public.lb_admin_queue() returns json language plpgsql stable security definer set search_path to '' as $$
declare r json;
begin
  if not public.lb_is_admin() then raise exception 'not admin'; end if;
  select json_build_object(
    'reports',(select coalesce(json_agg(x),'[]') from (select id,qid,kind,note,nick,app_v,status,reply,created_at from public.lb_reports order by id desc limit 60) x),
    'uploads',(select coalesce(json_agg(x),'[]') from (select id,std,subject,status,added,reply,created_at from public.lb_uploads order by id desc limit 30) x)) into r;
  return r;
end $$;
