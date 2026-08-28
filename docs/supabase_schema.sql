-- RouteRaksha Supabase schema.
-- Replaces docs/firestore-schema.md (data model) and firestore.rules
-- (security) in one file, since Postgres defines both table shape and
-- Row Level Security policies together.
--
-- Run this in the Supabase SQL Editor (Database -> SQL Editor) once, on a
-- fresh project.

create extension if not exists postgis;

-- ---------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------

-- users: mirrors Supabase's built-in auth.users, adding a role column.
-- (Supabase already gives you auth.users for free -- this just extends it,
-- same idea as the old Firebase custom-claims role.)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('driver', 'officer', 'admin')),
  name text,
  phone text
);

create table if not exists public.trips (
  id uuid primary key default gen_random_uuid(),
  driver_id uuid not null references auth.users(id),
  vehicle_number text,
  cargo_type text,
  status text not null default 'idle' check (status in ('idle', 'in_transit', 'completed')),
  started_at timestamptz default now()
);

create table if not exists public.gps_pings (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  lat double precision not null,
  lng double precision not null,
  timestamp timestamptz not null default now()
);

create table if not exists public.checkpoints (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  segment_id text not null,
  lat double precision not null,
  lng double precision not null,
  timestamp timestamptz not null default now()
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid references public.trips(id),
  segment_id text not null,
  hazard_type text not null check (hazard_type in ('Pothole', 'Landslide', 'Flood', 'Blocked')),
  note text,
  photo_url text,
  lat double precision not null,
  lng double precision not null,
  timestamp timestamptz not null default now()
);

create table if not exists public.route_segments (
  id text primary key,
  name text not null,
  status text not null default 'open' check (status in ('open', 'risk', 'blocked')),
  blocked_reason text,
  lat double precision,               -- representative point, used by route_suggestion.py
  lng double precision,
  path geography(LineString, 4326),   -- full segment geometry, used by the map
  last_rainfall_mm double precision,
  risk_confidence double precision,
  last_updated timestamptz default now()
);

create table if not exists public.alerts (
  id uuid primary key default gen_random_uuid(),
  text text not null,
  level text not null check (level in ('info', 'warning', 'danger')),
  segment_id text references public.route_segments(id),
  source text check (source in ('model_prediction', 'field_report')),
  report_id uuid references public.reports(id),
  timestamp timestamptz not null default now()
);

create table if not exists public.segment_history (
  segment_id text primary key references public.route_segments(id),
  count integer not null default 0
);

create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id),
  expo_token text not null
);

-- View: exposes route_segments.path as GeoJSON, since the JS client can't
-- parse PostGIS's native geography wire format directly. RouteMap.jsx reads
-- from this view instead of the raw table.
create or replace view public.route_segments_geojson as
select
  id, name, status, blocked_reason, lat, lng,
  last_rainfall_mm, risk_confidence, last_updated,
  st_asgeojson(path)::jsonb as path_geojson
from public.route_segments;

-- ---------------------------------------------------------------------
-- Row Level Security -- equivalent to firestore.rules
-- ---------------------------------------------------------------------

alter table public.trips enable row level security;
alter table public.gps_pings enable row level security;
alter table public.checkpoints enable row level security;
alter table public.reports enable row level security;
alter table public.route_segments enable row level security;
alter table public.alerts enable row level security;
alter table public.segment_history enable row level security;
alter table public.profiles enable row level security;

create or replace function public.current_role() returns text as $$
  select role from public.profiles where id = auth.uid();
$$ language sql stable security definer;

-- trips: a driver can create/update their own trip; admins can read all.
create policy "trips readable by signed-in users" on public.trips
  for select using (auth.role() = 'authenticated');
create policy "drivers create their own trips" on public.trips
  for insert with check (public.current_role() = 'driver' and driver_id = auth.uid());
create policy "drivers and admins update trips" on public.trips
  for update using (public.current_role() in ('driver', 'admin'));

-- gps_pings / checkpoints: same shape as the old trips/{id}/checkpoints subcollection.
create policy "pings readable by signed-in users" on public.gps_pings
  for select using (auth.role() = 'authenticated');
create policy "drivers create pings" on public.gps_pings
  for insert with check (public.current_role() = 'driver');

create policy "checkpoints readable by signed-in users" on public.checkpoints
  for select using (auth.role() = 'authenticated');
create policy "drivers create checkpoints" on public.checkpoints
  for insert with check (public.current_role() = 'driver');

-- reports: drivers and field officers can create; nobody edits/deletes
-- after the fact (preserves an honest audit trail) -- no update/delete
-- policy at all means those operations are denied by default under RLS.
create policy "reports readable by signed-in users" on public.reports
  for select using (auth.role() = 'authenticated');
create policy "drivers and officers create reports" on public.reports
  for insert with check (public.current_role() in ('driver', 'officer'));

-- route_segments / alerts / segment_history: written only by the backend
-- scripts (predict_risk.py, on_report_create.py), which use the
-- service_role key and therefore bypass RLS entirely -- so these tables get
-- a read-only policy for normal signed-in clients and no insert/update
-- policy at all.
create policy "segments readable by signed-in users" on public.route_segments
  for select using (auth.role() = 'authenticated');
create policy "alerts readable by signed-in users" on public.alerts
  for select using (auth.role() = 'authenticated');
create policy "segment history readable by signed-in users" on public.segment_history
  for select using (auth.role() = 'authenticated');

create policy "profiles readable by signed-in users" on public.profiles
  for select using (auth.role() = 'authenticated');

-- ---------------------------------------------------------------------
-- Realtime -- RouteMap.jsx and AlertsFeed.jsx subscribe to these
-- ---------------------------------------------------------------------
alter publication supabase_realtime add table public.route_segments;
alter publication supabase_realtime add table public.alerts;

-- ---------------------------------------------------------------------
-- Storage -- replaces Firebase Storage for report photos
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('report-photos', 'report-photos', true)
on conflict (id) do nothing;
