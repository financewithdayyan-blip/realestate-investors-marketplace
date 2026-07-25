-- Coordinates for the map view (geocoded automatically from the address
-- when an admin saves a listing — see the admin listing form).
alter table public.listings
  add column latitude numeric(9,6),
  add column longitude numeric(9,6);
