-- 凱麥特大陸：單一共同世界 Supabase schema
-- 在 Supabase SQL Editor 執行一次。開啟 Authentication 的 Anonymous sign-ins。
create extension if not exists pgcrypto;

create table if not exists public.game_rooms (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code = 'KMT-WORLD'),
  title text not null default '凱麥特大陸共同世界',
  host_id uuid references auth.users(id) on delete set null,
  game_day integer not null default 1 check (game_day >= 1),
  time_of_day text not null default '上午行動',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.game_rooms alter column host_id drop not null;

-- Consolidate any earlier room-based prototype data into the one shared world.
-- Preserve existing player cards and event history by moving their room_id first.
do $
declare
  world_id uuid;
  source_room_id uuid;
begin
  select id into world_id from public.game_rooms where code = 'KMT-WORLD' limit 1;

  if world_id is null then
    select id into world_id from public.game_rooms order by created_at asc limit 1;
    if world_id is not null then
      update public.game_rooms set code = 'KMT-WORLD',
        title = '凱麥特大陸共同世界', host_id = null
      where id = world_id;
    else
      insert into public.game_rooms (code, title, host_id, game_day, time_of_day)
      values ('KMT-WORLD', '凱麥特大陸共同世界', null, 1, '上午行動')
      returning id into world_id;
    end if;
  end if;

  for source_room_id in
    select id from public.game_rooms where id <> world_id
  loop
    update public.game_players set room_id = world_id where room_id = source_room_id;
    update public.game_events set room_id = world_id where room_id = source_room_id;
    delete from public.game_rooms where id = source_room_id;
  end loop;

  update public.game_rooms set code = 'KMT-WORLD',
    title = '凱麥特大陸共同世界', host_id = null
  where id = world_id;
end $;

alter table public.game_rooms drop constraint if exists game_rooms_code_check;
alter table public.game_rooms add constraint game_rooms_code_check check (code = 'KMT-WORLD');

create table if not exists public.game_players (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.game_rooms(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 40),
  role text not null default 'player' check (role in ('gm','player')),
  character jsonb not null default '{}'::jsonb,
  map_col integer not null default 33 check (map_col between 1 and 43),
  map_row integer not null default 53 check (map_row between 1 and 87),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (room_id, owner_id)
);
create index if not exists game_players_room_idx on public.game_players(room_id);

create table if not exists public.game_events (
  id bigint generated always as identity primary key,
  room_id uuid not null references public.game_rooms(id) on delete cascade,
  player_id uuid references public.game_players(id) on delete set null,
  event_type text not null default 'journal',
  message text not null check (char_length(message) <= 1000),
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists game_events_room_created_idx on public.game_events(room_id, created_at desc);

grant select, insert, update on public.game_rooms to authenticated;
grant select, insert, update, delete on public.game_players to authenticated;
grant select, insert on public.game_events to authenticated;
grant usage, select on all sequences in schema public to authenticated;

create or replace function public.is_game_room_member(target_room uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.game_players
    where room_id = target_room and owner_id = auth.uid()
  );
$$;
revoke all on function public.is_game_room_member(uuid) from public;
grant execute on function public.is_game_room_member(uuid) to authenticated;

alter table public.game_rooms enable row level security;
alter table public.game_players enable row level security;
alter table public.game_events enable row level security;

drop policy if exists "rooms readable by authenticated guests" on public.game_rooms;
drop policy if exists "a guest creates a room as its host" on public.game_rooms;
drop policy if exists "only host updates room clock" on public.game_rooms;
drop policy if exists "shared world readable by all authenticated players" on public.game_rooms;
drop policy if exists "first player initializes the shared world" on public.game_rooms;
drop policy if exists "all world players advance the shared clock" on public.game_rooms;
create policy "shared world readable by all authenticated players"
  on public.game_rooms for select to authenticated using (code = 'KMT-WORLD');
create policy "first player initializes the shared world"
  on public.game_rooms for insert to authenticated
  with check (code = 'KMT-WORLD' and host_id = auth.uid());
create policy "all world players advance the shared clock"
  on public.game_rooms for update to authenticated
  using (public.is_game_room_member(id))
  with check (code = 'KMT-WORLD');

drop policy if exists "room members read player cards" on public.game_players;
drop policy if exists "guest joins a room with own identity" on public.game_players;
drop policy if exists "players edit only their own card" on public.game_players;
drop policy if exists "players leave their own card" on public.game_players;
create policy "world players read all player cards"
  on public.game_players for select to authenticated
  using (public.is_game_room_member(room_id) or owner_id = auth.uid());
create policy "visitors create only their own player card"
  on public.game_players for insert to authenticated
  with check (owner_id = auth.uid() and role = 'player'
    and exists (select 1 from public.game_rooms r where r.id = room_id and r.code = 'KMT-WORLD'));
create policy "players edit only their own card"
  on public.game_players for update to authenticated
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "players leave their own card"
  on public.game_players for delete to authenticated
  using (owner_id = auth.uid());

drop policy if exists "room members read adventure events" on public.game_events;
drop policy if exists "players add their own room events" on public.game_events;
create policy "world players read adventure events"
  on public.game_events for select to authenticated
  using (public.is_game_room_member(room_id));
create policy "players add their own world events"
  on public.game_events for insert to authenticated
  with check (exists (
    select 1 from public.game_players p
    where p.id = player_id and p.room_id = room_id and p.owner_id = auth.uid()
  ));

do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='game_rooms') then
    alter publication supabase_realtime add table public.game_rooms;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='game_players') then
    alter publication supabase_realtime add table public.game_players;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='game_events') then
    alter publication supabase_realtime add table public.game_events;
  end if;
end $$;
