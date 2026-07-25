-- Extra structured fields to match the Investorlift-style listing card/detail
-- UI: beds/baths/sqft for the card grid, and a Property Condition & Systems
-- section for the detail page.
alter table public.listings
  add column beds integer,
  add column baths numeric(3,1),
  add column sqft integer,
  add column lot_size_acres numeric(6,2),
  add column year_built integer,
  add column parking_type text,
  add column property_condition text,
  add column roof_age text,
  add column heating_system text,
  add column heating_age text,
  add column air_conditioning text,
  add column foundation_type text,
  add column foundation_condition text,
  add column occupancy text;
