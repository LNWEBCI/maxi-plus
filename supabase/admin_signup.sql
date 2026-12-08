-- ==============================================================================
-- INSCRIPTION DES ADMINISTRATEURS PAR CODE D'INVITATION (MAXI PLUS SARL)
-- À exécuter après schema.sql. Ce fichier ne contient PAS le code d'invitation :
-- le code est défini à part (voir en bas), et seul son empreinte est stockée.
-- ==============================================================================

create extension if not exists pgcrypto with schema extensions;

-- 1. Schéma privé (non exposé par l'API) pour l'empreinte du code d'invitation
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table if not exists private.app_secrets (
  name text primary key,
  secret_hash text not null,
  updated_at timestamptz not null default now()
);
alter table private.app_secrets enable row level security;
revoke all on private.app_secrets from public, anon, authenticated;

-- 2. Liste des administrateurs (remplie automatiquement à l'inscription)
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;
revoke all on public.admins from anon;
grant select on public.admins to authenticated;
drop policy if exists "admins_read_self" on public.admins;
create policy "admins_read_self" on public.admins
  for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- 3. Toute création de compte exige le bon code d'invitation
create or replace function private.check_admin_invite()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  given text := new.raw_user_meta_data->>'invite_code';
  expected text;
begin
  select secret_hash into expected from private.app_secrets where name = 'admin_invite_code';
  if expected is null or given is null or extensions.crypt(given, expected) <> expected then
    raise exception 'invalid_invite_code';
  end if;
  -- Ne jamais conserver le code en clair dans le profil
  new.raw_user_meta_data := new.raw_user_meta_data - 'invite_code';
  return new;
end;
$$;

drop trigger if exists check_admin_invite on auth.users;
create trigger check_admin_invite
  before insert on auth.users
  for each row execute function private.check_admin_invite();

create or replace function private.register_admin()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.admins (user_id, email) values (new.id, new.email)
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists register_admin on auth.users;
create trigger register_admin
  after insert on auth.users
  for each row execute function private.register_admin();

-- 4. Écriture réservée aux administrateurs inscrits
drop policy if exists "categories_admin_write" on public.categories;
create policy "categories_admin_write" on public.categories
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "products_admin_write" on public.products;
create policy "products_admin_write" on public.products
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "machines_admin_write" on public.machines;
create policy "machines_admin_write" on public.machines
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "brands_admin_write" on public.brands;
create policy "brands_admin_write" on public.brands
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "site_settings_admin_write" on public.site_settings;
create policy "site_settings_admin_write" on public.site_settings
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "orders_admin_manage" on public.orders;
create policy "orders_admin_manage" on public.orders
  for select to authenticated using ((select public.is_admin()));
drop policy if exists "orders_admin_update" on public.orders;
create policy "orders_admin_update" on public.orders
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "orders_admin_delete" on public.orders;
create policy "orders_admin_delete" on public.orders
  for delete to authenticated using ((select public.is_admin()));

-- ==============================================================================
-- DÉFINIR OU CHANGER LE CODE D'INVITATION (à lancer dans le SQL Editor,
-- jamais à enregistrer dans ce dépôt public) :
--
-- insert into private.app_secrets (name, secret_hash)
-- values ('admin_invite_code', extensions.crypt('VOTRE-CODE', extensions.gen_salt('bf')))
-- on conflict (name) do update set secret_hash = excluded.secret_hash, updated_at = now();
-- ==============================================================================
