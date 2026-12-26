create table if not exists public.fitcheck_profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  preferred_fashion text not null default 'All styles',
  favorite_colours text[] not null default '{}',
  fashion_interests text[] not null default '{}',
  avatar_style text not null default 'classic',
  onboarding_complete boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.fitcheck_profiles enable row level security;

revoke all on table public.fitcheck_profiles from anon, authenticated;
grant select, insert, update on table public.fitcheck_profiles to authenticated;

drop policy if exists "Users can read their own FitCheck profile" on public.fitcheck_profiles;
drop policy if exists "Users can create their own FitCheck profile" on public.fitcheck_profiles;
drop policy if exists "Users can update their own FitCheck profile" on public.fitcheck_profiles;

create policy "Users can read their own FitCheck profile"
  on public.fitcheck_profiles for select
  using ((select auth.uid()) = id);

create policy "Users can create their own FitCheck profile"
  on public.fitcheck_profiles for insert
  with check ((select auth.uid()) = id);

create policy "Users can update their own FitCheck profile"
  on public.fitcheck_profiles for update
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);