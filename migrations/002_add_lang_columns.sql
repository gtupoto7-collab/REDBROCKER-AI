BEGIN;

ALTER TABLE IF EXISTS users
  ADD COLUMN IF NOT EXISTS preferred_lang VARCHAR(8) NOT NULL DEFAULT 'bg';

ALTER TABLE IF EXISTS listings
  ADD COLUMN IF NOT EXISTS lang VARCHAR(8) NOT NULL DEFAULT 'bg';

UPDATE users
SET preferred_lang = 'bg'
WHERE preferred_lang IS NULL OR BTRIM(preferred_lang) = '';

UPDATE listings
SET lang = 'bg'
WHERE lang IS NULL OR BTRIM(lang) = '';

CREATE INDEX IF NOT EXISTS idx_users_preferred_lang
  ON users (preferred_lang);

CREATE INDEX IF NOT EXISTS idx_listings_lang
  ON listings (lang);

COMMIT;
