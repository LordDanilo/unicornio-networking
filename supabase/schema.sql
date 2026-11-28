-- Unicornio Networking · base de datos compartida (Supabase)
-- Ejecutar UNA vez en: Supabase → SQL Editor → New query → pegar → Run.

-- Cada celular sube una "foto" de los datos de su participante:
-- participante + personas registradas + respuestas + misiones + logros.
create table if not exists public.participant_snapshots (
  participant_id text primary key,
  name text not null,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- Configuración del evento (una sola fila): revelación de rankings.
create table if not exists public.event_settings (
  id int primary key default 1,
  rankings_revealed boolean not null default false,
  revealed_at timestamptz,
  constraint event_settings_single_row check (id = 1)
);
insert into public.event_settings (id) values (1) on conflict (id) do nothing;

-- Acceso con la clave pública (anon). ALPHA: cualquiera con la URL y la clave
-- pública puede leer y escribir estas tablas. Suficiente para una prueba de evento,
-- no para producción (ahí: Supabase Auth + políticas por usuario).
alter table public.participant_snapshots enable row level security;
alter table public.event_settings enable row level security;

drop policy if exists "snapshots read" on public.participant_snapshots;
drop policy if exists "snapshots insert" on public.participant_snapshots;
drop policy if exists "snapshots update" on public.participant_snapshots;
drop policy if exists "snapshots delete" on public.participant_snapshots;
create policy "snapshots delete" on public.participant_snapshots for delete to anon using (true);
create policy "snapshots read" on public.participant_snapshots for select to anon using (true);
create policy "snapshots insert" on public.participant_snapshots for insert to anon with check (true);
create policy "snapshots update" on public.participant_snapshots for update to anon using (true) with check (true);

drop policy if exists "settings read" on public.event_settings;
drop policy if exists "settings update" on public.event_settings;
create policy "settings read" on public.event_settings for select to anon using (true);
create policy "settings update" on public.event_settings for update to anon using (true) with check (true);
