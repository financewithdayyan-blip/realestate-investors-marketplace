-- Exposes just a count of waitlist signups for the public marketing page's
-- live counter — never the underlying rows (which have names/emails/phones
-- and only ever had an anon INSERT policy, no SELECT policy). A plain SELECT
-- grant would leak everyone's contact info to any visitor; this keeps that
-- closed and only adds a security-definer aggregate, same pattern as the
-- app's other count RPCs (get_bid_summaries, get_favorite_counts, etc).
-- Apply via the Supabase SQL editor for project kcechkmkitenfrnhdzww.

create or replace function public.get_waitlist_count()
returns integer
language sql
security definer
stable
set search_path = public
as $$
  select count(*)::int from public.waitlist_signups;
$$;

grant execute on function public.get_waitlist_count() to anon, authenticated;
