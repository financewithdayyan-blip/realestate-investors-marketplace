-- Replaces the auto-derived "comps in the same city/state from our own
-- inventory" logic (which was mostly empty, since Bluebird's own off-market
-- deal flow is small) with admin-entered comps/nearby-listings sourced from
-- MLS, captured per-listing at the time the property is listed.
-- Apply via the Supabase SQL editor for project kcechkmkitenfrnhdzww.

alter table public.listings
  add column comps jsonb not null default '[]'::jsonb,
  add column nearby_listings jsonb not null default '[]'::jsonb;

-- Each element shape (not DB-enforced, just documented):
-- { "address": text, "city": text, "state": text, "price": numeric,
--   "sqft": numeric|null, "beds": numeric|null, "baths": numeric|null,
--   "photo_url": text|null, "latitude": numeric|null, "longitude": numeric|null }
