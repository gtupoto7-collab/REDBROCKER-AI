BEGIN;

CREATE TABLE IF NOT EXISTS alert_deliveries (
  id BIGSERIAL PRIMARY KEY,
  listing_id TEXT NOT NULL,
  chat_id TEXT NOT NULL,
  delivery_hash VARCHAR(64) NOT NULL,
  status VARCHAR(24) NOT NULL DEFAULT 'sent',
  sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_alert_deliveries_hash UNIQUE (delivery_hash)
);

CREATE INDEX IF NOT EXISTS idx_alert_deliveries_listing_chat
  ON alert_deliveries (listing_id, chat_id);

CREATE INDEX IF NOT EXISTS idx_alert_deliveries_sent_at
  ON alert_deliveries (sent_at DESC);

COMMIT;
