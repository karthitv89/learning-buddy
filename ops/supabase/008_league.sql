-- v2.18.0 "வட்டம்" league, part A: friend circles + mentor-group boards (weekly game pulli).
-- Only NEW lb_* objects. Tables are closed (RLS on, no grants); everything goes through the functions below.
-- Others ever see only: nickname / student name, weekly pulli, streak, top-3 flower badge.

create table public.lb_league(
  uid uuid not null default auth.uid() references auth.users(id) on delete cascade,
  wk text not null check (wk ~ '^\d{4}-W\d{2}$'),
  pulli int not null default 0 check (pulli between 0 and 3000),
  streak int not null default 0 check (streak between 0 and 3650),
  at timestamptz not null default now(),
  primary key(uid, wk));
create table public.lb_circles(
  id bigint generated always as identity primary key,
  code text not null unique check (code ~ '^[A-HJ-NP-Z2-9]{6}$'),
  name text not null check (char_length(name) between 1 and 40),
  owner uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now());
create table public.lb_circle_members(
  circle_id bigint not null references public.lb_circles(id) on delete cascade,
  uid uuid not null references auth.users(id) on delete cascade,
  nick text not null check (char_length(nick) between 1 and 24),
  joined_at timestamptz not null default now(),
  primary key(circle_id, uid));
create index lb_circle_members_uid on public.lb_circle_members(uid);
create table public.lb_name_reports(
  circle_id bigint not null references public.lb_circles(id) on delete cascade,
  uid uuid not null references auth.users(id) on delete cascade,
  by_uid uuid not null references auth.users(id) on delete cascade,
  at timestamptz not null default now(),
  primary key(circle_id, uid, by_uid));
create table public.lb_circle_tries(
  uid uuid not null references auth.users(id) on delete cascade,
  at timestamptz not null default now());
create index lb_circle_tries_u on public.lb_circle_tries(uid, at);

alter table public.lb_league enable row level security;
alter table public.lb_circles enable row level security;
alter table public.lb_circle_members enable row level security;
alter table public.lb_name_reports enable row level security;
alter table public.lb_circle_tries enable row level security;
revoke all on public.lb_league, public.lb_circles, public.lb_circle_members, public.lb_name_reports, public.lb_circle_tries
  from anon, authenticated;

-- current week in India (ISO week, Monday start), same as the app's mkWk()
create or replace function public.lb_wk(p_off int default 0) returns text language sql stable set search_path = '' as $$
  select to_char((now() at time zone 'Asia/Kolkata') + make_interval(days => 7 * p_off), 'IYYY-"W"IW');
$$;

-- clean a nickname: trim, collapse spaces, no control/markup characters, 1..24 chars
create or replace function public.lb_clean_nick(p text) returns text language sql immutable set search_path = '' as $$
  select nullif(trim(left(regexp_replace(regexp_replace(coalesce(p, ''), '[<>[:cntrl:]]', '', 'g'), '\s+', ' ', 'g'), 24)), '');
$$;

-- the learner's weekly pulli (absolute total for the week) + streak; never goes down, grows ≤600 a call, ≤3000 a week
create or replace function public.lb_league_put(p_wk text, p_pulli int, p_streak int) returns void
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); old int;
begin
  if me is null then raise exception 'sign in' using errcode = '42501'; end if;
  if p_wk not in (public.lb_wk(0), public.lb_wk(-1)) then return; end if;   -- this week, or last week (late sync)
  select pulli into old from public.lb_league where uid = me and wk = p_wk;
  insert into public.lb_league(uid, wk, pulli, streak, at)
  values (me, p_wk, least(greatest(p_pulli, 0), 600, 3000), least(greatest(p_streak, 0), 3650), now())
  on conflict (uid, wk) do update set
    pulli = least(greatest(public.lb_league.pulli, least(greatest(p_pulli, 0), public.lb_league.pulli + 600)), 3000),
    streak = least(greatest(p_streak, 0), 3650), at = now();
end $$;

create or replace function public.lb_code() returns text language plpgsql volatile set search_path = '' as $$
declare a text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; c text := ''; i int;
begin
  for i in 1..6 loop c := c || substr(a, 1 + floor(random() * 32)::int, 1); end loop;
  return c;
end $$;

create or replace function public.lb_circle_create(p_name text, p_nick text) returns json
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); nm text := left(nullif(trim(regexp_replace(coalesce(p_name, ''), '[<>[:cntrl:]]', '', 'g')), ''), 40);
  nk text := public.lb_clean_nick(p_nick); cid bigint; c text; n int := 0;
begin
  if me is null then raise exception 'sign in' using errcode = '42501'; end if;
  if nm is null or nk is null then raise exception 'name needed' using errcode = '22023'; end if;
  if (select count(*) from public.lb_circle_members where uid = me) >= 3 then raise exception 'max 3 circles' using errcode = 'P0001'; end if;
  if (select count(*) from public.lb_circles where owner = me and created_at > now() - interval '1 day') >= 5 then
    raise exception 'too many today' using errcode = 'P0001'; end if;
  loop
    c := public.lb_code(); n := n + 1;
    begin
      insert into public.lb_circles(code, name, owner) values (c, nm, me) returning id into cid; exit;
    exception when unique_violation then if n > 8 then raise; end if;
    end;
  end loop;
  insert into public.lb_circle_members(circle_id, uid, nick) values (cid, me, nk);
  return json_build_object('id', cid, 'code', c);
end $$;

create or replace function public.lb_circle_join(p_code text, p_nick text) returns json
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); nk text := public.lb_clean_nick(p_nick); cid bigint; cn text;
begin
  if me is null then raise exception 'sign in' using errcode = '42501'; end if;
  if nk is null then raise exception 'name needed' using errcode = '22023'; end if;
  if (select count(*) from public.lb_circle_tries where uid = me and at > now() - interval '1 hour') >= 20 then
    raise exception 'too many tries' using errcode = 'P0001'; end if;
  insert into public.lb_circle_tries(uid) values (me);
  select id, name into cid, cn from public.lb_circles where code = upper(trim(p_code));
  if cid is null then raise exception 'no such circle' using errcode = 'P0002'; end if;
  if exists(select 1 from public.lb_circle_members where circle_id = cid and uid = me) then
    return json_build_object('id', cid, 'name', cn); end if;
  if (select count(*) from public.lb_circle_members where uid = me) >= 3 then raise exception 'max 3 circles' using errcode = 'P0001'; end if;
  if (select count(*) from public.lb_circle_members where circle_id = cid) >= 50 then raise exception 'circle full' using errcode = 'P0001'; end if;
  insert into public.lb_circle_members(circle_id, uid, nick) values (cid, me, nk);
  return json_build_object('id', cid, 'name', cn);
end $$;

create or replace function public.lb_circle_leave(p_id bigint) returns void
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); nxt uuid;
begin
  delete from public.lb_circle_members where circle_id = p_id and uid = me;
  if not found then return; end if;
  select uid into nxt from public.lb_circle_members where circle_id = p_id order by joined_at limit 1;
  if nxt is null then delete from public.lb_circles where id = p_id;            -- last one out: circle goes
  else update public.lb_circles set owner = nxt where id = p_id and owner = me; -- owner left: oldest member takes over
  end if;
end $$;

create or replace function public.lb_circle_nick(p_id bigint, p_nick text) returns void
language plpgsql security definer set search_path = '' as $$
declare nk text := public.lb_clean_nick(p_nick);
begin
  if nk is null then raise exception 'name needed' using errcode = '22023'; end if;
  update public.lb_circle_members set nick = nk where circle_id = p_id and uid = auth.uid();
  delete from public.lb_name_reports where circle_id = p_id and uid = auth.uid();
end $$;

-- a member reports another member's nickname; 2 reports reset it to a plain name
create or replace function public.lb_circle_report(p_id bigint, p_seat int) returns void
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); who uuid;
begin
  if not exists(select 1 from public.lb_circle_members where circle_id = p_id and uid = me) then
    raise exception 'not allowed' using errcode = '42501'; end if;
  select uid into who from public.lb_circle_members where circle_id = p_id order by joined_at, uid offset p_seat limit 1;
  if who is null or who = me then return; end if;
  insert into public.lb_name_reports(circle_id, uid, by_uid) values (p_id, who, me) on conflict do nothing;
  if (select count(*) from public.lb_name_reports where circle_id = p_id and uid = who) >= 2 then
    update public.lb_circle_members set nick = 'நண்பர் ' || (p_seat + 1) where circle_id = p_id and uid = who;
    delete from public.lb_name_reports where circle_id = p_id and uid = who;
  end if;
end $$;

-- every board the caller can see this week: own circles + mentor groups (as student or as mentor).
-- Members are listed by seat (join order); a member's uid is never returned. Mentor-group boards list only
-- students who chose to take part (they have a lb_league row for this or last week).
create or replace function public.lb_boards() returns json
language sql stable security definer set search_path = '' as $$
  with me as (select auth.uid() u), w0 as (select public.lb_wk(0) w), w1 as (select public.lb_wk(-1) w),
  cb as (   -- circle boards
    select 'c' || c.id k, c.id, c.name, c.code, (c.owner = (select u from me)) own,
      (select json_agg(json_build_object('seat', s.seat - 1, 'me', s.uid = (select u from me), 'nm', s.nick,
          'p', s.p, 'pp', s.pp, 'st', s.st) order by s.p desc, s.seat)
       from (select m.uid, m.nick, row_number() over (order by m.joined_at, m.uid) seat,
               coalesce(l0.pulli, 0) p, coalesce(l1.pulli, 0) pp, coalesce(l0.streak, l1.streak, 0) st
             from public.lb_circle_members m
             left join public.lb_league l0 on l0.uid = m.uid and l0.wk = (select w from w0)
             left join public.lb_league l1 on l1.uid = m.uid and l1.wk = (select w from w1)
             where m.circle_id = c.id) s) mem
    from public.lb_circles c
    where exists(select 1 from public.lb_circle_members x where x.circle_id = c.id and x.uid = (select u from me))),
  grps as (   -- mentor groups the caller is in (as student) or runs (as mentor)
    select distinct l.mentor_id, coalesce(l.grp, '') g from public.lb_links l
    where (select u from me) in (l.student_id, l.mentor_id)),
  mb as (
    select 'm' || md5(g.mentor_id::text || '/' || g.g) k, null::bigint id,
      coalesce(nullif(g.g, ''), (select max(l.mentor_name) from public.lb_links l where l.mentor_id = g.mentor_id)) name,
      null::text code, (g.mentor_id = (select u from me)) own,
      (select json_agg(json_build_object('seat', s.seat - 1, 'me', s.student_id = (select u from me), 'nm', s.nm,
          'p', s.p, 'pp', s.pp, 'st', s.st) order by s.p desc, s.seat)
       from (select l.student_id, coalesce(l.student_name, 'மாணவர்') nm, row_number() over (order by l.id) seat,
               coalesce(l0.pulli, 0) p, coalesce(l1.pulli, 0) pp, coalesce(l0.streak, l1.streak, 0) st
             from public.lb_links l
             left join public.lb_league l0 on l0.uid = l.student_id and l0.wk = (select w from w0)
             left join public.lb_league l1 on l1.uid = l.student_id and l1.wk = (select w from w1)
             where l.mentor_id = g.mentor_id and coalesce(l.grp, '') = g.g and (l0.uid is not null or l1.uid is not null)) s) mem
    from grps g)
  select json_build_object('wk', (select w from w0), 'boards', coalesce((select json_agg(b) from (
    select k, id, name, code, own, 'c' t, mem from cb union all
    select k, id, name, code, own, 'm' t, mem from mb) b), '[]'::json));
$$;

revoke all on function public.lb_wk(int), public.lb_clean_nick(text), public.lb_code(), public.lb_league_put(text, int, int),
  public.lb_circle_create(text, text), public.lb_circle_join(text, text), public.lb_circle_leave(bigint),
  public.lb_circle_nick(bigint, text), public.lb_circle_report(bigint, int), public.lb_boards() from public, anon;
grant execute on function public.lb_league_put(text, int, int), public.lb_circle_create(text, text),
  public.lb_circle_join(text, text), public.lb_circle_leave(bigint), public.lb_circle_nick(bigint, text),
  public.lb_circle_report(bigint, int), public.lb_boards() to authenticated;
