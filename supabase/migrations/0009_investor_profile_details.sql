-- Richer investor profile fields — this is a real estate marketplace, so the
-- wholesaler needs real investment-criteria data on each investor, not just a
-- name/phone.
-- Apply via the Supabase SQL editor for project kcechkmkitenfrnhdzww.

create type public.funding_type as enum ('cash', 'hard_money', 'private_money', 'conventional', 'other');

alter table public.profiles
  add column company_name text,
  add column deal_type_interests public.deal_type[] not null default '{}',
  add column preferred_markets text,
  add column budget_min numeric(12,2),
  add column budget_max numeric(12,2),
  add column funding_type public.funding_type,
  add column years_experience integer,
  add column deals_closed integer,
  add column has_proof_of_funds boolean not null default false,
  add column bio text;

-- Extend the column-level grant from migration 0008 to cover the new
-- self-editable fields (role, id, created_at etc. remain locked down).
grant update (
  full_name, phone, avatar_url, investor_type, company_name,
  deal_type_interests, preferred_markets, budget_min, budget_max,
  funding_type, years_experience, deals_closed, has_proof_of_funds, bio
) on public.profiles to authenticated;
