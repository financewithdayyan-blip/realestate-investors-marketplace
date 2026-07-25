-- Turns offers into an auction/bidding system.
-- Apply via the Supabase SQL editor for project kcechkmkitenfrnhdzww.

alter table public.listings add column delist_at timestamptz;

-- Bids only accepted while the listing is active and before its delisting time.
drop policy if exists "offers_insert_own" on public.offers;
create policy "offers_insert_own" on public.offers
  for insert with check (
    auth.uid() = investor_id
    and exists (
      select 1 from public.listings l
      where l.id = listing_id
        and l.status = 'active'
        and (l.delist_at is null or l.delist_at > now())
    )
  );

-- Bid history: exposes only what's needed to display it (name, amount, time),
-- without widening RLS on the full offers/profiles tables to all authenticated users.
create or replace function public.get_bid_history(p_listing_id uuid)
returns table (
  id uuid,
  amount numeric,
  created_at timestamptz,
  investor_name text
)
language sql
security definer
stable
set search_path = public
as $$
  select o.id, o.amount, o.created_at, coalesce(p.full_name, 'Investor')
  from public.offers o
  join public.profiles p on p.id = o.investor_id
  where o.listing_id = p_listing_id
  order by o.amount desc, o.created_at asc;
$$;

grant execute on function public.get_bid_history(uuid) to authenticated;
