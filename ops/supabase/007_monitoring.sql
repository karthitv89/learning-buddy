-- v2.13.0 Monitoring + support console.
-- Apps send anonymous error logs / daily pings / "report a problem" messages through lb_log() and lb_ping_dev().
-- Nobody can read logs directly (RLS on, no select policy). Only admins (emails in lb_admins) read them via lb_admin_* functions.
-- The owner's admin email is inserted separately (not stored in this public repo).

create table if not exists public.lb_admins(email text primary key check (email=lower(email)), added timestamptz not null default now());
alter table public.lb_admins enable row level security;
revoke all on public.lb_admins from anon, authenticated;

create table if not exists public.lb_logs(
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  lvl text not null check (lvl in ('error','warn','user','event')),
  kind text not null default 'js' check (length(kind)<=24),
  msg text not null check (length(msg)<=600),
  stack text check (length(stack)<=3000),
  fp text not null check (length(fp)<=64),            -- fingerprint: groups the same problem
  view text check (length(view)<=40),
  app_v text check (length(app_v)<=16),
  ua text check (length(ua)<=80),
  dev text not null check (dev ~ '^[a-z0-9]{8,24}$'),  -- random anonymous device id
  uid uuid default auth.uid(),
  n int not null default 1 check (n between 1 and 1000), -- repeats in the same session
  crumbs jsonb check (pg_column_size(crumbs)<=4000),   -- last actions before the problem
  ctx jsonb check (pg_column_size(ctx)<=2000),
  contact text check (length(contact)<=120));           -- only for lvl='user', if the person wrote one
create index if not exists lb_logs_fp on public.lb_logs(fp,at desc);
create index if not exists lb_logs_at on public.lb_logs(at desc);
create index if not exists lb_logs_dev on public.lb_logs(dev,at desc);
alter table public.lb_logs enable row level security;
revoke all on public.lb_logs from anon, authenticated;

-- one row per problem group: status + notes for the support console / log agent
create table if not exists public.lb_issues(
  fp text primary key check (length(fp)<=64),
  status text not null default 'new' check (status in ('new','investigating','fixed','ignored','needs-owner')),
  note text check (length(note)<=2000),
  fixed_in text check (length(fixed_in)<=16),
  updated timestamptz not null default now());
alter table public.lb_issues enable row level security;
revoke all on public.lb_issues from anon, authenticated;

create table if not exists public.lb_devdays(dev text not null check (dev ~ '^[a-z0-9]{8,24}$'), d date not null default (now() at time zone 'Asia/Kolkata')::date,
  app_v text check (length(app_v)<=16), ua text check (length(ua)<=80), signed boolean not null default false, primary key(dev,d));
alter table public.lb_devdays enable row level security;
revoke all on public.lb_devdays from anon, authenticated;

-- write side (anon + signed-in): batch of up to 20 entries; per-device cap 300 rows/hour
create or replace function public.lb_log(p jsonb) returns int language plpgsql security definer set search_path to '' as $$
declare e jsonb; k int:=0; dv text; recent int;
begin
  if jsonb_typeof(p)<>'array' then raise exception 'bad'; end if;
  for e in select * from jsonb_array_elements(p) limit 20 loop
    dv:=lower(left(coalesce(e->>'dev',''),24));
    if dv !~ '^[a-z0-9]{8,24}$' then continue; end if;
    select count(*) into recent from public.lb_logs where dev=dv and at>now()-interval '1 hour';
    if recent>=300 then continue; end if;
    insert into public.lb_logs(lvl,kind,msg,stack,fp,view,app_v,ua,dev,n,crumbs,ctx,contact)
    values(case when e->>'lvl' in ('error','warn','user','event') then e->>'lvl' else 'error' end,
      left(coalesce(e->>'kind','js'),24),left(coalesce(e->>'msg','?'),600),left(e->>'stack',3000),
      left(coalesce(nullif(e->>'fp',''),md5(coalesce(e->>'msg','?'))),64),left(e->>'view',40),left(e->>'app_v',16),left(e->>'ua',80),dv,
      greatest(1,least(coalesce((e->>'n')::int,1),1000)),
      case when jsonb_typeof(e->'crumbs')='array' and pg_column_size(e->'crumbs')<=4000 then e->'crumbs' end,
      case when jsonb_typeof(e->'ctx')='object' and pg_column_size(e->'ctx')<=2000 then e->'ctx' end,
      case when e->>'lvl'='user' then left(e->>'contact',120) end);
    k:=k+1;
  end loop;
  return k;
end $$;

create or replace function public.lb_ping_dev(p_dev text,p_v text,p_ua text) returns void language sql security definer set search_path to '' as $$
  insert into public.lb_devdays(dev,app_v,ua,signed) select lower(p_dev),left(p_v,16),left(p_ua,80),auth.uid() is not null where lower(p_dev) ~ '^[a-z0-9]{8,24}$'
  on conflict (dev,d) do update set app_v=excluded.app_v,signed=public.lb_devdays.signed or excluded.signed;
$$;

-- admin side
create or replace function public.lb_is_admin() returns boolean language sql stable security definer set search_path to '' as $$
  select exists(select 1 from public.lb_admins where email=lower(coalesce(auth.jwt()->>'email','')));
$$;

create or replace function public.lb_admin_overview(p_days int default 14) returns json language plpgsql stable security definer set search_path to '' as $$
declare r json; dd int:=greatest(1,least(p_days,90));
begin
  if not public.lb_is_admin() then raise exception 'not admin'; end if;
  select json_build_object(
    'errors24',(select coalesce(sum(n),0) from public.lb_logs where lvl='error' and at>now()-interval '24 hours'),
    'devErr24',(select count(distinct dev) from public.lb_logs where lvl='error' and at>now()-interval '24 hours'),
    'userMsgs',(select count(*) from public.lb_logs l where lvl='user' and not exists(select 1 from public.lb_issues i where i.fp=l.fp and i.status in ('fixed','ignored'))),
    'openIssues',(select count(distinct l.fp) from public.lb_logs l left join public.lb_issues i on i.fp=l.fp where l.lvl in ('error','user') and l.at>now()-interval '30 days' and coalesce(i.status,'new') in ('new','investigating','needs-owner')),
    'active1',(select count(*) from public.lb_devdays where d=(now() at time zone 'Asia/Kolkata')::date),
    'active7',(select count(distinct dev) from public.lb_devdays where d>(now() at time zone 'Asia/Kolkata')::date-7),
    'reports',(select count(*) from public.lb_reports where status='open'),
    'uploads',(select count(*) from public.lb_uploads where status in ('new','processing')),
    'days',(select json_agg(x order by x.d) from (select g::date d,
        (select count(*) from public.lb_devdays v where v.d=g::date) act,
        (select coalesce(sum(n),0) from public.lb_logs l where l.lvl='error' and (l.at at time zone 'Asia/Kolkata')::date=g::date) err
        from generate_series((now() at time zone 'Asia/Kolkata')::date-dd+1,(now() at time zone 'Asia/Kolkata')::date,'1 day') g) x),
    'versions',(select json_agg(x) from (select app_v v,count(*) c from public.lb_devdays where d>(now() at time zone 'Asia/Kolkata')::date-7 group by 1 order by 2 desc limit 8) x),
    'browsers',(select json_agg(x) from (select split_part(ua,' ',1) b,count(distinct dev) c from public.lb_devdays where d>(now() at time zone 'Asia/Kolkata')::date-7 group by 1 order by 2 desc limit 6) x)
  ) into r;
  return r;
end $$;

create or replace function public.lb_admin_issues(p_status text default 'open',p_days int default 30) returns json language plpgsql stable security definer set search_path to '' as $$
declare r json;
begin
  if not public.lb_is_admin() then raise exception 'not admin'; end if;
  select coalesce(json_agg(x order by x.last desc),'[]'::json) into r from (
    select l.fp, min(l.lvl) lvl, (array_agg(l.kind order by l.at desc))[1] kind, (array_agg(l.msg order by l.at desc))[1] msg,
      sum(l.n) hits, count(distinct l.dev) devs, min(l.at) first, max(l.at) last,
      array_agg(distinct l.app_v) vers, coalesce(i.status,'new') status, i.note, i.fixed_in
    from public.lb_logs l left join public.lb_issues i on i.fp=l.fp
    where l.lvl in ('error','warn','user') and l.at>now()-make_interval(days=>greatest(1,least(p_days,365)))
    group by l.fp,i.status,i.note,i.fixed_in
    having p_status='all' or (p_status='open' and coalesce(i.status,'new') in ('new','investigating','needs-owner')) or coalesce(i.status,'new')=p_status
    limit 200) x;
  return r;
end $$;

create or replace function public.lb_admin_events(p_fp text,p_limit int default 30) returns json language plpgsql stable security definer set search_path to '' as $$
declare r json;
begin
  if not public.lb_is_admin() then raise exception 'not admin'; end if;
  select coalesce(json_agg(x),'[]'::json) into r from (select id,at,lvl,kind,msg,stack,view,app_v,ua,dev,uid is not null signed,n,crumbs,ctx,contact
    from public.lb_logs where fp=p_fp order by at desc limit greatest(1,least(p_limit,200))) x;
  return r;
end $$;

create or replace function public.lb_admin_device(p_dev text) returns json language plpgsql stable security definer set search_path to '' as $$
declare r json;
begin
  if not public.lb_is_admin() then raise exception 'not admin'; end if;
  select json_build_object('days',(select json_agg(x order by x.d desc) from (select d,app_v,ua,signed from public.lb_devdays where dev=p_dev order by d desc limit 60) x),
    'logs',(select json_agg(x) from (select at,lvl,kind,msg,view,app_v,n from public.lb_logs where dev=p_dev order by at desc limit 100) x)) into r;
  return r;
end $$;

create or replace function public.lb_admin_set(p_fp text,p_status text,p_note text default null,p_fixed_in text default null) returns void language plpgsql security definer set search_path to '' as $$
begin
  if not public.lb_is_admin() then raise exception 'not admin'; end if;
  insert into public.lb_issues(fp,status,note,fixed_in,updated) values(left(p_fp,64),p_status,left(p_note,2000),left(p_fixed_in,16),now())
  on conflict (fp) do update set status=excluded.status,note=coalesce(excluded.note,public.lb_issues.note),fixed_in=coalesce(excluded.fixed_in,public.lb_issues.fixed_in),updated=now();
end $$;

create or replace function public.lb_admin_queue() returns json language plpgsql stable security definer set search_path to '' as $$
declare r json;
begin
  if not public.lb_is_admin() then raise exception 'not admin'; end if;
  select json_build_object(
    'reports',(select coalesce(json_agg(x),'[]') from (select id,qid,kind,note,app_v,status,reply,created_at from public.lb_reports order by id desc limit 60) x),
    'uploads',(select coalesce(json_agg(x),'[]') from (select id,std,subject,status,added,reply,created_at from public.lb_uploads order by id desc limit 30) x)) into r;
  return r;
end $$;

-- old rows: keep 90 days of logs, 180 days of device days
create or replace function public.lb_logs_gc() returns int language sql security definer set search_path to '' as $$
  with a as (delete from public.lb_logs where at<now()-interval '90 days' returning 1),
       b as (delete from public.lb_devdays where d<(now()-interval '180 days')::date returning 1)
  select (select count(*) from a)::int+(select count(*) from b)::int;
$$;

revoke all on function public.lb_log(jsonb),public.lb_ping_dev(text,text,text),public.lb_is_admin(),public.lb_admin_overview(int),public.lb_admin_issues(text,int),
  public.lb_admin_events(text,int),public.lb_admin_device(text),public.lb_admin_set(text,text,text,text),public.lb_admin_queue(),public.lb_logs_gc() from public, anon, authenticated;
grant execute on function public.lb_log(jsonb),public.lb_ping_dev(text,text,text) to anon, authenticated;
grant execute on function public.lb_is_admin(),public.lb_admin_overview(int),public.lb_admin_issues(text,int),public.lb_admin_events(text,int),
  public.lb_admin_device(text),public.lb_admin_set(text,text,text,text),public.lb_admin_queue() to authenticated;
