-- Adds the ad attribution columns to the lead form's table (model LeadRequest).
-- Run once in the Supabase SQL Editor of the production project. Safe to run again.
-- Until it has run the site still saves leads, only without these values.

alter table public.lead_requests
  add column if not exists utm_source   text,
  add column if not exists utm_medium   text,
  add column if not exists utm_campaign text,
  add column if not exists utm_content  text,
  add column if not exists utm_term     text,
  add column if not exists fbclid       text;
