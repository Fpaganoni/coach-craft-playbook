-- =============================================================================
-- Pizarra — Esquema inicial para proyecto Supabase externo propio
-- Ejecutar en: Supabase Dashboard -> SQL Editor -> New Query -> Run
-- =============================================================================

-- 1. Tabla de usuarios habilitados (allowlist con roles admin / coach)
create table if not exists public.allowed_users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  name text not null default '',
  role text not null default 'coach' check (role in ('admin', 'coach')),
  created_at timestamptz not null default now()
);

grant select, insert, update, delete on public.allowed_users to authenticated;
grant all on public.allowed_users to service_role;
alter table public.allowed_users enable row level security;

-- 2. Funciones de seguridad y verificación de acceso
create or replace function public.current_email() returns text
language sql stable as $$
  select lower(coalesce(auth.jwt() ->> 'email', ''))
$$;

create or replace function public.is_allowed() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.allowed_users where lower(email) = public.current_email()
  )
$$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.allowed_users where lower(email) = public.current_email() and role = 'admin'
  )
$$;

create or replace function public.check_email_allowed(_email text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.allowed_users where lower(email) = lower(trim(_email))
  )
$$;

grant execute on function public.check_email_allowed(text) to anon, authenticated;
grant execute on function public.is_allowed() to authenticated;
grant execute on function public.is_admin() to authenticated;

-- Políticas RLS para allowed_users
drop policy if exists "self or admin read allowlist" on public.allowed_users;
create policy "self or admin read allowlist" on public.allowed_users
  for select to authenticated
  using (lower(email) = public.current_email() or public.is_admin());

drop policy if exists "admin insert allowlist" on public.allowed_users;
create policy "admin insert allowlist" on public.allowed_users
  for insert to authenticated
  with check (public.is_admin());

drop policy if exists "admin update allowlist" on public.allowed_users;
create policy "admin update allowlist" on public.allowed_users
  for update to authenticated
  using (public.is_admin());

drop policy if exists "admin delete allowlist" on public.allowed_users;
create policy "admin delete allowlist" on public.allowed_users
  for delete to authenticated
  using (public.is_admin());

-- 3. Tabla de ejercicios (drills)
create table if not exists public.drills (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  coaching_points text not null default '',
  video_url text not null default '',
  category text not null,
  age_group text not null,
  objective text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

grant select, insert, update, delete on public.drills to authenticated;
grant all on public.drills to service_role;
alter table public.drills enable row level security;

drop policy if exists "allowed read drills" on public.drills;
create policy "allowed read drills" on public.drills
  for select to authenticated
  using (public.is_allowed());

drop policy if exists "admin insert drills" on public.drills;
create policy "admin insert drills" on public.drills
  for insert to authenticated
  with check (public.is_admin());

drop policy if exists "admin update drills" on public.drills;
create policy "admin update drills" on public.drills
  for update to authenticated
  using (public.is_admin());

drop policy if exists "admin delete drills" on public.drills;
create policy "admin delete drills" on public.drills
  for delete to authenticated
  using (public.is_admin());

-- 4. Datos iniciales de ejemplo (opcional)
insert into public.drills (title, description, coaching_points, video_url, category, age_group, objective) values
('Rondo 4v2 en espacio reducido','Cuadrado de 10x10 m. Cuatro jugadores en los lados mantienen la posesión ante dos defensores en el centro. Si un defensor recupera, cambia con quien perdió el balón.','Perfil abierto antes de recibir
Pase al pie alejado del defensor
Máximo dos toques','https://www.youtube.com/watch?v=Zx3S8nFn5bU','Técnica','Sub-12','Pase y recepción'),
('Finalización tras pared','El jugador conduce, combina una pared con el pivote en la frontal y define ante el portero.','Pase firme al pivote
Desmarque en diagonal
Mirar al portero antes de rematar','https://www.youtube.com/watch?v=6l1Wf5j0n8E','Técnica','Sub-14','Definición'),
('Presión tras pérdida 6v6','Juego en medio campo. Tras perder el balón, el equipo tiene 5 segundos para recuperar; si lo logra, suma punto extra.','Reacción inmediata
Cerrar líneas de pase interiores
Comunicación constante','https://www.youtube.com/watch?v=jNQXAC9IVRw','Táctica','Sub-16','Presión'),
('Circuito de velocidad y agilidad','Escalera de coordinación, slalom entre picas y sprint final de 20 m. Tres series con recuperación completa.','Apoyos cortos y rápidos
Brazos activos
Máxima intensidad en el sprint','https://www.youtube.com/watch?v=aqz-KE-bpKQ','Físico','Mayores','Velocidad'),
('Blocaje y caída lateral','Serie de lanzamientos a media altura a ambos lados del portero, alternando blocaje y caída.','Manos en W
Caer sobre el costado, no el codo
Reincorporarse rápido','https://www.youtube.com/watch?v=dQw4w9WgXcQ','Porteros','Sub-14','Blocaje');

-- 5. IMPORTANTE: reemplaza con tu email real para ser el primer administrador
-- insert into public.allowed_users (email, name, role)
-- values ('tu-email@ejemplo.com', 'Admin', 'admin')
-- on conflict (email) do nothing;
