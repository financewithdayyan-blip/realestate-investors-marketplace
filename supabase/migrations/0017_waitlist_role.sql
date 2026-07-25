-- Adds a "You are" role field to the waitlist form, so signups can be
-- segmented beyond just investors (wholesalers, realtors, contractors, etc.)
-- waitlist_signups predates the migration chain (see 0001_init.sql's note),
-- so this is the first migration to touch it.
-- Apply via the Supabase SQL editor for project kcechkmkitenfrnhdzww.

alter table public.waitlist_signups
  add column role text,
  add column role_other text;
