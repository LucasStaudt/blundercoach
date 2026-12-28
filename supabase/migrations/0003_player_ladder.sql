-- Only the server accesses these tables after validating the Supabase session.
create table public.ladder_members (
  id uuid primary key references auth.users(id) on delete cascade,
  nickname text not null check (nickname ~ '^[A-Za-z0-9_-]{3,16}$'),
  outfit text not null check (outfit in ('street','punk','royal','shadow','star','cadet','varsity','casual')),
  seen bigint not null,
  rating integer not null default 1200,
  games integer not null default 0
);
create unique index ladder_alias on public.ladder_members(lower(nickname));

create table public.live_matches (
  id uuid primary key,
  white uuid not null references public.ladder_members(id) on delete cascade,
  black uuid not null references public.ladder_members(id) on delete cascade,
  check (white <> black),
  status text not null check (status in ('invite','playing','white','black','draw','closed')),
  revision integer not null,
  expires bigint not null,
  game jsonb not null
);
create index live_white on public.live_matches(white,expires);
create index live_black on public.live_matches(black,expires);
alter table public.ladder_members enable row level security;
alter table public.live_matches enable row level security;
revoke all on public.ladder_members, public.live_matches from public, anon, authenticated;
grant select, insert, update, delete on public.ladder_members, public.live_matches to service_role;

-- Serialize competing invitations. Award Elo in the same transaction as the
-- version-checked final move, even if both clients retry the request.
create function public.ladder_match_change() returns trigger
language plpgsql set search_path = '' as $$
declare a int; b int; delta int; score numeric;
begin
  if tg_op='INSERT' then
    perform 1 from public.ladder_members where id in (new.white,new.black) order by id for update;
    if exists(select 1 from public.live_matches
      where expires > extract(epoch from clock_timestamp())*1000 and status in ('invite','playing')
      and (white in (new.white,new.black) or black in (new.white,new.black))) then
      raise exception 'busy';
    end if;
    delete from public.live_matches where expires < extract(epoch from clock_timestamp())*1000;
  elsif old.status='playing' and new.status in ('white','black','draw') then
    select rating into a from public.ladder_members where id=new.white;
    select rating into b from public.ladder_members where id=new.black;
    score := case new.status when 'white' then 1 when 'black' then 0 else 0.5 end;
    delta := round(32*(score-1/(1+power(10::numeric,(b-a)/400.0))));
    update public.ladder_members set games=games+1,
      rating=greatest(0,least(4000,rating+case when id=new.white then delta else -delta end))
      where id in (new.white,new.black);
  end if;
  return new;
end;
$$;
revoke all on function public.ladder_match_change() from public, anon, authenticated;
create trigger ladder_result before insert or update on public.live_matches
for each row execute function public.ladder_match_change();

create view public.player_scores with (security_invoker=true) as
select m.*,case when (p.data #>> '{games,-1,rating}') ~ '^[0-9]{1,4}$'
  then (p.data #>> '{games,-1,rating}')::integer end as play,
  case when m.games>0 then rank() over(order by (m.games>0) desc,m.rating desc) end as place
from public.ladder_members m left join public.progress p on p.user_id=m.id;
revoke all on public.player_scores from public, anon, authenticated;
grant select on public.player_scores to service_role;
