-- LEGACY core schema. Amounts stored as integer minor units to avoid float errors.
create extension if not exists pgcrypto;

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text,
  country char(2),
  kyc_status text not null default 'pending' check (kyc_status in ('pending','verified','rejected')),
  created_at timestamptz not null default now()
);

create table public.recipients (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references public.profiles on delete cascade,
  name text not null,
  country char(2) not null,
  currency char(3) not null,
  rail text not null,
  details jsonb not null,
  created_at timestamptz not null default now()
);

create table public.transfers (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references public.profiles on delete cascade,
  recipient uuid not null references public.recipients,
  source_currency char(3) not null,
  target_currency char(3) not null,
  source_amount_minor bigint not null check (source_amount_minor > 0),
  fee_minor bigint not null check (fee_minor >= 0),
  rate numeric(20,10) not null,
  status text not null default 'quoted' check (status in ('quoted','funded','processing','completed','failed','refunded')),
  provider_ref text,
  idempotency_key text unique not null,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.recipients enable row level security;
alter table public.transfers enable row level security;

create policy "own profile" on public.profiles for all using (auth.uid() = id);
create policy "own recipients" on public.recipients for all using (auth.uid() = owner);
create policy "read own transfers" on public.transfers for select using (auth.uid() = owner);
-- Inserts/updates to transfers happen only server-side via service role.
