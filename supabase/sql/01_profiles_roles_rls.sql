-- EnergyIQ Step 11: profiles, roles and Row Level Security.
-- Run once in Supabase: Dashboard -> SQL Editor -> New query -> paste -> Run.
-- Safe to run again (idempotent). Creates no data except one profile row per existing user.
--
-- Security model
--   * Every user gets a profile with role 'user' (created automatically on sign-up).
--   * Users can READ only their own profile. There is no INSERT, UPDATE or DELETE policy and no
--     write grant for the API roles, so no user can create, change or delete a profile, or give
--     themselves 'super_admin'.
--   * A trigger also refuses role changes from the API roles (defense in depth, in case a policy or
--     grant is added by mistake later).
--   * Only the project owner, in this SQL editor, can promote an account (see 02_promote_super_admin.sql).

-- 1. Table -------------------------------------------------------------------------------------
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  email       text,
  role        text not null default 'user' check (role in ('user', 'super_admin')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

comment on table public.profiles is 'EnergyIQ user profiles. role is managed only by the project owner in the SQL editor.';

-- 2. Row Level Security and privileges -----------------------------------------------------------
alter table public.profiles enable row level security;

revoke all on table public.profiles from anon, authenticated;
grant select on table public.profiles to authenticated;   -- reads are further limited by the policy below

drop policy if exists "profiles: read own row" on public.profiles;
create policy "profiles: read own row"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);
-- Intentionally NO insert, update or delete policies.

-- 3. Role protection trigger (defense in depth) ---------------------------------------------------
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user in ('anon', 'authenticated') then
    if tg_op = 'INSERT' and new.role <> 'user' then
      raise exception 'The role is managed by the administrator.' using errcode = '42501';
    end if;
    if tg_op = 'UPDATE' and (new.role is distinct from old.role or new.id is distinct from old.id) then
      raise exception 'The role is managed by the administrator.' using errcode = '42501';
    end if;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists protect_profile_role on public.profiles;
create trigger protect_profile_role
  before insert or update on public.profiles
  for each row execute function public.protect_profile_role();

-- 4. Automatic profile on sign-up -----------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email) values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.protect_profile_role() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 5. Profiles for accounts that already exist ------------------------------------------------------
insert into public.profiles (id, email)
select id, email from auth.users
on conflict (id) do nothing;

-- 6. Check (the results appear below the editor) ---------------------------------------------------
select
  (select relrowsecurity from pg_class where oid = 'public.profiles'::regclass) as rls_enabled,
  (select count(*) from pg_policies where schemaname = 'public' and tablename = 'profiles') as policy_count,
  (select count(*) from public.profiles) as profiles,
  (select count(*) from public.profiles where role = 'super_admin') as super_admins;
-- Expected: rls_enabled = true, policy_count = 1, super_admins = 0 (until you run script 02).
