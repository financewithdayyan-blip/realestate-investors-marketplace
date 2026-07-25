-- Dummy listings for local testing (map, bidding, deal meter).
-- Safe to run multiple times against a fresh test project — not part of the
-- numbered migration chain, run manually via the Supabase SQL editor.

insert into public.listings
  (address_line, city, state, zip, price, arv, repair_estimate, deal_types,
   description, status, beds, baths, sqft, lot_size_acres, year_built,
   parking_type, property_condition, roof_age, heating_system, heating_age,
   air_conditioning, foundation_type, foundation_condition, occupancy,
   latitude, longitude, delist_at, photos)
values
  ('412 W Cactus Rd', 'Phoenix', 'AZ', '85001', 165000, 235000, 28000,
   array['cash','subject_to']::public.deal_type[],
   'Single-story block home in a growing part of Phoenix. Tenant recently moved out, ready for a quick rehab.',
   'active', 3, 2, 1350, 0.18, 1978, 'Carport', 'Light Rehab', '10-15 yrs',
   'Central Forced Air', '5-10 yrs', 'Central AC', 'Slab', 'Good', 'Vacant',
   33.4484, -112.0740, now() + interval '21 days', '[]'::jsonb),

  ('88 Maple Grove Ln', 'Dallas', 'TX', '75201', 210000, 295000, 35000,
   array['cash','seller_finance']::public.deal_type[],
   'Solid brick ranch near downtown Dallas. Roof and HVAC both newer, mostly cosmetic work needed.',
   'active', 4, 2, 1820, 0.22, 1985, 'Attached Garage', 'Light Rehab', '0-5 yrs',
   'Central Forced Air', '0-5 yrs', 'Central AC', 'Slab', 'Good', 'Owner Occupied',
   32.7767, -96.7970, now() + interval '30 days', '[]'::jsonb),

  ('215 Peachtree Overlook', 'Atlanta', 'GA', '30301', 145000, 210000, 42000,
   array['cash']::public.deal_type[],
   'Needs full interior rehab — kitchen and both baths gutted. Great bones, quiet street.',
   'active', 3, 1, 1200, 0.15, 1962, 'Driveway', 'Full Rehab', '15+ yrs',
   'Wall Furnace', '15+ yrs', 'Window Units', 'Crawlspace', 'Fair', 'Vacant',
   33.7490, -84.3880, now() + interval '14 days', '[]'::jsonb),

  ('9 Uptown Crescent', 'Charlotte', 'NC', '28202', 189000, 260000, 22000,
   array['subject_to','novation']::public.deal_type[],
   'Existing low-rate loan in place, great candidate for a subject-to close. Minor updates needed throughout.',
   'active', 3, 2, 1540, 0.2, 1991, 'Attached Garage', 'Light Rehab', '5-10 yrs',
   'Heat Pump', '5-10 yrs', 'Central AC', 'Slab', 'Good', 'Owner Occupied',
   35.2271, -80.8431, now() + interval '25 days', '[]'::jsonb),

  ('700 Bayshore Ct', 'Tampa', 'FL', '33602', 260000, 340000, 30000,
   array['cash','subject_to']::public.deal_type[],
   'Close to downtown Tampa, in a fast-appreciating zip code. Some roof work needed before rent-ready.',
   'active', 3, 2, 1610, 0.16, 1975, 'Carport', 'Moderate Rehab', '15+ yrs',
   'Central Forced Air', '10-15 yrs', 'Central AC', 'Slab', 'Fair', 'Vacant',
   27.9506, -82.4572, now() + interval '18 days', '[]'::jsonb),

  ('33 Meridian St', 'Indianapolis', 'IN', '46204', 98000, 155000, 26000,
   array['cash']::public.deal_type[],
   'Affordable entry-level flip. Foundation and roof both inspected and sound.',
   'active', 2, 1, 980, 0.12, 1954, 'Driveway', 'Moderate Rehab', '10-15 yrs',
   'Central Forced Air', '10-15 yrs', 'Central AC', 'Crawlspace', 'Good', 'Vacant',
   39.7684, -86.1581, now() + interval '20 days', '[]'::jsonb),

  ('501 Short North Ave', 'Columbus', 'OH', '43215', 132000, 190000, 24000,
   array['seller_finance','novation']::public.deal_type[],
   'Seller open to flexible terms. Home is livable now with cosmetic upside.',
   'active', 3, 1, 1300, 0.14, 1968, 'Driveway', 'Light Rehab', '5-10 yrs',
   'Central Forced Air', '5-10 yrs', 'Central AC', 'Basement', 'Good', 'Owner Occupied',
   39.9612, -82.9988, now() + interval '28 days', '[]'::jsonb),

  ('77 Riverside Dr', 'Memphis', 'TN', '38103', 87000, 140000, 32000,
   array['cash']::public.deal_type[],
   'Distressed property, currently vacant. Good rental comp area once repaired.',
   'active', 3, 1, 1150, 0.13, 1958, 'Carport', 'Full Rehab', '15+ yrs',
   'Wall Furnace', '15+ yrs', 'Window Units', 'Crawlspace', 'Poor', 'Vacant',
   35.1495, -90.0490, now() + interval '10 days', '[]'::jsonb),

  ('222 Crossroads Blvd', 'Kansas City', 'MO', '64106', 121000, 175000, 20000,
   array['cash','subject_to']::public.deal_type[],
   'Tenant-occupied duplex-style layout, steady rental history, light cosmetic work only.',
   'active', 4, 2, 1700, 0.19, 1982, 'Attached Garage', 'Light Rehab', '5-10 yrs',
   'Central Forced Air', '5-10 yrs', 'Central AC', 'Slab', 'Good', 'Tenant Occupied',
   39.0997, -94.5786, now() + interval '32 days', '[]'::jsonb),

  ('16 Magnolia Ridge', 'Birmingham', 'AL', '35203', 76000, 128000, 27000,
   array['cash']::public.deal_type[],
   'Value-add opportunity in an up-and-coming Birmingham neighborhood.',
   'active', 2, 1, 900, 0.11, 1949, 'Driveway', 'Moderate Rehab', '10-15 yrs',
   'Central Forced Air', '10-15 yrs', 'Central AC', 'Crawlspace', 'Fair', 'Vacant',
   33.5186, -86.8104, now() + interval '16 days', '[]'::jsonb),

  ('305 Lakefront Ave', 'Cleveland', 'OH', '44113', 68000, 118000, 30000,
   array['cash','seller_finance']::public.deal_type[],
   'Solid rental comp area, needs a full systems update but structurally sound.',
   'active', 3, 1, 1250, 0.15, 1946, 'Driveway', 'Full Rehab', '15+ yrs',
   'Boiler', '15+ yrs', 'Window Units', 'Basement', 'Fair', 'Vacant',
   41.4993, -81.6944, now() + interval '22 days', '[]'::jsonb),

  ('44 Route 66 Pass', 'Tulsa', 'OK', '74103', 109000, 165000, 24000,
   array['subject_to','novation']::public.deal_type[],
   'Assumable existing financing, seller flexible on terms and timeline.',
   'active', 3, 2, 1480, 0.17, 1988, 'Attached Garage', 'Light Rehab', '5-10 yrs',
   'Central Forced Air', '5-10 yrs', 'Central AC', 'Slab', 'Good', 'Owner Occupied',
   36.1540, -95.9928, now() + interval '27 days', '[]'::jsonb);
