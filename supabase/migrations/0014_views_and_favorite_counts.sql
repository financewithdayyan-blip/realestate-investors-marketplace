-- View tracking + public favorite counts, to back sorting (Newest / Most
-- Viewed / Hottest / Best Deals) and the view/favorite counters shown on
-- cards and the listing detail page.
-- Apply via the Supabase SQL editor for project kcechkmkitenfrnhdzww.

alter table public.listings add column view_count integer not null default 0;

create or replace function public.increment_listing_view(p_listing_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update public.listings set view_count = view_count + 1 where id = p_listing_id;
$$;

grant execute on function public.increment_listing_view(uuid) to authenticated;

-- Aggregate favorite counts, exposed without widening RLS on the favorites
-- table itself (that stays strictly "own rows only").
create or replace function public.get_favorite_counts()
returns table (listing_id uuid, favorite_count integer)
language sql
security definer
stable
set search_path = public
as $$
  select listing_id, count(*)::int from public.favorites group by listing_id;
$$;

grant execute on function public.get_favorite_counts() to authenticated;

create or replace function public.get_favorite_count(p_listing_id uuid)
returns integer
language sql
security definer
stable
set search_path = public
as $$
  select count(*)::int from public.favorites where listing_id = p_listing_id;
$$;

grant execute on function public.get_favorite_count(uuid) to authenticated;
