-- Study Buddy v2.8: mentors. NEW lb_* objects only (project cambridge-academy); RLS on everything.
-- Model: a student creates a one-time invite code -> a mentor (any signed-in user) joins with it -> lb_links row.
--   * The student chooses the mentor's permission: 'view' (results only) or 'msg' (results + messages/tasks/targets).
--   * Either side can end the link (delete). Then the mentor can no longer see anything of the student.
--   * The student's app publishes a small summary (lb_summary); only linked mentors can read it.
--   * Messages (text / voice / reaction / target / task) in lb_msgs; voice files in private bucket lb-voice.

-- ---------- tables ----------
create table public.lb_invites (
  code text primary key check (code ~ '^[A-HJ-NP-Z2-9]{8}$'),
  student_id uuid not null references auth.users(id) on delete cascade,
  student_name text check (char_length(student_name) <= 40),
  perm text not null default 'msg' check (perm in ('view','msg')),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '7 days'
);
create table public.lb_links (
  id bigint generated always as identity primary key,
  student_id uuid not null references auth.users(id) on delete cascade,
  mentor_id uuid not null references auth.users(id) on delete cascade,
  perm text not null default 'msg' check (perm in ('view','msg')),
  student_name text check (char_length(student_name) <= 40),
  mentor_name text check (char_length(mentor_name) <= 40),
  grp text check (char_length(grp) <= 40),
  created_at timestamptz not null default now(),
  unique (student_id, mentor_id),
  check (student_id <> mentor_id)
);
create index lb_links_mentor on public.lb_links(mentor_id);
create table public.lb_summary (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  data jsonb not null check (pg_column_size(data) < 32768),
  updated_at timestamptz not null default now()
);
create table public.lb_msgs (
  id bigint generated always as identity primary key,
  student_id uuid not null references auth.users(id) on delete cascade,
  mentor_id uuid not null references auth.users(id) on delete cascade,
  from_mentor boolean not null,
  kind text not null check (kind in ('text','voice','react','target','task')),
  body jsonb not null check (jsonb_typeof(body) = 'object' and pg_column_size(body) < 4096),
  created_at timestamptz not null default now(),
  seen_at timestamptz
);
create index lb_msgs_pair on public.lb_msgs(student_id, mentor_id, id);
create table public.lb_join_log (
  user_id uuid not null,
  at timestamptz not null default now()
);
create index lb_join_log_u on public.lb_join_log(user_id, at);

alter table public.lb_invites enable row level security;
alter table public.lb_links enable row level security;
alter table public.lb_summary enable row level security;
alter table public.lb_msgs enable row level security;
alter table public.lb_join_log enable row level security;
revoke all on public.lb_invites, public.lb_links, public.lb_summary, public.lb_msgs, public.lb_join_log from anon, authenticated;

-- helper: is there a link student<->mentor (optionally with messaging permission)?
create or replace function public.lb_linked(p_student uuid, p_mentor uuid, p_need_msg boolean default false)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.lb_links l where l.student_id = p_student and l.mentor_id = p_mentor
                 and (not p_need_msg or l.perm = 'msg'))
$$;
revoke all on function public.lb_linked(uuid, uuid, boolean) from public;
grant execute on function public.lb_linked(uuid, uuid, boolean) to authenticated;

-- invites: own rows only (list / cancel); created through lb_invite()
grant select, delete on public.lb_invites to authenticated;
create policy lb_invites_own_select on public.lb_invites for select to authenticated using (student_id = (select auth.uid()));
create policy lb_invites_own_delete on public.lb_invites for delete to authenticated using (student_id = (select auth.uid()));

-- links: both sides can see and end; created / changed only through the functions below
grant select, delete on public.lb_links to authenticated;
create policy lb_links_select on public.lb_links for select to authenticated
  using ((select auth.uid()) in (student_id, mentor_id));
create policy lb_links_delete on public.lb_links for delete to authenticated
  using ((select auth.uid()) in (student_id, mentor_id));

-- summary: owner writes; owner + linked mentors read
grant select, insert, update (data, updated_at) on public.lb_summary to authenticated;
create policy lb_summary_select on public.lb_summary for select to authenticated
  using (user_id = (select auth.uid()) or public.lb_linked(user_id, (select auth.uid())));
create policy lb_summary_insert on public.lb_summary for insert to authenticated with check (user_id = (select auth.uid()));
create policy lb_summary_update on public.lb_summary for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- messages
grant select, insert (student_id, mentor_id, from_mentor, kind, body), update (seen_at), delete on public.lb_msgs to authenticated;
create policy lb_msgs_select on public.lb_msgs for select to authenticated
  using ((select auth.uid()) in (student_id, mentor_id) and public.lb_linked(student_id, mentor_id));
create policy lb_msgs_insert on public.lb_msgs for insert to authenticated with check (
  (from_mentor and mentor_id = (select auth.uid()) and public.lb_linked(student_id, mentor_id, true))
  or (not from_mentor and student_id = (select auth.uid()) and kind in ('text','react') and public.lb_linked(student_id, mentor_id))
);
create policy lb_msgs_seen on public.lb_msgs for update to authenticated
  using ((from_mentor and student_id = (select auth.uid())) or (not from_mentor and mentor_id = (select auth.uid())))
  with check ((from_mentor and student_id = (select auth.uid())) or (not from_mentor and mentor_id = (select auth.uid())));
create policy lb_msgs_delete on public.lb_msgs for delete to authenticated   -- the sender can take a message back
  using ((from_mentor and mentor_id = (select auth.uid())) or (not from_mentor and student_id = (select auth.uid())));

-- limits: 300 messages per sender per day; 20 summary-free checks
create or replace function public.lb_msgs_limit() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.lb_msgs m
       where m.created_at > now() - interval '1 day'
         and ((new.from_mentor and m.from_mentor and m.mentor_id = new.mentor_id)
           or (not new.from_mentor and not m.from_mentor and m.student_id = new.student_id))) >= 300 then
    raise exception 'too many messages today' using errcode = 'P0001';
  end if;
  new.created_at := now(); new.seen_at := null;
  return new;
end $$;
revoke all on function public.lb_msgs_limit() from public, anon, authenticated;
create trigger lb_msgs_limit before insert on public.lb_msgs for each row execute function public.lb_msgs_limit();

create or replace function public.lb_summary_touch() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end $$;
revoke all on function public.lb_summary_touch() from public, anon, authenticated;
create trigger lb_summary_touch before insert or update on public.lb_summary for each row execute function public.lb_summary_touch();

-- when a link ends, its messages go too
create or replace function public.lb_links_cleanup() returns trigger language plpgsql security definer set search_path = '' as $$
begin delete from public.lb_msgs where student_id = old.student_id and mentor_id = old.mentor_id; return old; end $$;
revoke all on function public.lb_links_cleanup() from public, anon, authenticated;
create trigger lb_links_cleanup after delete on public.lb_links for each row execute function public.lb_links_cleanup();

-- ---------- functions the app calls ----------
-- student: new invite code (8 chars, 7 days, single use; at most 10 open codes)
create or replace function public.lb_invite(p_perm text, p_name text) returns text
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); a text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; c text; b bytea; i int;
begin
  if me is null then raise exception 'sign in first' using errcode = '28000'; end if;
  if p_perm not in ('view','msg') then raise exception 'bad permission'; end if;
  delete from public.lb_invites where expires_at < now();
  if (select count(*) from public.lb_invites where student_id = me) >= 10 then raise exception 'too many open invites'; end if;
  loop
    b := uuid_send(gen_random_uuid()); c := '';
    for i in 0..7 loop c := c || substr(a, (get_byte(b, i) % 32) + 1, 1); end loop;
    exit when not exists (select 1 from public.lb_invites where code = c);
  end loop;
  insert into public.lb_invites(code, student_id, student_name, perm) values (c, me, left(nullif(trim(p_name), ''), 40), p_perm);
  return c;
end $$;

-- mentor: join with a code (20 tries per hour)
create or replace function public.lb_join(p_code text, p_name text) returns table(link_id bigint, student_name text, perm text)
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare me uuid := auth.uid(); inv public.lb_invites;
begin
  if me is null then raise exception 'sign in first' using errcode = '28000'; end if;
  if (select count(*) from public.lb_join_log j where j.user_id = me and j.at > now() - interval '1 hour') >= 20 then
    raise exception 'too many tries, wait an hour'; end if;
  insert into public.lb_join_log(user_id) values (me);
  delete from public.lb_join_log j where j.at < now() - interval '1 day';
  select * into inv from public.lb_invites i where i.code = upper(trim(p_code)) and i.expires_at > now();
  if not found then raise exception 'code not valid' using errcode = 'P0002'; end if;
  if inv.student_id = me then raise exception 'this is your own code'; end if;
  delete from public.lb_invites i where i.code = inv.code;
  return query
    insert into public.lb_links as l (student_id, mentor_id, perm, student_name, mentor_name)
    values (inv.student_id, me, inv.perm, inv.student_name, left(nullif(trim(p_name), ''), 40))
    on conflict (student_id, mentor_id) do update set perm = excluded.perm, mentor_name = excluded.mentor_name, student_name = excluded.student_name
    returning l.id, l.student_name, l.perm;
end $$;

-- student: change a mentor's permission
create or replace function public.lb_set_perm(p_link bigint, p_perm text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if p_perm not in ('view','msg') then raise exception 'bad permission'; end if;
  update public.lb_links set perm = p_perm where id = p_link and student_id = auth.uid();
  if not found then raise exception 'not allowed' using errcode = '42501'; end if;
end $$;

-- mentor: put a student into a group (or none)
create or replace function public.lb_set_group(p_link bigint, p_grp text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.lb_links set grp = left(nullif(trim(p_grp), ''), 40) where id = p_link and mentor_id = auth.uid();
  if not found then raise exception 'not allowed' using errcode = '42501'; end if;
end $$;

-- student: show my current name to my mentors
create or replace function public.lb_set_name(p_name text) returns void
language sql security definer set search_path = '' as $$
  update public.lb_links set student_name = left(nullif(trim(p_name), ''), 40) where student_id = auth.uid();
$$;

revoke all on function public.lb_invite(text, text), public.lb_join(text, text), public.lb_set_perm(bigint, text),
  public.lb_set_group(bigint, text), public.lb_set_name(text) from public, anon;
grant execute on function public.lb_invite(text, text), public.lb_join(text, text), public.lb_set_perm(bigint, text),
  public.lb_set_group(bigint, text), public.lb_set_name(text) to authenticated;

-- ---------- voice messages: private bucket, path <mentor id>/<student id>/<random>.<ext>, ≤ 2 MB ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('lb-voice', 'lb-voice', false, 2097152, array['audio/webm','audio/ogg','audio/mp4','audio/mpeg','audio/aac'])
on conflict (id) do nothing;
create policy lb_voice_insert on storage.objects for insert to authenticated with check (
  bucket_id = 'lb-voice'
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and public.lb_linked(((storage.foldername(name))[2])::uuid, (select auth.uid()), true)
);
create policy lb_voice_select on storage.objects for select to authenticated using (
  bucket_id = 'lb-voice' and (
    (storage.foldername(name))[1] = (select auth.uid())::text
    or ((storage.foldername(name))[2] = (select auth.uid())::text
        and public.lb_linked((select auth.uid()), ((storage.foldername(name))[1])::uuid))
  )
);
create policy lb_voice_delete on storage.objects for delete to authenticated using (
  bucket_id = 'lb-voice' and (storage.foldername(name))[1] = (select auth.uid())::text
);

-- follow-up (applied separately): Supabase grants EXECUTE to anon on new public functions by default
revoke execute on function public.lb_linked(uuid, uuid, boolean) from anon;
revoke execute on function public.lb_invite(text, text), public.lb_join(text, text), public.lb_set_perm(bigint, text),
  public.lb_set_group(bigint, text), public.lb_set_name(text) from anon;
