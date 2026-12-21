CREATE TABLE IF NOT EXISTS users (
  id BIGSERIAL PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'broker',
  name TEXT NOT NULL DEFAULT '',
  agency_name TEXT NOT NULL DEFAULT '',
  bulstat TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  logo_url TEXT NOT NULL DEFAULT '',
  verified BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS listings (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  city TEXT NOT NULL DEFAULT '',
  deal_type TEXT NOT NULL DEFAULT 'Продава',
  author_role TEXT NOT NULL DEFAULT 'Частно лице',
  publisher_name TEXT NOT NULL DEFAULT '',
  agency_name TEXT NOT NULL DEFAULT '',
  bulstat TEXT NOT NULL DEFAULT '',
  crest_url TEXT NOT NULL DEFAULT '',
  unverified_check BOOLEAN NOT NULL DEFAULT TRUE,
  price BIGINT NOT NULL DEFAULT 0,
  sqm INTEGER NOT NULL DEFAULT 0,
  phone TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  external_listing_url TEXT NOT NULL DEFAULT '',
  video_url TEXT NOT NULL DEFAULT '',
  social_platform TEXT NOT NULL DEFAULT '',
  video_embed_url TEXT NOT NULL DEFAULT '',
  tg_channel_message_id BIGINT,
  tg_channel_url TEXT NOT NULL DEFAULT '',
  verified_broker BOOLEAN NOT NULL DEFAULT FALSE,
  priority BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS leads (
  id BIGSERIAL PRIMARY KEY,
  source TEXT NOT NULL DEFAULT 'web',
  tg_chat_id TEXT NOT NULL DEFAULT '',
  tg_username TEXT NOT NULL DEFAULT '',
  name TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  query TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL DEFAULT '',
  deal_type TEXT NOT NULL DEFAULT '',
  max_price BIGINT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_listings_created_at ON listings(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_listings_city_type ON listings(city, deal_type);
