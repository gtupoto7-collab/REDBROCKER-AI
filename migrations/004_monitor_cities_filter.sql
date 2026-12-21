ALTER TABLE broker_subscriptions
  ADD COLUMN IF NOT EXISTS cities TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS telegram_chat_id TEXT;

CREATE TABLE IF NOT EXISTS monitor_app_notifications (
  id BIGSERIAL PRIMARY KEY,
  subscription_id BIGINT NOT NULL,
  listing_id TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL DEFAULT '',
  title TEXT NOT NULL DEFAULT '',
  price_eur NUMERIC(12,2),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (subscription_id, listing_id)
);

CREATE INDEX IF NOT EXISTS idx_monitor_notif_sub_created
  ON monitor_app_notifications (subscription_id, created_at DESC);
