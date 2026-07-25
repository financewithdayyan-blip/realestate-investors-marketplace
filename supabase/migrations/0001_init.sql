-- Bluebird Disposition — investor/admin app schema
-- Apply once via the Supabase SQL editor for project kcechkmkitenfrnhdzww.
-- Does not touch the existing waitlist_signups table or its policies.

create type public.user_role as enum ('investor', 'admin');
create type public.deal_type as enum ('cash', 'subject_to', 'seller_finance', 'novation');
create type public.listing_status as enum ('active', 'pending', 'sold', 'archived');
create type public.offer_status as enum ('pending', 'accepted', 'rejected');

-- ---------- profiles ----------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  role public.user_role not null default 'investor',
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (new.id, new.raw_user_meta_data->>'full_name', 'investor');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- ---------- listings ----------
create table public.listings (
  id uuid primary key default gen_random_uuid(),
  address_line text not null,
  city text not null,
  state text not null,
  zip text,
  price numeric(12,2) not null,
  arv numeric(12,2),
  repair_estimate numeric(12,2),
  deal_types public.deal_type[] not null default '{}',
  description text,
  photos jsonb not null default '[]'::jsonb,
  status public.listing_status not null default 'active',
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index listings_status_idx on public.listings(status);
create index listings_city_state_idx on public.listings(city, state);
create index listings_deal_types_idx on public.listings using gin(deal_types);

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger listings_set_updated_at
  before update on public.listings
  for each row execute function public.set_updated_at();

-- ---------- offers ----------
create table public.offers (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  investor_id uuid not null references public.profiles(id) on delete cascade,
  amount numeric(12,2) not null,
  message text,
  status public.offer_status not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index offers_listing_idx on public.offers(listing_id);
create index offers_investor_idx on public.offers(investor_id);

create trigger offers_set_updated_at
  before update on public.offers
  for each row execute function public.set_updated_at();

-- ---------- RLS ----------
alter table public.profiles enable row level security;
alter table public.listings enable row level security;
alter table public.offers  enable row level security;

create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);
create policy "profiles_select_admin_all" on public.profiles
  for select using (public.is_admin());
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

create policy "listings_select_authenticated" on public.listings
  for select using (auth.uid() is not null);
create policy "listings_insert_admin" on public.listings
  for insert with check (public.is_admin());
create policy "listings_update_admin" on public.listings
  for update using (public.is_admin()) with check (public.is_admin());
create policy "listings_delete_admin" on public.listings
  for delete using (public.is_admin());

create policy "offers_insert_own" on public.offers
  for insert with check (auth.uid() = investor_id);
create policy "offers_select_own" on public.offers
  for select using (auth.uid() = investor_id);
create policy "offers_select_admin_all" on public.offers
  for select using (public.is_admin());
create policy "offers_update_admin_status" on public.offers
  for update using (public.is_admin()) with check (public.is_admin());

-- ---------- storage: listing photos ----------
insert into storage.buckets (id, name, public)
values ('listing-photos', 'listing-photos', true);

create policy "listing_photos_public_select" on storage.objects
  for select using (bucket_id = 'listing-photos');
create policy "listing_photos_admin_insert" on storage.objects
  for insert with check (bucket_id = 'listing-photos' and public.is_admin());
create policy "listing_photos_admin_update" on storage.objects
  for update using (bucket_id = 'listing-photos' and public.is_admin());
create policy "listing_photos_admin_delete" on storage.objects
  for delete using (bucket_id = 'listing-photos' and public.is_admin());
