-- v2.19.0 "வட்டம்" league, part B: the opt-in public league.
-- Only NEW lb_* objects. Tables are closed (RLS on, no grants); everything goes through the functions below.
-- Names are never free text: the learner picks a flower/bird from the app's fixed list (index 0..39) and the
-- server adds a number (100..999), e.g. "மல்லிகை #482". Others see only that name, weekly pulli, streak, 🌸.
-- Groups: up to 20 people, made per week from people with similar pulli LAST week (5 bands). A learner gets a group
-- the first time they open the board in a week (also mid-week), so groups hold only people who are active that week.

create table public.lb_pub(
  uid uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  nm int not null check (nm between 0 and 39),
  num int not null check (num between 100 and 999),
  joined_at timestamptz not null default now(),
  unique(nm, num));
create table public.lb_pub_grp(
  wk text not null check (wk ~ '^\d{4}-W\d{2}$'),
  uid uuid not null references auth.users(id) on delete cascade,
  band int not null check (band between 0 and 4),
  grp int not null check (grp >= 1),
  at timestamptz not null default now(),
  primary key(wk, uid));
create index lb_pub_grp_g on public.lb_pub_grp(wk, band, grp);

alter table public.lb_pub enable row level security;
alter table public.lb_pub_grp enable row level security;
revoke all on public.lb_pub, public.lb_pub_grp from anon, authenticated;

-- pulli → band: <60, 60–199, 200–499, 500–999, 1000+
create or replace function public.lb_pub_band(p int) returns int language sql immutable set search_path = '' as $$
  select case when coalesce(p, 0) >= 1000 then 4 when p >= 500 then 3 when p >= 200 then 2 when p >= 60 then 1 else 0 end;
$$;

-- give the caller a group for this week if they have none yet (called by the board)
create or replace function public.lb_pub_assign(p_uid uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare w text := public.lb_wk(0); b int; g int;
begin
  if exists(select 1 from public.lb_pub_grp where wk = w and uid = p_uid) then return; end if;
  b := public.lb_pub_band((select pulli from public.lb_league where uid = p_uid and wk = public.lb_wk(-1)));
  perform pg_advisory_xact_lock(hashtext('lb_pub/' || w || '/' || b));
  if exists(select 1 from public.lb_pub_grp where wk = w and uid = p_uid) then return; end if;
  select x.grp into g from public.lb_pub_grp x where x.wk = w and x.band = b
    group by x.grp having count(*) < 20 order by x.grp limit 1;
  if g is null then
    select coalesce(max(x.grp), 0) + 1 into g from public.lb_pub_grp x where x.wk = w and x.band = b; end if;
  insert into public.lb_pub_grp(wk, uid, band, grp) values (w, p_uid, b, g);
end $$;

-- join (or change the picked name); the number stays if that name+number is free, else a new free number
create or replace function public.lb_pub_join(p_nm int) returns json
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); n int; old int; tries int := 0;
begin
  if me is null then raise exception 'sign in' using errcode = '42501'; end if;
  if p_nm is null or p_nm not between 0 and 39 then raise exception 'name needed' using errcode = '22023'; end if;
  select num into old from public.lb_pub where uid = me;
  if old is not null and not exists(select 1 from public.lb_pub where nm = p_nm and num = old and uid <> me) then
    update public.lb_pub set nm = p_nm where uid = me;
    return json_build_object('nm', p_nm, 'num', old); end if;
  loop
    n := 100 + floor(random() * 900)::int; tries := tries + 1;
    begin
      insert into public.lb_pub(uid, nm, num) values (me, p_nm, n)
        on conflict (uid) do update set nm = excluded.nm, num = excluded.num;
      exit;
    exception when unique_violation then if tries > 30 then raise exception 'name full' using errcode = 'P0001'; end if;
    end;
  end loop;
  return json_build_object('nm', p_nm, 'num', n);
end $$;

-- leave: no longer listed; this week's group seat is freed. Weekly pulli rows (lb_league) stay for circles.
create or replace function public.lb_pub_leave() returns void
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.lb_pub_grp where uid = auth.uid() and wk = public.lb_wk(0);
  delete from public.lb_pub where uid = auth.uid();
end $$;

-- the caller's public group this week (null if not in the public league). Members' uids are never returned.
-- fl = was in the top 3 (pulli > 0) of their own group last week. pband = the caller's band last week (null if none).
create or replace function public.lb_pub_board() returns json
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); w0 text := public.lb_wk(0); w1 text := public.lb_wk(-1); r public.lb_pub_grp; pb int; res json;
begin
  if me is null or not exists(select 1 from public.lb_pub where uid = me) then return null; end if;
  perform public.lb_pub_assign(me);
  select * into r from public.lb_pub_grp where wk = w0 and uid = me;
  select band into pb from public.lb_pub_grp where wk = w1 and uid = me;
  with last as (   -- last week's top 3 of every group
    select g.uid from (select x.uid, rank() over (partition by x.band, x.grp order by coalesce(l.pulli, 0) desc) rk, coalesce(l.pulli, 0) p
      from public.lb_pub_grp x left join public.lb_league l on l.uid = x.uid and l.wk = w1 where x.wk = w1) g
    where g.rk <= 3 and g.p > 0),
  s as (select x.uid, p.nm, p.num, coalesce(l0.pulli, 0) pl, coalesce(l0.streak, l1.streak, 0) st
    from public.lb_pub_grp x join public.lb_pub p on p.uid = x.uid
    left join public.lb_league l0 on l0.uid = x.uid and l0.wk = w0
    left join public.lb_league l1 on l1.uid = x.uid and l1.wk = w1
    where x.wk = w0 and x.band = r.band and x.grp = r.grp)
  select json_build_object('wk', w0, 'band', r.band, 'pband', pb,
    'mem', coalesce(json_agg(json_build_object('me', s.uid = me, 'nm', s.nm, 'num', s.num, 'p', s.pl, 'st', s.st,
      'fl', exists(select 1 from last where last.uid = s.uid)) order by s.pl desc, s.num), '[]'::json))
  into res from s;
  return res;
end $$;

revoke all on function public.lb_pub_band(int), public.lb_pub_assign(uuid), public.lb_pub_join(int),
  public.lb_pub_leave(), public.lb_pub_board() from public, anon, authenticated;
grant execute on function public.lb_pub_join(int), public.lb_pub_leave(), public.lb_pub_board() to authenticated;
