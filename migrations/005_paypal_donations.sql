CREATE TABLE IF NOT EXISTS paypal_donations (
  id BIGSERIAL PRIMARY KEY,
  paypal_order_id VARCHAR(128) NOT NULL UNIQUE,
  payer_email VARCHAR(255),
  payer_name VARCHAR(255),
  amount_eur NUMERIC(10, 2) NOT NULL CHECK (amount_eur > 0),
  currency VARCHAR(8) NOT NULL DEFAULT 'EUR',
  status VARCHAR(32) NOT NULL DEFAULT 'COMPLETED',
  note VARCHAR(240),
  source VARCHAR(32) NOT NULL DEFAULT 'paypal_sdk',
  raw_payload JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_paypal_donations_created_at
  ON paypal_donations (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_paypal_donations_status
  ON paypal_donations (status);
