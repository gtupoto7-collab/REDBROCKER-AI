BEGIN;

CREATE TABLE IF NOT EXISTS alert_subscriptions (
  id BIGSERIAL PRIMARY KEY,
  user_id TEXT NULL,
  telegram_chat_id TEXT NULL,
  email TEXT NULL,
  city VARCHAR(120) NULL,
  type VARCHAR(40) NULL,
  lang VARCHAR(8) NOT NULL DEFAULT 'all',
  min_price NUMERIC(12, 2) NULL,
  max_price NUMERIC(12, 2) NULL,
  min_sqm NUMERIC(10, 2) NULL,
  plan_code VARCHAR(32) NULL,
  expires_at TIMESTAMPTZ NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE alert_subscriptions ADD COLUMN IF NOT EXISTS user_id TEXT NULL;
ALTER TABLE alert_subscriptions ADD COLUMN IF NOT EXISTS telegram_chat_id TEXT NULL;
ALTER TABLE alert_subscriptions ADD COLUMN IF NOT EXISTS email TEXT NULL;
ALTER TABLE alert_subscriptions ADD COLUMN IF NOT EXISTS city VARCHAR(120) NULL;
ALTER TABLE alert_subscriptions ADD COLUMN IF NOT EXISTS type VARCHAR(40) NULL;
ALTER TABLE alert_subscriptions ADD COLUMN IF NOT EXISTS lang VARCHAR(8) NOT NULL DEFAULT 'all';
ALTER TABLE alert_subscriptions ADD COLUMN IF NOT EXISTS min_price NUMERIC(12, 2) NULL;
ALTER TABLE alert_subscriptions ADD COLUMN IF NOT EXISTS max_price NUMERIC(12, 2) NULL;
ALTER TABLE alert_subscriptions ADD COLUMN IF NOT EXISTS min_sqm NUMERIC(10, 2) NULL;
ALTER TABLE alert_subscriptions ADD COLUMN IF NOT EXISTS plan_code VARCHAR(32) NULL;
ALTER TABLE alert_subscriptions ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ NULL;
ALTER TABLE alert_subscriptions ADD COLUMN IF NOT EXISTS active BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE alert_subscriptions ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
ALTER TABLE alert_subscriptions ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

CREATE INDEX IF NOT EXISTS idx_alert_subs_active_tg
  ON alert_subscriptions (active)
  WHERE active = TRUE AND telegram_chat_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_alert_subs_city_lower
  ON alert_subscriptions (LOWER(city));

CREATE INDEX IF NOT EXISTS idx_alert_subs_type_lower
  ON alert_subscriptions (LOWER(type));

CREATE INDEX IF NOT EXISTS idx_alert_subs_lang
  ON alert_subscriptions (lang);

CREATE INDEX IF NOT EXISTS idx_alert_subs_match
  ON alert_subscriptions (active, lang, LOWER(city), LOWER(type));

COMMIT;
