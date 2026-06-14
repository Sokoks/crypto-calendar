-- Run this in Supabase Dashboard → SQL Editor

create table if not exists public.profiles (
  id text primary key,
  nickname text unique not null,
  password_hash text not null,
  avatar text not null default '🚀',
  is_public boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.user_data (
  user_id text primary key references public.profiles(id) on delete cascade,
  trades jsonb not null default '[]'::jsonb,
  exchanges jsonb not null default '[]'::jsonb,
  wallets jsonb not null default '[]'::jsonb,
  settings jsonb,
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.user_data enable row level security;

create policy "profiles_public_read"
  on public.profiles for select
  using (true);

create policy "profiles_insert"
  on public.profiles for insert
  with check (true);

create policy "profiles_update"
  on public.profiles for update
  using (true);

create policy "user_data_all"
  on public.user_data for all
  using (true)
  with check (true);

create index if not exists profiles_nickname_idx on public.profiles (lower(nickname));
