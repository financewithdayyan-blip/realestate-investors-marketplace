-- Adds investor_id to get_bid_history so the app can tell whether the
-- current investor has already bid on a listing (used to reveal the exact
-- street address only after they've placed a bid). Not a new exposure —
-- migration 0006 already opened offers SELECT to all authenticated users, so
-- investor_id on this RPC reveals nothing that direct table access didn't
-- already allow.
drop function if exists public.get_bid_history(uuid);

create or replace function public.get_bid_history(p_listing_id uuid)
returns table (
  id uuid,
  amount numeric,
  created_at timestamptz,
  investor_name text,
  investor_id uuid
)
language sql
security definer
stable
set search_path = public
as $$
  select o.id, o.amount, o.created_at, coalesce(p.full_name, 'Investor'), o.investor_id
  from public.offers o
  join public.profiles p on p.id = o.investor_id
  where o.listing_id = p_listing_id
  order by o.amount desc, o.created_at asc;
$$;

grant execute on function public.get_bid_history(uuid) to authenticated;
