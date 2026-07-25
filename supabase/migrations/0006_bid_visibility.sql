-- Live bidding: let all authenticated users see the bidding action (not just
-- their own offers), and stream bid inserts over Realtime so bidders see
-- when someone outbids them without reloading the page.
-- Apply via the Supabase SQL editor for project kcechkmkitenfrnhdzww.

-- Realtime's postgres_changes evaluates RLS per-subscriber against the
-- underlying table, so a row-owner-only SELECT policy would silently drop
-- the event for every investor except the one who placed that bid.
drop policy if exists "offers_select_own" on public.offers;
create policy "offers_select_authenticated" on public.offers
  for select using (auth.uid() is not null);

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'offers'
  ) then
    alter publication supabase_realtime add table public.offers;
  end if;
end $$;

-- Bulk current-bid summary for the browse/map pages — lets those pages show
-- the live bid price instead of the admin's asking price without an N+1
-- query per listing.
create or replace function public.get_bid_summaries()
returns table (listing_id uuid, current_bid numeric, bid_count integer)
language sql
security definer
stable
set search_path = public
as $$
  select listing_id, max(amount), count(*)::int
  from public.offers
  group by listing_id;
$$;

grant execute on function public.get_bid_summaries() to authenticated;
