-- v2.11.0 Sunday Challenge (weekly mock). Applied as migration lb_mock_weekly.
create table public.lb_mock(
  uid uuid not null default auth.uid() references auth.users(id) on delete cascade,
  wk text not null check (wk ~ '^\d{4}-W\d{2}$'),
  score int not null check (score>=0),
  n int not null check (n between 1 and 100 and score<=n),
  secs int not null default 0 check (secs between 0 and 7200),
  at timestamptz not null default now(),
  primary key(uid,wk));
alter table public.lb_mock enable row level security;
create policy lb_mock_own_read on public.lb_mock for select to authenticated using (uid=(select auth.uid()));
create index lb_mock_wk on public.lb_mock(wk,score);
revoke all on public.lb_mock from anon; grant select on public.lb_mock to authenticated;

-- Only "better than N%" (when >=5 took part); never names or a list.
create or replace function public.lb_mock_stats(p_wk text) returns json language sql stable security definer set search_path to '' as $$
  with me as (select score,n from public.lb_mock where uid=auth.uid() and wk=p_wk),
  t as (select count(*)::int c from public.lb_mock where wk=p_wk),
  lo as (select count(*)::int c from public.lb_mock m, me where m.wk=p_wk and m.score<me.score),
  pv as (select score,n from public.lb_mock where uid=auth.uid() and wk<p_wk order by wk desc limit 1)
  select json_build_object('mine',(select score from me),'n',(select n from me),'total',(select c from t),
    'beat',case when (select c from t)>=5 and exists(select 1 from me) then round(100.0*(select c from lo)/greatest((select c from t)-1,1)) end,
    'prev',(select score from pv),'prevN',(select n from pv));
$$;

-- First try of the current IST week only, Sunday 06:00–22:59 IST.
create or replace function public.lb_mock_submit(p_wk text,p_score int,p_n int,p_secs int) returns json language plpgsql security definer set search_path to '' as $$
declare t timestamp := now() at time zone 'Asia/Kolkata';
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if p_wk is distinct from to_char(t,'IYYY"-W"IW') then raise exception 'wrong week'; end if;
  if extract(isodow from t)<>7 or extract(hour from t)<6 or extract(hour from t)>22 then raise exception 'mock closed'; end if;
  insert into public.lb_mock(uid,wk,score,n,secs) values(auth.uid(),p_wk,p_score,p_n,greatest(0,least(coalesce(p_secs,0),7200)))
  on conflict (uid,wk) do nothing;
  return public.lb_mock_stats(p_wk);
end $$;
revoke all on function public.lb_mock_stats(text), public.lb_mock_submit(text,int,int,int) from public, anon;
grant execute on function public.lb_mock_stats(text), public.lb_mock_submit(text,int,int,int) to authenticated;
