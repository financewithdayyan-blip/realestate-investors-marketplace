-- Enforces a real minimum bid: the first bid on a listing must be at least
-- the asking price, and every bid after that must beat the current highest
-- by at least 0.5% of the asking price (not just $1) — otherwise it's too
-- easy to "steal" the lead bid with a token increase.
-- Apply via the Supabase SQL editor for project kcechkmkitenfrnhdzww.

create or replace function public.compute_minimum_bid(p_listing_id uuid)
returns numeric
language plpgsql
security definer
stable
set search_path = public
as $$
declare
  v_price numeric;
  v_highest numeric;
begin
  select price into v_price from public.listings where id = p_listing_id;
  select max(amount) into v_highest from public.offers where listing_id = p_listing_id;

  if v_highest is null then
    return v_price;
  end if;

  return v_highest + (v_price * 0.005);
end;
$$;

grant execute on function public.compute_minimum_bid(uuid) to authenticated;

create or replace function public.enforce_min_bid()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_required numeric;
begin
  v_required := public.compute_minimum_bid(new.listing_id);
  if new.amount < v_required then
    raise exception 'Bid must be at least %', v_required;
  end if;
  return new;
end;
$$;

drop trigger if exists offers_enforce_min_bid on public.offers;
create trigger offers_enforce_min_bid
  before insert on public.offers
  for each row execute function public.enforce_min_bid();
