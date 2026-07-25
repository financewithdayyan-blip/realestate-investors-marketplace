-- Investor "favorites" (saved listings) — backs the new Favorites tab on the
-- profile page.
-- Apply via the Supabase SQL editor for project kcechkmkitenfrnhdzww.

create table public.favorites (
  id uuid primary key default gen_random_uuid(),
  investor_id uuid not null references public.profiles(id) on delete cascade,
  listing_id uuid not null references public.listings(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (investor_id, listing_id)
);

create index favorites_investor_idx on public.favorites(investor_id);

alter table public.favorites enable row level security;

create policy "favorites_select_own" on public.favorites
  for select using (auth.uid() = investor_id);
create policy "favorites_insert_own" on public.favorites
  for insert with check (auth.uid() = investor_id);
create policy "favorites_delete_own" on public.favorites
  for delete using (auth.uid() = investor_id);
