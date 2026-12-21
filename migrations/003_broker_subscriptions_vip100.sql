ALTER TABLE users
  ADD COLUMN IF NOT EXISTS account_type TEXT NOT NULL DEFAULT 'guest',
  ADD COLUMN IF NOT EXISTS is_registered_broker BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE listings
  ADD COLUMN IF NOT EXISTS author_user_id BIGINT,
  ADD COLUMN IF NOT EXISTS priority_rank INT NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS is_vip_top100 BOOLEAN NOT NULL DEFAULT FALSE;

CREATE TABLE IF NOT EXISTS broker_subscriptions (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL,
  tier TEXT NOT NULL CHECK (tier IN ('standard', 'monitor', 'vip_top100')),
  term TEXT NOT NULL CHECK (term IN ('1m', '6m', '1y')),
  price_eur NUMERIC(10,2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'waitlisted', 'expired', 'cancelled')),
  categories TEXT[] NOT NULL DEFAULT '{}',
  started_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_broker_sub_vip_active
  ON broker_subscriptions (status, expires_at)
  WHERE tier = 'vip_top100';

CREATE INDEX IF NOT EXISTS idx_listings_priority_created
  ON listings (priority_rank DESC, created_at DESC);
