const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DATA_DIR = path.join(__dirname, 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const LISTINGS_FILE = path.join(DATA_DIR, 'listings.json');
const LEADS_FILE = path.join(DATA_DIR, 'leads.json');

let pool = null;
let pgReady = false;

function readJsonSafe(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return fallback;
  }
}

function writeJsonSafe(file, data) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf8');
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  const parts = String(storedHash || '').split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(String(password), salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

async function initDb() {
  const connStr = process.env.DATABASE_URL;
  if (!connStr) {
    console.log('[db] DATABASE_URL not set — using JSON fallback in ./data');
    return false;
  }
  try {
    const { Pool } = require('pg');
    pool = new Pool({
      connectionString: connStr,
      ssl: process.env.PGSSL === 'disable' ? false : { rejectUnauthorized: false }
    });
    const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
    await pool.query(schemaSql);
    pgReady = true;
    console.log('[db] PostgreSQL connected and schema verified.');
    return true;
  } catch (err) {
    console.error('[db] PostgreSQL init failed, falling back to JSON:', err.message);
    pgReady = false;
    return false;
  }
}

function isPgEnabled() {
  return Boolean(pgReady && pool);
}

async function createUser({ email, password, role = 'broker', name = '', agencyName = '', bulstat = '', phone = '', logoUrl = '' }) {
  const normEmail = String(email || '').trim().toLowerCase();
  if (!normEmail || !password) throw new Error('Изискват се имейл и парола.');
  const passwordHash = hashPassword(password);

  if (isPgEnabled()) {
    const { rows } = await pool.query(
      `INSERT INTO users (email, password_hash, role, name, agency_name, bulstat, phone, logo_url)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
       RETURNING id, email, role, name, agency_name, bulstat, phone, logo_url, verified, created_at`,
      [normEmail, passwordHash, role, name, agencyName, bulstat, phone, logoUrl]
    );
    return rows[0];
  }

  const users = readJsonSafe(USERS_FILE, []);
  if (users.some((u) => u.email === normEmail)) throw new Error('Потребител с този имейл вече съществува.');
  const user = {
    id: Date.now(),
    email: normEmail,
    password_hash: passwordHash,
    role,
    name,
    agency_name: agencyName,
    bulstat,
    phone,
    logo_url: logoUrl,
    verified: false,
    created_at: new Date().toISOString()
  };
  users.unshift(user);
  writeJsonSafe(USERS_FILE, users);
  const { password_hash, ...safe } = user;
  return safe;
}

async function authenticateUser(email, password) {
  const normEmail = String(email || '').trim().toLowerCase();
  if (isPgEnabled()) {
    const { rows } = await pool.query('SELECT * FROM users WHERE email = $1 LIMIT 1', [normEmail]);
    const user = rows[0];
    if (!user || !verifyPassword(password, user.password_hash)) return null;
    const { password_hash, ...safe } = user;
    return safe;
  }
  const users = readJsonSafe(USERS_FILE, []);
  const user = users.find((u) => u.email === normEmail);
  if (!user || !verifyPassword(password, user.password_hash)) return null;
  const { password_hash, ...safe } = user;
  return safe;
}

async function getUserById(id) {
  if (isPgEnabled()) {
    const { rows } = await pool.query(
      'SELECT id, email, role, name, agency_name, bulstat, phone, logo_url, verified, created_at FROM users WHERE id = $1 LIMIT 1',
      [id]
    );
    return rows[0] || null;
  }
  const users = readJsonSafe(USERS_FILE, []);
  const user = users.find((u) => String(u.id) === String(id));
  if (!user) return null;
  const { password_hash, ...safe } = user;
  return safe;
}

async function listListings({ city = '', dealType = '', q = '', limit = 100 } = {}) {
  if (isPgEnabled()) {
    const conds = [];
    const params = [];
    if (city) { params.push(`%${city}%`); conds.push(`city ILIKE $${params.length}`); }
    if (dealType) { params.push(`%${dealType}%`); conds.push(`deal_type ILIKE $${params.length}`); }
    if (q) {
      params.push(`%${q}%`);
      const p = `$${params.length}`;
      conds.push(`(title ILIKE ${p} OR description ILIKE ${p} OR publisher_name ILIKE ${p} OR agency_name ILIKE ${p})`);
    }
    params.push(Math.min(Number(limit) || 100, 500));
    const where = conds.length ? `WHERE ${conds.join(' AND ')}` : '';
    const { rows } = await pool.query(
      `SELECT * FROM listings ${where} ORDER BY verified_broker DESC, priority DESC, created_at DESC LIMIT $${params.length}`,
      params
    );
    return rows;
  }

  let items = readJsonSafe(LISTINGS_FILE, []);
  if (city) items = items.filter((x) => String(x.city || '').toLowerCase().includes(city.toLowerCase()));
  if (dealType) items = items.filter((x) => String(x.deal_type || x.type || '').toLowerCase().includes(dealType.toLowerCase()));
  if (q) {
    const ql = q.toLowerCase();
    items = items.filter((x) =>
      [x.title, x.description, x.publisher_name, x.agency_name, x.city].some((v) => String(v || '').toLowerCase().includes(ql))
    );
  }
  return items.slice(0, Number(limit) || 100);
}

async function createListing(item) {
  if (isPgEnabled()) {
    const { rows } = await pool.query(
      `INSERT INTO listings (
        user_id, title, city, deal_type, author_role, publisher_name, agency_name, bulstat,
        crest_url, unverified_check, price, sqm, phone, description,
        external_listing_url, video_url, social_platform, video_embed_url,
        tg_channel_message_id, tg_channel_url, verified_broker, priority
      ) VALUES (
        $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22
      ) RETURNING *`,
      [
        item.user_id || null, item.title, item.city || '', item.deal_type || 'Продава',
        item.author_role || 'Частно лице', item.publisher_name || '', item.agency_name || '',
        item.bulstat || '', item.crest_url || '', Boolean(item.unverified_check),
        Number(item.price) || 0, Number(item.sqm) || 0, item.phone || '', item.description || '',
        item.external_listing_url || '', item.video_url || '', item.social_platform || '',
        item.video_embed_url || '', item.tg_channel_message_id || null, item.tg_channel_url || '',
        Boolean(item.verified_broker), Boolean(item.priority)
      ]
    );
    return rows[0];
  }

  const items = readJsonSafe(LISTINGS_FILE, []);
  const record = { id: Date.now(), created_at: new Date().toISOString(), ...item };
  items.unshift(record);
  writeJsonSafe(LISTINGS_FILE, items.slice(0, 5000));
  return record;
}

async function updateListingChannelLink(id, messageId, url) {
  if (isPgEnabled()) {
    const { rows } = await pool.query(
      'UPDATE listings SET tg_channel_message_id = $2, tg_channel_url = $3 WHERE id = $1 RETURNING *',
      [id, messageId, url]
    );
    return rows[0] || null;
  }
  const items = readJsonSafe(LISTINGS_FILE, []);
  const target = items.find((x) => String(x.id) === String(id));
  if (!target) return null;
  target.tg_channel_message_id = messageId;
  target.tg_channel_url = url;
  writeJsonSafe(LISTINGS_FILE, items);
  return target;
}

async function createLead(lead) {
  if (isPgEnabled()) {
    const { rows } = await pool.query(
      `INSERT INTO leads (source, tg_chat_id, tg_username, name, phone, query, city, deal_type, max_price)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
      [
        lead.source || 'web', lead.tgChatId || '', lead.tgUsername || '', lead.name || '',
        lead.phone || '', lead.query || '', lead.city || '', lead.type || '', Number(lead.maxPrice) || 0
      ]
    );
    return rows[0];
  }
  const items = readJsonSafe(LEADS_FILE, []);
  const record = { id: Date.now(), created_at: new Date().toISOString(), ...lead };
  items.unshift(record);
  writeJsonSafe(LEADS_FILE, items.slice(0, 2000));
  return record;
}

module.exports = {
  initDb,
  isPgEnabled,
  createUser,
  authenticateUser,
  getUserById,
  listListings,
  createListing,
  updateListingChannelLink,
  createLead
};
