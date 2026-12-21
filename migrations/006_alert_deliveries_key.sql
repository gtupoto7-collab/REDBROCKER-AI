CREATE TABLE IF NOT EXISTS property_alert_deliveries (
  id BIGSERIAL PRIMARY KEY,
  dedup_key TEXT NOT NULL UNIQUE,
  subscriber_id TEXT,
  listing_id TEXT,
  chat_id TEXT,
  channel_mode TEXT DEFAULT 'text',
  message_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_property_alert_deliveries_created_at
  ON property_alert_deliveries (created_at DESC);
