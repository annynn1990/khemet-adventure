-- 凱麥特大陸：Supabase Postgres schema
-- 1) Supabase Dashboard → Authentication → Sign In / Providers → enable Anonymous sign-ins.
-- 2) SQL Editor → New query → paste and run this file.
-- 3) Project Settings → API: copy Project URL and anon/public key to .env.

create extension if not exists pgcrypto;

create table if not exists public.game_rooms (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^KMT-[A-F0-9]{6}$'),
  title text not null default '凱麥特大陸冒險',
  host_id uuid not null references auth.users(id) on delete cascade,
  game_day integer not null default 1 check (game_day >= 1),
  time_of_day text not null default '上午行動',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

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

create table if not exists public.game_events (
  id bigint generated always as identity primary key,
  room_id uuid not null references public.game_rooms(id) on delete cascade,
  player_id uuid references public.game_players(id) on delete set null,
  event_type text not null default 'journal',
  message text not null check (char_length(message) <= 1000),
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists game_players_room_idx on public.game_players(room_id);
create index if not exists game_events_room_created_idx on public.game_events(room_id, created_at desc);

-- Explicit API-role grants; RLS policies below still govern every row.
grant select, insert, update on public.game_rooms to authenticated;
grant select, insert, update, delete on public.game_players to authenticated;
grant select, insert on public.game_events to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- SECURITY DEFINER avoids recursive RLS when checking whether a visitor joined a room.
create or replace function public.is_game_room_member(target_room uuid)
returns boolean
language sql
stable
security definer
set search_path = public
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
create policy "rooms readable by authenticated guests"
  on public.game_rooms for select to authenticated using (true);

drop policy if exists "a guest creates a room as its host" on public.game_rooms;
create policy "a guest creates a room as its host"
  on public.game_rooms for insert to authenticated
  with check (host_id = auth.uid());

drop policy if exists "only host updates room clock" on public.game_rooms;
create policy "only host updates room clock"
  on public.game_rooms for update to authenticated
  using (host_id = auth.uid())
  with check (host_id = auth.uid());

drop policy if exists "room members read player cards" on public.game_players;
create policy "room members read player cards"
  on public.game_players for select to authenticated
  using (public.is_game_room_member(room_id) or owner_id = auth.uid());

drop policy if exists "guest joins a room with own identity" on public.game_players;
create policy "guest joins a room with own identity"
  on public.game_players for insert to authenticated
  with check (
    owner_id = auth.uid()
    and exists (select 1 from public.game_rooms r where r.id = room_id)
  );

drop policy if exists "players edit only their own card" on public.game_players;
create policy "players edit only their own card"
  on public.game_players for update to authenticated
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

drop policy if exists "players leave their own card" on public.game_players;
create policy "players leave their own card"
  on public.game_players for delete to authenticated
  using (owner_id = auth.uid());

drop policy if exists "room members read adventure events" on public.game_events;
create policy "room members read adventure events"
  on public.game_events for select to authenticated
  using (public.is_game_room_member(room_id));

drop policy if exists "players add their own room events" on public.game_events;
create policy "players add their own room events"
  on public.game_events for insert to authenticated
  with check (
    exists (
      select 1 from public.game_players p
      where p.id = player_id
        and p.room_id = room_id
        and p.owner_id = auth.uid()
    )
  );

-- Add the tables to Supabase Realtime only when they are not already published.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'game_rooms'
  ) then
    alter publication supabase_realtime add table public.game_rooms;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'game_players'
  ) then
    alter publication supabase_realtime add table public.game_players;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'game_events'
  ) then
    alter publication supabase_realtime add table public.game_events;
  end if;
end $$;
