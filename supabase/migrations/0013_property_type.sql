-- Adds a property type field so investors can filter by it (single family,
-- multi-family, condo, etc.) on the browse page.
-- Apply via the Supabase SQL editor for project kcechkmkitenfrnhdzww.

create type public.property_type as enum ('single_family', 'multi_family', 'condo', 'townhouse', 'land', 'other');

alter table public.listings add column property_type public.property_type;

create index listings_property_type_idx on public.listings(property_type);
