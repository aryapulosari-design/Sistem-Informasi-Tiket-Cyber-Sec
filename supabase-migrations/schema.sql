-- HISTORICAL REFERENCE ONLY. Do not run this file as current setup.
-- Use node scripts/migrate.mjs: ordered migrations replace the legacy policies,
-- public storage and metadata role handling below. Reapplying this historical
-- script to a migrated database would reintroduce unsafe permissions.
-- ============================================================
-- UIN-CSIRT Ticketing System — Database Schema
-- Cara pakai: buka Supabase Dashboard > SQL Editor > paste semua
-- file ini > Run. Aman dijalankan berulang kali (idempotent).
-- ============================================================

-- ------------------------------------------------------------
-- 0. PRIVILEGES (mengikuti default Supabase)
-- ------------------------------------------------------------
grant usage on schema public to anon, authenticated;
grant all on all tables in schema public to anon, authenticated;
grant all on all sequences in schema public to anon, authenticated;
grant all on all functions in schema public to anon, authenticated;

-- ------------------------------------------------------------
-- 1. PROFILES — data pengguna (terhubung ke auth.users)
-- ------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null,
  nim_nip text,
  role text not null default 'pelapor' check (role in ('pelapor', 'tim_it', 'admin')),
  created_at timestamptz not null default now()
);

-- Auto-create profil saat ada user baru mendaftar
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
as $$
begin
  insert into public.profiles (id, full_name, email, nim_nip, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', 'Pengguna Baru'),
    new.email,
    new.raw_user_meta_data->>'nim_nip',
    coalesce(new.raw_user_meta_data->>'role', 'pelapor')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ------------------------------------------------------------
-- 2. NOMOR TIKET — format: INC-2026-0001
-- ------------------------------------------------------------
create sequence if not exists public.ticket_number_seq start 1;

create or replace function public.generate_ticket_number()
returns text
language plpgsql
as $$
declare
  seq_val bigint;
begin
  seq_val := nextval('public.ticket_number_seq');
  return 'INC-' || to_char(now(), 'YYYY') || '-' || lpad(seq_val::text, 4, '0');
end;
$$;

-- ------------------------------------------------------------
-- 3. TICKETS
-- ------------------------------------------------------------
create table if not exists public.tickets (
  id uuid primary key default gen_random_uuid(),
  ticket_number text not null unique default public.generate_ticket_number(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  assigned_to uuid references public.profiles(id) on delete set null,
  title text not null,
  category text not null check (category in (
    'Phishing / Penipuan',
    'Akun Diretas / Akses Ilegal',
    'Malware / Virus',
    'Website Error / Defaced',
    'Kebocoran Data',
    'Lainnya'
  )),
  description text not null,
  incident_time timestamptz not null,
  evidence_url text,
  urgency text not null default 'Belum Ditentukan'
    check (urgency in ('Belum Ditentukan', 'Rendah', 'Sedang', 'Tinggi', 'Kritis')),
  status text not null default 'Diterima'
    check (status in ('Diterima', 'Diproses', 'Selesai')),
  reporter_additional_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists tickets_reporter_idx on public.tickets (reporter_id);
create index if not exists tickets_status_idx on public.tickets (status);
create index if not exists tickets_created_idx on public.tickets (created_at desc);

-- updated_at otomatis saat baris diubah
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists tickets_set_updated_at on public.tickets;
create trigger tickets_set_updated_at
  before update on public.tickets
  for each row execute function public.set_updated_at();

-- ------------------------------------------------------------
-- 4. TICKET LOGS — riwayat penanganan tiket
-- ------------------------------------------------------------
create table if not exists public.ticket_logs (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.tickets(id) on delete cascade,
  changed_by uuid not null references public.profiles(id) on delete cascade,
  action_type text not null,
  old_status text,
  new_status text,
  old_urgency text,
  new_urgency text,
  action_note text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists ticket_logs_ticket_idx
  on public.ticket_logs (ticket_id, created_at);

-- ------------------------------------------------------------
-- 5. NOTIFICATIONS
-- ------------------------------------------------------------
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  ticket_id uuid references public.tickets(id) on delete cascade,
  title text not null,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists notifications_user_idx
  on public.notifications (user_id, is_read);

-- ------------------------------------------------------------
-- 6. ROW LEVEL SECURITY
-- ------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.tickets enable row level security;
alter table public.ticket_logs enable row level security;
alter table public.notifications enable row level security;

-- Helper: role user yang sedang login
create or replace function public.current_user_role()
returns text
language sql
stable
security definer
as $$
  select role from public.profiles where id = auth.uid();
$$;

-- PROFILES
drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles
  for select using (true);

drop policy if exists profiles_insert_own on public.profiles;
create policy profiles_insert_own on public.profiles
  for insert with check (auth.uid() = id);

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
  for update using (auth.uid() = id);

-- TICKETS
drop policy if exists tickets_insert_own on public.tickets;
create policy tickets_insert_own on public.tickets
  for insert with check (auth.uid() = reporter_id);

drop policy if exists tickets_select on public.tickets;
create policy tickets_select on public.tickets
  for select using (
    auth.uid() = reporter_id
    or public.current_user_role() in ('tim_it', 'admin')
  );

drop policy if exists tickets_update on public.tickets;
create policy tickets_update on public.tickets
  for update using (
    auth.uid() = reporter_id
    or public.current_user_role() in ('tim_it', 'admin')
  );

-- TICKET LOGS
drop policy if exists ticket_logs_select on public.ticket_logs;
create policy ticket_logs_select on public.ticket_logs
  for select using (
    exists (
      select 1 from public.tickets t
      where t.id = ticket_id
        and (t.reporter_id = auth.uid()
             or public.current_user_role() in ('tim_it', 'admin'))
    )
  );

drop policy if exists ticket_logs_insert on public.ticket_logs;
create policy ticket_logs_insert on public.ticket_logs
  for insert with check (auth.uid() = changed_by);

-- NOTIFICATIONS
drop policy if exists notifications_select_own on public.notifications;
create policy notifications_select_own on public.notifications
  for select using (auth.uid() = user_id);

drop policy if exists notifications_update_own on public.notifications;
create policy notifications_update_own on public.notifications
  for update using (auth.uid() = user_id);

-- ------------------------------------------------------------
-- 7. STORAGE — bucket "evidence" untuk lampiran screenshot
-- ------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('evidence', 'evidence', true)
on conflict (id) do nothing;

drop policy if exists evidence_insert on storage.objects;
create policy evidence_insert on storage.objects
  for insert with check (
    bucket_id = 'evidence' and auth.role() = 'authenticated'
  );

drop policy if exists evidence_public_read on storage.objects;
create policy evidence_public_read on storage.objects
  for select using (bucket_id = 'evidence');

drop policy if exists evidence_delete_staff on storage.objects;
create policy evidence_delete_staff on storage.objects
  for delete using (
    bucket_id = 'evidence'
    and public.current_user_role() in ('tim_it', 'admin')
  );

-- ============================================================
-- SELESAI.
-- Setiap user yang mendaftar otomatis mendapat profil "pelapor".
-- Untuk menjadikan user sebagai tim_it/admin:
--   update public.profiles set role = 'tim_it' where email = 'email@uin-malang.ac.id';
-- ============================================================
