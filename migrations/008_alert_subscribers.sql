CREATE TABLE IF NOT EXISTS alert_subscribers (
  id BIGSERIAL PRIMARY KEY,
  chat_id TEXT NOT NULL,
  city TEXT DEFAULT 'всички',
  category TEXT DEFAULT 'всички',
  max_price NUMERIC(12,2),
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (chat_id, city, category)
);

CREATE INDEX IF NOT EXISTS idx_alert_subscribers_active
  ON alert_subscribers (active);
