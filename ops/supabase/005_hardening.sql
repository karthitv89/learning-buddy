-- Study Buddy v2.8.1: security hardening after the review (only lb_* objects).
-- 1) Storage can't be filled by one user: uploads ≤ 15 MB/file, ≤ 10 files/day and ≤ 20 unprocessed files per user;
--    upload rows ≤ 2/day; voice notes ≤ 20/day per mentor.
-- 2) Invite codes expire after 48 hours.
-- 3) Voice notes whose mentor link is gone (or older than 180 days) can be found by the nightly job (service role only).

-- how many of MY files are in a bucket (all, or created since p_since); SECURITY DEFINER so storage policies can use it
create or replace function public.lb_my_files(p_bucket text, p_since interval default null) returns integer
language sql stable security definer set search_path = '' as $$
  select count(*)::int from storage.objects o
  where o.bucket_id = p_bucket and (storage.foldername(o.name))[1] = (select auth.uid())::text
    and (p_since is null or o.created_at > now() - p_since)
$$;
revoke all on function public.lb_my_files(text, interval) from public, anon;
grant execute on function public.lb_my_files(text, interval) to authenticated;

update storage.buckets set file_size_limit = 15728640 where id = 'lb-uploads';

drop policy if exists lb_uploads_files_insert on storage.objects;
create policy lb_uploads_files_insert on storage.objects for insert to authenticated with check (
  bucket_id = 'lb-uploads' and (storage.foldername(name))[1] = (select auth.uid())::text
  and public.lb_my_files('lb-uploads', interval '1 day') < 10
  and public.lb_my_files('lb-uploads') < 20
);

drop policy if exists lb_voice_insert on storage.objects;
create policy lb_voice_insert on storage.objects for insert to authenticated with check (
  bucket_id = 'lb-voice'
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}/[0-9]{10,16}-[0-9a-f]{12}\.(webm|m4a|ogg)$'
  and public.lb_linked(((storage.foldername(name))[2])::uuid, (select auth.uid()), true)
  and public.lb_my_files('lb-voice', interval '1 day') < 20
);

create or replace function public.lb_limits() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_table_name = 'lb_reports' then
    if new.user_id is null and (select count(*) from public.lb_reports where user_id is null and created_at > now() - interval '1 hour') >= 300 then
      raise exception 'too many reports, try later'; end if;
    if new.user_id is not null and (select count(*) from public.lb_reports where user_id = new.user_id and created_at > now() - interval '1 hour') >= 30 then
      raise exception 'too many reports, try later'; end if;
  else
    if (select count(*) from public.lb_uploads where user_id = new.user_id and created_at > now() - interval '1 day') >= 2 then
      raise exception 'too many uploads today'; end if;
  end if;
  return new;
end $$;

alter table public.lb_invites alter column expires_at set default now() + interval '48 hours';
update public.lb_invites set expires_at = least(expires_at, created_at + interval '48 hours');

-- voice notes to delete: link gone, or older than 180 days (nightly job via edge function, service role only)
create or replace function public.lb_voice_orphans() returns setof text
language sql stable security definer set search_path = '' as $$
  select o.name from storage.objects o
  where o.bucket_id = 'lb-voice'
    and (o.created_at < now() - interval '180 days'
         or not exists (select 1 from public.lb_links l
                        where l.mentor_id::text = (storage.foldername(o.name))[1]
                          and l.student_id::text = (storage.foldername(o.name))[2]))
  limit 500
$$;
revoke all on function public.lb_voice_orphans() from public, anon, authenticated;
grant execute on function public.lb_voice_orphans() to service_role;
