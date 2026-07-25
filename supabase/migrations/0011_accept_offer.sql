-- Accepting an offer closes the auction: the listing is marked sold and every
-- other pending bid on it is rejected. Wrapped in a function so it happens
-- atomically instead of as separate client-side updates that could partially
-- fail.
create or replace function public.accept_offer(p_offer_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_listing_id uuid;
begin
  if not public.is_admin() then
    raise exception 'Only admins can accept offers';
  end if;

  select listing_id into v_listing_id from public.offers where id = p_offer_id;
  if v_listing_id is null then
    raise exception 'Offer not found';
  end if;

  update public.offers set status = 'accepted' where id = p_offer_id;
  update public.offers set status = 'rejected'
    where listing_id = v_listing_id and id <> p_offer_id and status = 'pending';
  update public.listings set status = 'sold' where id = v_listing_id;
end;
$$;

grant execute on function public.accept_offer(uuid) to authenticated;

-- Undoes accept_offer — resets the offer to pending and reopens the listing
-- (only if it was this acceptance that closed it), for when an admin made a
-- mistake or the deal fell through.
create or replace function public.revert_offer(p_offer_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_listing_id uuid;
begin
  if not public.is_admin() then
    raise exception 'Only admins can update offers';
  end if;

  select listing_id into v_listing_id from public.offers where id = p_offer_id;
  update public.offers set status = 'pending' where id = p_offer_id;
  update public.listings set status = 'active' where id = v_listing_id and status = 'sold';
end;
$$;

grant execute on function public.revert_offer(uuid) to authenticated;
