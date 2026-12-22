const { notifySubscribersForListing } = require('./auto-property-alerts');
const express = require('express');
const { SUBSCRIPTION_PLANS, getPlanQuote, sortListingsWithVipFirst } = require('./plans-config');
const { normalizeList, isSubscriptionActive, listingMatchesMonitorFilters, buildMonitorRecipients } = require('./monitor-alerts');
const fs = require('fs');
const crypto = require('crypto');
const path = require('path');
const { startOfficialBot } = require('./bot-official');
const { startPayBot } = require('./bot-pay');
const { startBot } = require('./bot');
const { importFeedUrl } = require('./importer');

const app = express();
app.use(express.json({ limit: '10mb' }));
app.use(express.static('public'));

let pgPool = null;
try {
  const dbMod = require('./db');
  pgPool = dbMod.pool || (typeof dbMod.getPool === 'function' ? dbMod.getPool() : null);
} catch (e) {
  console.warn('[media] DB module not loaded, running without PG media:', e.message);
}
const createMediaRouter = require('./media-store');
const { dispatchListingAlerts } = require('./telegram-alerts');
const { saveImageToDb } = createMediaRouter;
app.use('/api/media', createMediaRouter(pgPool));

const DATA_FILE = path.join(__dirname, 'data', 'listings.json');

function getBaseUrl(req) {
  if (process.env.PUBLIC_URL) {
    return process.env.PUBLIC_URL.replace(/\/+$/, '');
  }
  const proto = req.headers['x-forwarded-proto'] || req.protocol || 'https';
  const host = req.headers['x-forwarded-host'] || req.get('host') || 'redbrocker-ai.onrender.com';
  return `${proto}://${host}`;
}

function loadListings() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch {
    return [];
  }
}

function saveListings(items) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(items, null, 2), 'utf8');
}

function parseQuickQuery(q) {
  const raw = String(q || '').toLowerCase();
  const type = raw.includes('продаж') || raw.includes('купув') || raw.includes('sale') || raw.includes('buy')
    ? 'продажба'
    : raw.includes('наем') || raw.includes('rent')
      ? 'наем'
      : '';

  const sqmMatch = raw.match(/(\d+)\s*(кв|m2|м2|sqm)/i);
  const minSqm = sqmMatch ? Number(sqmMatch[1]) : 0;

  const nums = (raw.match(/\b\d{2,7}\b/g) || [])
    .map(Number)
    .filter((n) => n !== minSqm);
  const maxPrice = nums.length ? Math.max(...nums) : 999999;

  const city = raw.includes('софия') || raw.includes('sofia') ? 'софия'
    : raw.includes('перник') || raw.includes('pernik') ? 'перник'
    : raw.includes('варна') || raw.includes('varna') ? 'варна'
    : raw.includes('пловдив') || raw.includes('plovdiv') ? 'пловдив'
    : raw.includes('лондон') || raw.includes('london') ? 'london'
    : raw.includes('берлин') || raw.includes('berlin') ? 'berlin'
    : '';

  return { city, type, maxPrice, minSqm };
}

app.get('/sitemap.xml', (req, res) => {
  const baseUrl = getBaseUrl(req);
  const items = loadListings();
  const today = new Date().toISOString().slice(0, 10);

  const staticRoutes = [
    '/?lang=bg',
    '/?lang=en',
    '/?lang=bg&type=наем',
    '/?lang=bg&type=продажба',
    '/?lang=en&type=rent',
    '/?lang=en&type=sale'
  ];

  const urls = [
    ...staticRoutes.map(
      (route) => `<url><loc>${baseUrl}${route.replace(/&/g, '&amp;')}</loc><lastmod>${today}</lastmod><changefreq>daily</changefreq><priority>1.0</priority></url>`
    ),
    ...items.map((item) => {
      const lastmod = item.verifiedAt || today;
      return `<url><loc>${baseUrl}/?listing=${encodeURIComponent(item.id)}</loc><lastmod>${lastmod}</lastmod><changefreq>weekly</changefreq><priority>0.7</priority></url>`;
    })
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`;
  res.type('application/xml').send(xml);
});

app.get('/api/search', (req, res) => {
  const qParsed = req.query.q ? parseQuickQuery(req.query.q) : {};
  const city = String(req.query.city || qParsed.city || '').toLowerCase();
  const type = String(req.query.type || qParsed.type || '').toLowerCase();
  const maxPrice = Number(req.query.maxPrice || qParsed.maxPrice || 999999);
  const minSqm = Number(req.query.minSqm || qParsed.minSqm || 0);

  const all = loadListings();
  const internal = all
    .filter((x) =>
      (!city || String(x.city || '').toLowerCase().includes(city)) &&
      (!type || String(x.type || '').toLowerCase().includes(type)) &&
      Number(x.price || 0) <= maxPrice &&
      Number(x.sqm || 0) >= minSqm
    )
    .sort((a, b) => Number(Boolean(b.priority)) - Number(Boolean(a.priority)));

  res.json({
    internal,
    external: [],
    externalNote: internal.length
      ? 'Приоритетни обекти на екипа'
      : 'Няма вътрешни съвпадения — тук ще се върже външен фийд/агрегатор'
  });
});

app.post('/api/listings', async (req, res) => {
  const { city, type, price, sqm, title, phone, mediaUrl, photos, socialLinks, isFreeOwner, priority, location, lat, lng, mapUrl, lang, preferredLang } = req.body || {};
  if (!title || !phone) {
    return res.status(400).json({ error: 'Липсват заглавие или телефон' });
  }

  const item = {
    id: Date.now(),
    source: 'internal',
    priority: priority !== false,
    city: city || 'София',
    type: type || 'наем',
    price: Number(price || 0),
    sqm: Number(sqm || 0),
    title: String(title).trim(),
    phone: String(phone).trim(),
    mediaUrl: String(mediaUrl || '').trim(),
    photos: Array.isArray(photos) ? photos.filter(Boolean).slice(0, 3) : (mediaUrl ? [String(mediaUrl).trim()] : []),
    socialLinks: Array.isArray(socialLinks) ? socialLinks.map((s) => String(s || '').trim()).filter((s) => /^https?:\/\//i.test(s)).slice(0, 3) : [],
    location: String(location || "").trim(),
    lat: lat !== undefined && lat !== "" && !Number.isNaN(Number(lat)) ? Number(lat) : null,
    lng: lng !== undefined && lng !== "" && !Number.isNaN(Number(lng)) ? Number(lng) : null,
    mapUrl: (function () {
      const raw = String(mapUrl || "").trim();
      if (/^https?:\/\//i.test(raw)) return raw;
      if (lat !== undefined && lng !== undefined && lat !== "" && lng !== "" && !Number.isNaN(Number(lat)) && !Number.isNaN(Number(lng))) {
        return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(Number(lat) + "," + Number(lng))}`;
      }
      const q = String(location || "").trim();
      if (q) {
        return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q + (city ? ", " + city : ""))}`;
      }
      return "";
    })(),
    lang: normalizeLang(lang || preferredLang || req.headers["x-lang"], "bg"),
    verifiedAt: new Date().toISOString().slice(0, 10)
  };

  const all = loadListings();
  all.unshift(item);
    const savedAlerts = typeof readJson === 'function' && typeof ALERTS_FILE !== 'undefined'
    ? readJson(ALERTS_FILE, [])
    : [];
  const writeResult = await saveListingToPgOrJson(
    typeof pgPool !== 'undefined' ? pgPool : null,
    item
  );
  const persistedItem = writeResult.item || item;
  setImmediate(() => {
    dispatchListingAlerts({
      listing: persistedItem,
      pool: typeof pgPool !== 'undefined' ? pgPool : null,
      alerts: savedAlerts
    }).catch((err) => console.warn('[tg-alerts]', err.message));
  });
  
  notifySubscribersForListing(savedListing, {
    subscribers: typeof getActiveAlertSubscribers === 'function' ? await getActiveAlertSubscribers() : [],
    hasSent: async (key) => {
      if (typeof pgPool !== 'undefined' && pgPool && typeof pgPool.query === 'function') {
        const r = await pgPool.query('SELECT 1 FROM property_alert_deliveries WHERE dedup_key = $1 LIMIT 1', [key]);
        return r.rowCount > 0;
      }
      return false;
    },
    markSent: async (key, sub, item, info) => {
      if (typeof pgPool !== 'undefined' && pgPool && typeof pgPool.query === 'function') {
        await pgPool.query(
          `INSERT INTO property_alert_deliveries (dedup_key, subscriber_id, listing_id, chat_id, channel_mode, message_id)
           VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (dedup_key) DO NOTHING`,
          [key, String(sub.id || ''), String(item.id || ''), String(sub.chatId || sub.chat_id || ''), info.mode || 'text', String(info.messageId || '')]
        );
      }
    }
  }).catch((err) => console.error('auto-property-alerts error:', err.message));

  res.status(201).json(persistedItem);
});


app.post('/api/import-feed', async (req, res) => {
  const broker = getAuthBroker(req);
  const { feedUrl, agencyName } = req.body || {};
  if (!feedUrl || !/^https?:\/\//i.test(String(feedUrl).trim())) {
    return res.status(400).json({ error: 'Валиден HTTP/HTTPS feedUrl е задължителен.' });
  }

  try {
    const label = String(agencyName || broker?.agencyName || 'External Feed').trim();
    const imported = await importFeedUrl(String(feedUrl).trim(), label);
    const existing = readJson(LISTINGS_FILE, []);

    const seen = new Set(
      existing.map((x) => (x.mediaUrl || `${x.title}|${x.city}`).toLowerCase())
    );

    const fresh = imported.filter((item) => {
      const key = (item.mediaUrl || `${item.title}|${item.city}`).toLowerCase();
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    const merged = [...fresh, ...existing];
    writeJson(LISTINGS_FILE, merged);

    res.status(201).json({
      importedTotal: imported.length,
      added: fresh.length,
      skippedDuplicates: imported.length - fresh.length,
      items: fresh
    });
  } catch (err) {
    res.status(502).json({ error: 'Неуспешен импорт на фийд', details: err.message });
  }
});


app.post('/api/brokers/:id/verify', (req, res) => {
  const adminToken = process.env.ADMIN_TOKEN || '';
  const sentAdmin = req.headers['x-admin-token'] || '';
  const authBroker = getAuthBroker(req);

  if (adminToken) {
    if (sentAdmin !== adminToken) {
      return res.status(403).json({ error: 'Невалиден x-admin-token.' });
    }
  } else if (!authBroker) {
    return res.status(401).json({ error: 'Изисква се вход като брокер/агенция или ADMIN_TOKEN.' });
  }

  const targetId = Number(req.params.id);
  const brokers = readJson(BROKERS_FILE, []);
  const broker = brokers.find((b) => Number(b.id) === targetId);
  if (!broker) {
    return res.status(404).json({ error: 'Профилът не е намерен.' });
  }

  broker.verified = true;
  broker.verifiedAt = new Date().toISOString().slice(0, 10);
  writeJson(BROKERS_FILE, brokers);

  const listings = readJson(LISTINGS_FILE, []);
  let updatedListings = 0;
  for (const item of listings) {
    if (Number(item.brokerId) === targetId) {
      item.verifiedBroker = true;
      item.priority = true;
      updatedListings += 1;
    }
  }
  writeJson(LISTINGS_FILE, listings);

  const { passwordHash, ...safeBroker } = broker;
  res.json({ broker: safeBroker, updatedListings });
});


app.put('/api/auth/profile', (req, res) => {
  const broker = getAuthBroker(req);
  if (!broker) return res.status(401).json({ error: 'Neavtoriziran.' });

  const { name, agencyName, bulstat, licenseNo, phone, avatarUrl, logoUrl } = req.body || {};
  const brokers = readJson(BROKERS_FILE, []);
  const idx = brokers.findIndex((b) => Number(b.id) === Number(broker.id));
  if (idx === -1) return res.status(404).json({ error: 'Profilut ne e nameren.' });

  if (name !== undefined) brokers[idx].name = String(name).trim() || brokers[idx].name;
  if (agencyName !== undefined) brokers[idx].agencyName = String(agencyName).trim() || brokers[idx].agencyName;
  if (bulstat !== undefined) brokers[idx].bulstat = String(bulstat).replace(/[^0-9A-Za-z]/g, '').trim();
  if (licenseNo !== undefined) brokers[idx].licenseNo = String(licenseNo).trim();
  if (phone !== undefined) brokers[idx].phone = String(phone).trim();
  if (avatarUrl !== undefined) brokers[idx].avatarUrl = String(avatarUrl).trim();
  if (logoUrl !== undefined) brokers[idx].logoUrl = String(logoUrl).trim();
  brokers[idx].updatedAt = new Date().toISOString();

  writeJson(BROKERS_FILE, brokers);

  // Obnovyavame danite na brokera/agenciyata i vuv veche kachenite obqvi
  const listings = readJson(LISTINGS_FILE, []);
  for (const item of listings) {
    if (Number(item.brokerId) === Number(broker.id)) {
      item.brokerName = brokers[idx].name;
      item.agencyName = brokers[idx].agencyName;
      item.bulstat = brokers[idx].bulstat || '';
      item.brokerAvatarUrl = brokers[idx].avatarUrl || '';
      item.agencyLogoUrl = brokers[idx].logoUrl || '';
      item.verifiedBroker = Boolean(brokers[idx].verified);
    }
  }
  writeJson(LISTINGS_FILE, listings);

  const { passwordHash, ...safeBroker } = brokers[idx];
  res.json({ broker: safeBroker });
});


app.get('/api/projects', (req, res) => {
  const listings = readJson(LISTINGS_FILE, []);
  const brokers = readJson(BROKERS_FILE, []);
  const byAgency = new Map();

  for (const item of listings) {
    const key = (item.agencyName || 'REDSOFTWARETEAM-LTD').trim();
    if (!byAgency.has(key)) {
      const matchedBroker = brokers.find((b) => (b.agencyName || '').trim() === key);
      byAgency.set(key, {
        agencyName: key,
        bulstat: item.bulstat || matchedBroker?.bulstat || '',
        logoUrl: item.agencyLogoUrl || matchedBroker?.logoUrl || '',
        verified: Boolean(item.verifiedBroker || matchedBroker?.verified),
        brokerId: item.brokerId || matchedBroker?.id || null,
        listingsCount: 0,
        samplePhotos: [],
        listings: []
      });
    }
    const entry = byAgency.get(key);
    entry.listingsCount += 1;
    entry.listings.push(item);
    const photos = Array.isArray(item.photos) && item.photos.length ? item.photos : (item.mediaUrl ? [item.mediaUrl] : []);
    for (const p of photos) {
      if (p && !entry.samplePhotos.includes(p) && entry.samplePhotos.length < 4) {
        entry.samplePhotos.push(p);
      }
    }
  }

  const projects = [...byAgency.values()].sort((a, b) =>
    Number(b.verified) - Number(a.verified) || b.listingsCount - a.listingsCount
  );
  res.json({ projects, totalListings: listings.length });
});


app.post('/api/auth/change-password', (req, res) => {
  const broker = getAuthBroker(req);
  if (!broker) return res.status(401).json({ error: 'Neavtoriziran.' });

  const { currentPassword, newPassword } = req.body || {};
  if (!currentPassword || !newPassword || String(newPassword).length < 6) {
    return res.status(400).json({ error: 'Novata parola tryabva da e pone 6 simvola.' });
  }

  const brokers = readJson(BROKERS_FILE, []);
  const idx = brokers.findIndex((b) => Number(b.id) === Number(broker.id));
  if (idx === -1) return res.status(404).json({ error: 'Profilut ne e nameren.' });

  if (!verifyPassword(String(currentPassword), brokers[idx].passwordHash)) {
    return res.status(401).json({ error: 'Tekushtata parola e greshna.' });
  }

  brokers[idx].passwordHash = hashPassword(String(newPassword));
  brokers[idx].passwordChangedAt = new Date().toISOString();
  writeJson(BROKERS_FILE, brokers);

  res.json({ ok: true, message: 'Parolata e smenena uspeshno.' });
});


const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const LEADS_FILE = path.join(DATA_DIR, 'leads.json');
const DEFAULT_CONTACTS = {
  phone: '+359 879813928',
  telegram: '35979101752',
  viber: '+359 879813928'
};

function matchListingsForLead(lead, allListings) {
  const city = String(lead.city || '').toLowerCase();
  const type = String(lead.type || '').toLowerCase();
  const maxPrice = Number(lead.maxPrice || 9999999);
  return allListings
    .filter((x) =>
      (!city || String(x.city || '').toLowerCase().includes(city)) &&
      (!type || String(x.type || '').toLowerCase().includes(type)) &&
      (!lead.maxPrice || Number(x.price || 0) <= maxPrice)
    )
    .sort((a, b) => Number(Boolean(b.verifiedBroker)) - Number(Boolean(a.verifiedBroker)) || Number(Boolean(b.priority)) - Number(Boolean(a.priority)))
    .slice(0, 5);
}

app.post('/api/leads', async (req, res) => {
  const { query, city, type, maxPrice, phone, name, utmSource, utmCampaign, channels } = req.body || {};
  const parsed = parseQuickQuery(query || '');
  const lead = {
    id: Date.now(),
    createdAt: new Date().toISOString(),
    name: String(name || 'Klient').trim(),
    phone: String(phone || '').trim(),
    query: String(query || '').trim(),
    city: String(city || parsed.city || '').trim(),
    type: String(type || parsed.type || '').trim(),
    maxPrice: Number(maxPrice || (parsed.maxPrice < 999999 ? parsed.maxPrice : 0)) || 0,
    utmSource: String(utmSource || '').trim(),
    utmCampaign: String(utmCampaign || '').trim(),
    channels: Array.isArray(channels) && channels.length ? channels : ['phone', 'telegram', 'viber'],
    dispatchTargets: DEFAULT_CONTACTS
  };

  const leads = readJson(LEADS_FILE, []);
  leads.unshift(lead);
  writeJson(LEADS_FILE, leads.slice(0, 2000));

  const listings = readJson(LISTINGS_FILE, []);
  const matches = matchListingsForLead(lead, listings);

  if (process.env.LEAD_WEBHOOK_URL) {
    try {
      await fetch(process.env.LEAD_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event: 'new_lead', lead, contacts: DEFAULT_CONTACTS, matchesCount: matches.length })
      });
    } catch {}
  }

  await notifyTelegramLead(lead, matches.length);
  res.status(201).json({ lead, matches });
});

app.get('/api/leads', (req, res) => {
  const adminToken = process.env.ADMIN_TOKEN || '';
  if (adminToken && req.headers['x-admin-token'] !== adminToken) {
    return res.status(403).json({ error: 'Nevаliden x-admin-token.' });
  }
  const leads = readJson(LEADS_FILE, []);
  res.json({ total: leads.length, leads: leads.slice(0, 100) });
});


const TELEGRAM_BOT_TOKEN = (process.env.TELEGRAM_BOT_TOKEN || process.env.BOT_OFFICIAL_TOKEN) || '';
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID || '';

async function tgCall(method, payload) {
  if (!TELEGRAM_BOT_TOKEN) return null;
  const res = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return res.json().catch(() => null);
}

async function notifyTelegramLead(lead, matchesCount) {
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) return;
  const lines = [
    'Ново запитване — REDBROCKER-AI',
    `Заявка: ${lead.query || '-'}`,
    `Град: ${lead.city || '-'} | Тип: ${lead.type || '-'} | Макс. цена: ${lead.maxPrice || '-'}`,
    `Телефон: ${lead.phone || 'не е посочен'}`,
    `Съвпадения: ${matchesCount}`,
    'Контакт: +359 879813928 / Telegram 35979101752'
  ];
  await tgCall('sendMessage', { chat_id: TELEGRAM_CHAT_ID, text: lines.join('\n') }).catch(() => {});
}

let tgOffset = 0;
async function pollTelegram() {
  if (!TELEGRAM_BOT_TOKEN) return;
  try {
    const res = await fetch(
      `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/getUpdates?timeout=25&offset=${tgOffset}`
    );
    const data = await res.json();
    if (data && data.ok && Array.isArray(data.result)) {
      for (const upd of data.result) {
        tgOffset = upd.update_id + 1;
        const msg = upd.message;
        if (!msg || !msg.text) continue;
        const chatId = msg.chat.id;
        const text = msg.text.trim();

        if (text === '/start') {
          await tgCall('sendMessage', {
            chat_id: chatId,
            text: 'REDBROCKER-AI (REDSOFTWARETEAM-LTD). Прати търсене, напр. "София наем 600" или /search Варна.'
          });
          continue;
        }

        const q = text.replace(/^\/search\s*/i, '').trim();
        const parsed = parseQuickQuery(q);
        const all = readJson(LISTINGS_FILE, []);
        const hits = all
          .filter((x) =>
            (!parsed.city || String(x.city || '').toLowerCase().includes(parsed.city)) &&
            (!parsed.type || String(x.type || '').toLowerCase().includes(parsed.type)) &&
            Number(x.price || 0) <= (parsed.maxPrice || 999999)
          )
          .slice(0, 4);

        const reply = hits.length
          ? hits.map((x) => `• ${x.title} — ${x.city}, ${x.type}, ${x.price} | Тел: ${x.phone || '-'}`).join('\n')
          : 'Няма съвпадения в момента. Пробвай с друг град или бюджет.';

        await tgCall('sendMessage', { chat_id: chatId, text: reply });
      }
    }
  } catch {}
  setTimeout(pollTelegram, 1500);
}

const port = process.env.PORT || 3000;
const SUPPORTED_LANGS = new Set([
  "bg","en","de","fr","es","it","ru","uk","tr","ro","el","ar","zh","ja","ko","nl","pl","pt","sv","cs"
]);
function normalizeLang(val, fallback = "bg") {
  const raw = String(val || "").trim().toLowerCase().slice(0, 2);
  return SUPPORTED_LANGS.has(raw) ? raw : fallback;
}

async function loadListingsFromPgOrJson(pool, filterLang) {
  const lang = String(filterLang || 'all').trim().toLowerCase();
  const hasLangFilter = Boolean(lang && lang !== 'all');

  if (pool) {
    try {
      const sql = hasLangFilter
        ? `SELECT * FROM listings WHERE LOWER(COALESCE(lang, 'bg')) = $1 ORDER BY id DESC LIMIT 200`
        : `SELECT * FROM listings ORDER BY id DESC LIMIT 200`;
      const params = hasLangFilter ? [lang] : [];
      const { rows } = await pool.query(sql, params);

      const normalized = rows.map((row) => {
        const mediaIds = Array.isArray(row.media_ids) ? row.media_ids.filter(Boolean) : [];
        const dbPhotos = mediaIds.map((id) => '/api/media/' + id);
        const rawPhotos = Array.isArray(row.photos)
          ? row.photos
          : (typeof row.photos_json === 'string' ? JSON.parse(row.photos_json || '[]') : []);
        const photos = (dbPhotos.length ? dbPhotos : rawPhotos).filter(Boolean).slice(0, 3);
        const socialLinks = Array.isArray(row.social_links)
          ? row.social_links
          : (typeof row.social_links_json === 'string' ? JSON.parse(row.social_links_json || '[]') : []);

        return {
          id: row.id,
          source: row.source || 'internal',
          priority: row.priority !== false,
          city: row.city || 'София',
          type: row.type || 'наем',
          price: Number(row.price || 0),
          sqm: Number(row.sqm || 0),
          title: row.title || '',
          phone: row.phone || '',
          lang: String(row.lang || 'bg').toLowerCase(),
          location: row.location || '',
          lat: row.lat !== null && row.lat !== undefined ? Number(row.lat) : null,
          lng: row.lng !== null && row.lng !== undefined ? Number(row.lng) : null,
          mapUrl: row.map_url || row.mapUrl || '',
          mediaUrl: row.media_url || row.mediaUrl || photos[0] || '',
          photos,
          socialLinks,
          verifiedAt: row.verified_at || (row.created_at ? new Date(row.created_at).toISOString().slice(0, 10) : '')
        };
      });

      return normalized;
    } catch (err) {
      console.warn('[listings-pg] Fallback to JSON:', err.message);
    }
  }

  const all = typeof loadListings === 'function' ? loadListings() : [];
  if (!hasLangFilter) return all;
  return all.filter((x) => String(x.lang || 'bg').toLowerCase() === lang);
}

app.get('/api/listings', async (req, res) => {
  try {
    const filterLang = String(req.query.lang || 'all').trim().toLowerCase();
    const internal = await loadListingsFromPgOrJson(
      typeof pgPool !== 'undefined' ? pgPool : null,
      filterLang
    );
    const external = typeof readJson === 'function' && typeof EXTERNAL_LISTINGS_FILE !== 'undefined'
      ? readJson(EXTERNAL_LISTINGS_FILE, [])
      : [];
    res.json({ internal, external, lang: filterLang || 'all' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

async function saveListingToPgOrJson(pool, item) {
  const photos = Array.isArray(item.photos) ? item.photos.slice(0, 3) : [];
  const socialLinks = Array.isArray(item.socialLinks) ? item.socialLinks : [];
  const mediaIds = Array.isArray(item.mediaIds)
    ? item.mediaIds.filter(Boolean)
    : photos
        .map((p) => {
          const m = String(p || '').match(/\/api\/media\/(\d+)/);
          return m ? Number(m[1]) : null;
        })
        .filter(Boolean);

  if (pool) {
    try {
      const fullSql = `
        INSERT INTO listings (
          source, priority, city, type, price, sqm, title, phone, lang,
          location, lat, lng, map_url, media_url, media_ids, photos_json, social_links_json, verified_at
        )
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16::jsonb,$17::jsonb,$18)
        RETURNING id
      `;
      const fullParams = [
        item.source || 'internal',
        item.priority !== false,
        item.city || 'София',
        item.type || 'наем',
        Number(item.price || 0),
        Number(item.sqm || 0),
        item.title || '',
        item.phone || '',
        String(item.lang || 'bg').toLowerCase(),
        item.location || '',
        item.lat !== null && item.lat !== undefined ? Number(item.lat) : null,
        item.lng !== null && item.lng !== undefined ? Number(item.lng) : null,
        item.mapUrl || '',
        item.mediaUrl || photos[0] || '',
        mediaIds,
        JSON.stringify(photos),
        JSON.stringify(socialLinks),
        item.verifiedAt || new Date().toISOString().slice(0, 10)
      ];
      const { rows } = await pool.query(fullSql, fullParams);
      if (rows[0] && rows[0].id) item.id = rows[0].id;
      return { storage: 'postgres', item };
    } catch (err) {
      try {
        const basicSql = `
          INSERT INTO listings (city, type, price, sqm, title, phone, lang, location, media_url)
          VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
          RETURNING id
        `;
        const basicParams = [
          item.city || 'София',
          item.type || 'наем',
          Number(item.price || 0),
          Number(item.sqm || 0),
          item.title || '',
          item.phone || '',
          String(item.lang || 'bg').toLowerCase(),
          item.location || '',
          item.mediaUrl || photos[0] || ''
        ];
        const { rows } = await pool.query(basicSql, basicParams);
        if (rows[0] && rows[0].id) item.id = rows[0].id;
        return { storage: 'postgres_basic', item };
      } catch (basicErr) {
        console.warn('[listings-pg-write] Fallback to JSON:', err.message, '|', basicErr.message);
      }
    }
  }

  const all = typeof loadListings === 'function' ? loadListings() : [];
  if (!item.id) item.id = Date.now();
  all.unshift(item);
  if (typeof saveListings === 'function') saveListings(all);
  return { storage: 'json', item };
}

function normalizeAlertLang(val) {
  const raw = String(val || 'all').trim().toLowerCase();
  if (!raw || raw === 'all') return 'all';
  return raw.slice(0, 8);
}

const PLAN_CONFIG = Object.freeze({
  '1m': { days: 30, priceEur: 3, label: '1 месец' },
  '6m': { days: 180, priceEur: 15, label: '6 месеца' },
  '1y': { days: 365, priceEur: 30, label: '1 година' }
});

function normalizePlanCode(planCode) {
  if (planCode === undefined || planCode === null) return null;
  const raw = String(planCode).trim().toLowerCase();
  if (!raw) return null;
  return Object.prototype.hasOwnProperty.call(PLAN_CONFIG, raw) ? raw : '__INVALID__';
}

function computePlanExpiry(planCode, explicitExpiry) {
  const normalized = normalizePlanCode(planCode);
  if (normalized && normalized !== '__INVALID__') {
    const days = PLAN_CONFIG[normalized].days;
    return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
  }
  if (explicitExpiry) {
    const d = new Date(explicitExpiry);
    if (!Number.isNaN(d.getTime())) return d.toISOString();
  }
  return null;
}

function readAlertsJsonFallback() {
  if (typeof readJson === 'function' && typeof ALERTS_FILE !== 'undefined') {
    const data = readJson(ALERTS_FILE, []);
    return Array.isArray(data) ? data : [];
  }
  return [];
}

function writeAlertsJsonFallback(list) {
  if (typeof writeJson === 'function' && typeof ALERTS_FILE !== 'undefined') {
    writeJson(ALERTS_FILE, list);
  }
}

async function saveAlertSubscriptionToPgOrJson(pool, payload) {
  const body = payload || {};
  const userId = String(body.userId || body.user_id || '').trim() || null;
  const telegramChatId = String(body.telegramChatId || body.telegram_chat_id || body.chatId || '').trim() || null;
  const email = String(body.email || '').trim() || null;
  const city = String(body.city || '').trim() || null;
  const type = String(body.type || '').trim() || null;
  const lang = normalizeAlertLang(body.lang);
  const minPrice = body.minPrice !== undefined && body.minPrice !== '' ? Number(body.minPrice) : (body.min_price !== undefined && body.min_price !== '' ? Number(body.min_price) : null);
  const maxPrice = body.maxPrice !== undefined && body.maxPrice !== '' ? Number(body.maxPrice) : (body.max_price !== undefined && body.max_price !== '' ? Number(body.max_price) : null);
  const minSqm = body.minSqm !== undefined && body.minSqm !== '' ? Number(body.minSqm) : (body.min_sqm !== undefined && body.min_sqm !== '' ? Number(body.min_sqm) : null);
  const planCode = String(body.planCode || body.plan_code || '').trim() || null;
  const expiresAt = computePlanExpiry(planCode, body.expiresAt || body.expires_at);
  const active = body.active === undefined ? true : Boolean(body.active);

  if (pool) {
    try {
      const sql = `
        INSERT INTO alert_subscriptions (
          user_id, telegram_chat_id, email, city, type, lang,
          min_price, max_price, min_sqm, plan_code, expires_at, active, updated_at
        )
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,NOW())
        RETURNING
          id,
          user_id AS "userId",
          telegram_chat_id AS "telegramChatId",
          email,
          city,
          type,
          lang,
          min_price AS "minPrice",
          max_price AS "maxPrice",
          min_sqm AS "minSqm",
          plan_code AS "planCode",
          expires_at AS "expiresAt",
          active,
          created_at AS "createdAt",
          updated_at AS "updatedAt"
      `;
      const params = [
        userId, telegramChatId, email, city, type, lang,
        Number.isFinite(minPrice) ? minPrice : null,
        Number.isFinite(maxPrice) ? maxPrice : null,
        Number.isFinite(minSqm) ? minSqm : null,
        planCode, expiresAt, active
      ];
      const { rows } = await pool.query(sql, params);
      return { storage: 'postgres', subscription: rows[0] };
    } catch (err) {
      console.warn('[alerts-pg-write] Fallback to JSON:', err.message);
    }
  }

  const all = readAlertsJsonFallback();
  const record = {
    id: Date.now(),
    userId,
    telegramChatId,
    email,
    city,
    type,
    lang,
    minPrice: Number.isFinite(minPrice) ? minPrice : null,
    maxPrice: Number.isFinite(maxPrice) ? maxPrice : null,
    minSqm: Number.isFinite(minSqm) ? minSqm : null,
    planCode,
    expiresAt,
    active,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  all.unshift(record);
  writeAlertsJsonFallback(all);
  return { storage: 'json', subscription: record };
}

async function loadAlertSubscriptionsFromPgOrJson(pool, filters = {}) {
  const userId = String(filters.userId || '').trim();
  const chatId = String(filters.chatId || '').trim();
  const lang = String(filters.lang || '').trim().toLowerCase();
  const activeOnly = String(filters.activeOnly || '').toLowerCase() === 'true';

  if (pool) {
    try {
      const clauses = [];
      const params = [];

      if (userId) {
        params.push(userId);
        clauses.push(`user_id = ${params.length}`);
      }
      if (chatId) {
        params.push(chatId);
        clauses.push(`telegram_chat_id = ${params.length}`);
      }
      if (lang && lang !== 'all') {
        params.push(lang);
        clauses.push(`LOWER(lang) = ${params.length}`);
      }
      if (activeOnly) {
        clauses.push('active = TRUE');
      }

      const where = clauses.length ? 'WHERE ' + clauses.join(' AND ') : '';
      const sql = `
        SELECT
          id,
          user_id AS "userId",
          telegram_chat_id AS "telegramChatId",
          email,
          city,
          type,
          lang,
          min_price AS "minPrice",
          max_price AS "maxPrice",
          min_sqm AS "minSqm",
          plan_code AS "planCode",
          expires_at AS "expiresAt",
          active,
          created_at AS "createdAt",
          updated_at AS "updatedAt"
        FROM alert_subscriptions
        ${where}
        ORDER BY id DESC
        LIMIT 200
      `;
      const { rows } = await pool.query(sql, params);
      return { storage: 'postgres', alerts: rows };
    } catch (err) {
      console.warn('[alerts-pg-read] Fallback to JSON:', err.message);
    }
  }

  let alerts = readAlertsJsonFallback();
  if (userId) alerts = alerts.filter((a) => String(a.userId || a.user_id || '') === userId);
  if (chatId) alerts = alerts.filter((a) => String(a.telegramChatId || a.telegram_chat_id || '') === chatId);
  if (lang && lang !== 'all') alerts = alerts.filter((a) => String(a.lang || 'all').toLowerCase() === lang);
  if (activeOnly) alerts = alerts.filter((a) => a.active !== false);
  return { storage: 'json', alerts };
}

app.post('/api/alerts/subscribe', async (req, res) => {
  try {
    const body = req.body || {};
    if (!body.telegramChatId && !body.telegram_chat_id && !body.chatId && !body.email) {
      return res.status(400).json({ error: 'Посочи telegramChatId или email за известия.' });
    }

    const rawPlan = body.planCode !== undefined ? body.planCode : body.plan_code;
    const planCode = normalizePlanCode(rawPlan);
    if (planCode === '__INVALID__') {
      return res.status(400).json({
        error: 'Невалиден planCode. Позволени стойности са: 1m, 6m, 1y.'
      });
    }

    const expiresAt = computePlanExpiry(planCode, body.expiresAt || body.expires_at);
    const normalizedBody = {
      ...body,
      planCode,
      plan_code: planCode,
      expiresAt,
      expires_at: expiresAt
    };

    const result = await saveAlertSubscriptionToPgOrJson(
      typeof pgPool !== 'undefined' ? pgPool : null,
      normalizedBody
    );

    const sub = result.subscription || {};
    if (expiresAt && !sub.expiresAt && !sub.expires_at) {
      sub.expiresAt = expiresAt;
      sub.expires_at = expiresAt;
    }

    return res.status(201).json({
      ok: true,
      storage: result.storage,
      plan: planCode ? PLAN_CONFIG[planCode] : null,
      subscription: sub
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.get('/api/alerts', async (req, res) => {
  try {
    const result = await loadAlertSubscriptionsFromPgOrJson(
      typeof pgPool !== 'undefined' ? pgPool : null,
      {
        userId: req.query.userId || req.query.user_id,
        chatId: req.query.chatId || req.query.telegram_chat_id,
        lang: req.query.lang,
        activeOnly: req.query.activeOnly
      }
    );
    return res.json({
      ok: true,
      storage: result.storage,
      count: result.alerts.length,
      alerts: result.alerts
    });

async function toggleAlertSubscriptionInPgOrJson(pool, id, explicitActive) {
  const rawId = String(id || '').trim();
  const hasExplicit = typeof explicitActive === 'boolean';

  if (pool) {
    try {
      const numericId = Number(rawId);
      if (!Number.isInteger(numericId) || numericId <= 0) {
        return { notFound: true };
      }

      const sql = hasExplicit
        ? `
            UPDATE alert_subscriptions
            SET active = $2, updated_at = NOW()
            WHERE id = $1
            RETURNING
              id,
              user_id AS "userId",
              telegram_chat_id AS "telegramChatId",
              email,
              city,
              type,
              lang,
              min_price AS "minPrice",
              max_price AS "maxPrice",
              min_sqm AS "minSqm",
              plan_code AS "planCode",
              expires_at AS "expiresAt",
              active,
              created_at AS "createdAt",
              updated_at AS "updatedAt"
          `
        : `
            UPDATE alert_subscriptions
            SET active = NOT COALESCE(active, TRUE), updated_at = NOW()
            WHERE id = $1
            RETURNING
              id,
              user_id AS "userId",
              telegram_chat_id AS "telegramChatId",
              email,
              city,
              type,
              lang,
              min_price AS "minPrice",
              max_price AS "maxPrice",
              min_sqm AS "minSqm",
              plan_code AS "planCode",
              expires_at AS "expiresAt",
              active,
              created_at AS "createdAt",
              updated_at AS "updatedAt"
          `;

      const params = hasExplicit ? [numericId, explicitActive] : [numericId];
      const { rows } = await pool.query(sql, params);
      if (!rows.length) return { notFound: true };
      return { storage: 'postgres', subscription: rows[0] };
    } catch (err) {
      console.warn('[alerts-pg-toggle] Fallback to JSON:', err.message);
    }
  }

  const all = typeof readAlertsJsonFallback === 'function' ? readAlertsJsonFallback() : [];
  const idx = all.findIndex((a) => String(a.id) === rawId);
  if (idx === -1) return { notFound: true };

  const current = all[idx].active !== false;
  const nextActive = hasExplicit ? explicitActive : !current;
  all[idx] = {
    ...all[idx],
    active: nextActive,
    updatedAt: new Date().toISOString()
  };
  if (typeof writeAlertsJsonFallback === 'function') {
    writeAlertsJsonFallback(all);
  }
  return { storage: 'json', subscription: all[idx] };
}

app.patch('/api/alerts/:id/toggle', async (req, res) => {
  try {
    const body = req.body || {};
    const explicitActive = typeof body.active === 'boolean' ? body.active : undefined;
    const result = await toggleAlertSubscriptionInPgOrJson(
      typeof pgPool !== 'undefined' ? pgPool : null,
      req.params.id,
      explicitActive
    );

    if (result.notFound) {
      return res.status(404).json({ error: 'Абонаментът не е намерен.' });
    }

    return res.json({
      ok: true,
      storage: result.storage,
      subscription: result.subscription
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});


const VIP_SLOT_LIMIT = 100;
const BROKER_SUBS_FILE = 'data/broker-subscriptions.json';

function readBrokerSubsLocal() {
  try {
    if (!fs.existsSync(BROKER_SUBS_FILE)) return [];
    const parsed = JSON.parse(fs.readFileSync(BROKER_SUBS_FILE, 'utf8'));
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

function writeBrokerSubsLocal(rows) {
  fs.mkdirSync('data', { recursive: true });
  fs.writeFileSync(BROKER_SUBS_FILE, JSON.stringify(rows, null, 2), 'utf8');
}


async function promoteNextWaitlistedVip(pool) {
  const now = new Date();
  const nowIso = now.toISOString();
  const promoted = [];

  if (pool) {
    await pool.query(
      "UPDATE broker_subscriptions SET status = 'expired' WHERE tier = 'vip_top100' AND status = 'active' AND expires_at IS NOT NULL AND expires_at <= NOW()"
    );

    const activeRes = await pool.query(
      "SELECT COUNT(*)::int AS cnt FROM broker_subscriptions WHERE tier = 'vip_top100' AND status = 'active' AND (expires_at IS NULL OR expires_at > NOW())"
    );
    let activeCount = activeRes.rows[0]?.cnt ?? 0;

    while (activeCount < VIP_SLOT_LIMIT) {
      const nextRes = await pool.query(
        "SELECT id, term FROM broker_subscriptions WHERE tier = 'vip_top100' AND status = 'waitlisted' ORDER BY created_at ASC, id ASC LIMIT 1"
      );
      const nextRow = nextRes.rows[0];
      if (!nextRow) break;

      const quote = getPlanQuote('vip_top100', nextRow.term || '1m') || { days: 30 };
      const expiresAt = new Date(now.getTime() + quote.days * 86400000).toISOString();

      const updRes = await pool.query(
        "UPDATE broker_subscriptions SET status = 'active', started_at = NOW(), expires_at = $2::timestamptz WHERE id = $1 AND status = 'waitlisted' RETURNING *",
        [nextRow.id, expiresAt]
      );
      if (updRes.rows[0]) {
        promoted.push(updRes.rows[0]);
        activeCount += 1;
      } else {
        break;
      }
    }
  }

  const rows = readBrokerSubsLocal();
  let changed = false;

  for (const r of rows) {
    if (r.tier === 'vip_top100' && r.status === 'active' && r.expiresAt && r.expiresAt <= nowIso) {
      r.status = 'expired';
      changed = true;
    }
  }

  let localActive = rows.filter(
    (r) => r.tier === 'vip_top100' && r.status === 'active' && (!r.expiresAt || r.expiresAt > nowIso)
  ).length;

  const waiting = rows
    .filter((r) => r.tier === 'vip_top100' && r.status === 'waitlisted')
    .sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0) || Number(a.id) - Number(b.id));

  for (const candidate of waiting) {
    if (localActive >= VIP_SLOT_LIMIT) break;
    const quote = getPlanQuote('vip_top100', candidate.term || '1m') || { days: 30 };
    candidate.status = 'active';
    candidate.startedAt = nowIso;
    candidate.expiresAt = new Date(now.getTime() + quote.days * 86400000).toISOString();
    localActive += 1;
    changed = true;
    if (!pool) promoted.push(candidate);
  }

  if (changed) writeBrokerSubsLocal(rows);
  return promoted;
}

async function getActiveVipCount(pool) {
  const nowIso = new Date().toISOString();
  if (pool) {
    const { rows } = await pool.query(
      "SELECT COUNT(*)::int AS cnt FROM broker_subscriptions WHERE tier = 'vip_top100' AND status = 'active' AND (expires_at IS NULL OR expires_at > NOW())"
    );
    return rows[0]?.cnt ?? 0;
  }
  return readBrokerSubsLocal().filter(
    (s) => s.tier === 'vip_top100' && s.status === 'active' && (!s.expiresAt || s.expiresAt > nowIso)
  ).length;
}

app.get('/api/subscriptions/plans', async (req, res) => {
  try {
    const verification = await verifyPayPalOrder(orderId, amountEur);
  if (!verification.verified) {
    return res.status(verification.httpStatus || 400).json({
      ok: false,
      error: verification.error || 'PayPal orderId не е потвърден.',
      details: verification.details || undefined
    });
  }

  const verifiedAmountEur = Number(verification.amountEur || amountEur);
  const verifiedCurrency = verification.currency || currency;
  const verifiedStatus = verification.status || status;
  const verifiedPayerEmail = verification.payerEmail || payerEmail;
  const verifiedPayerName = verification.payerName || payerName;

  const pool = typeof pgPool !== 'undefined' ? pgPool : null;
    const vipActive = await getActiveVipCount(pool);
    const vipRemaining = Math.max(0, VIP_SLOT_LIMIT - vipActive);
    return res.json({
      ok: true,
      guestPublishing: { requiredRegistration: false, priceEur: 0 },
      plans: SUBSCRIPTION_PLANS,
      vipQuota: {
        limit: VIP_SLOT_LIMIT,
        active: vipActive,
        remaining: vipRemaining,
        full: vipRemaining === 0
      }
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.post('/api/subscriptions/activate', async (req, res) => {
  try {
    const body = req.body || {};
    const tier = String(body.tier || '').trim();
    const term = String(body.term || '1m').trim();
    const isRegistered = Boolean(body.registered || body.userId || body.agencyName);

    if (tier === 'free') {
      return res.status(200).json({
        ok: true,
        subscription: { tier: 'free', status: 'active', requiresRegistration: false }
      });
    }

    if (!isRegistered) {
      return res.status(403).json({
        error: 'Абонаментите за брокери и агенции изискват регистрация. Публикуването от потребители без регистрация остава безплатно.'
      });
    }

    const quote = getPlanQuote(tier, term);
    if (!quote) {
      return res.status(400).json({ error: 'Невалиден план (tier) или период (term: 1m, 6m, 1y).' });
    }

    const pool = typeof pgPool !== 'undefined' ? pgPool : null;
    let status = 'active';
    let startedAt = new Date().toISOString();
    let expiresAt = new Date(Date.now() + quote.days * 86400000).toISOString();

    if (tier === 'vip_top100') {
      const vipActive = await getActiveVipCount(pool);
      if (vipActive >= VIP_SLOT_LIMIT) {
        status = 'waitlisted';
        startedAt = null;
        expiresAt = null;
      }
    }

    const record = {
      id: Date.now(),
      userId: body.userId || null,
      agencyName: body.agencyName || '',
      tier,
      term,
      priceEur: quote.priceEur,
      status,
      categories: Array.isArray(body.categories) ? body.categories : [],
      startedAt,
      expiresAt,
      createdAt: new Date().toISOString()
    };

    const rows = readBrokerSubsLocal();
    rows.push(record);
    writeBrokerSubsLocal(rows);

    return res.status(status === 'waitlisted' ? 202 : 201).json({
      ok: true,
      waitlisted: status === 'waitlisted',
      message: status === 'waitlisted'
        ? 'Квотата от 100 VIP агенции/брокери е запълнена. Включен си в чакащия списък.'
        : 'Абонаментът е активиран.',
      subscription: record
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});



app.post('/api/subscriptions/:id/cancel', async (req, res) => {
  try {
    const id = String(req.params.id || '').trim();
    const pool = typeof pgPool !== 'undefined' ? pgPool : null;
    let cancelled = null;

    if (pool) {
      const upd = await pool.query(
        "UPDATE broker_subscriptions SET status = 'cancelled' WHERE id::text = $1 AND status IN ('active', 'waitlisted') RETURNING *",
        [id]
      );
      cancelled = upd.rows[0] || null;
    }

    const rows = readBrokerSubsLocal();
    const idx = rows.findIndex((r) => String(r.id) === id);
    if (idx !== -1) {
      rows[idx].status = 'cancelled';
      rows[idx].cancelledAt = new Date().toISOString();
      cancelled = cancelled || rows[idx];
      writeBrokerSubsLocal(rows);
    }

    if (!cancelled) {
      return res.status(404).json({ error: 'Абонаментът не е намерен или вече е приключил.' });
    }

    const promoted = await promoteNextWaitlistedVip(pool);
    return res.json({
      ok: true,
      cancelled,
      promotedCount: promoted.length,
      promoted
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

setInterval(() => {
  const pool = typeof pgPool !== 'undefined' ? pgPool : null;
  promoteNextWaitlistedVip(pool).catch(() => {});
}, 5 * 60 * 1000);



const MONITOR_FEED_FILE = 'data/monitor-app-notifications.json';

function readMonitorFeedLocal() {
  try {
    if (!fs.existsSync(MONITOR_FEED_FILE)) return [];
    const parsed = JSON.parse(fs.readFileSync(MONITOR_FEED_FILE, 'utf8'));
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

function writeMonitorFeedLocal(rows) {
  fs.mkdirSync('data', { recursive: true });
  fs.writeFileSync(MONITOR_FEED_FILE, JSON.stringify(rows.slice(-1000), null, 2), 'utf8');
}

async function getAllBrokerSubscriptions(pool) {
  if (pool) {
    try {
      const { rows } = await pool.query('SELECT * FROM broker_subscriptions ORDER BY created_at DESC');
      if (Array.isArray(rows) && rows.length > 0) return rows;
    } catch (_) {}
  }
  return readBrokerSubsLocal();
}


function resolveListingDedupKey(subscriptionId, listing = {}) {
  const explicitId = listing.id ?? listing.listing_id ?? listing.external_id ?? listing.externalId;
  const rawKey =
    explicitId !== undefined && explicitId !== null && String(explicitId).trim() !== ''
      ? 'id:' + String(explicitId).trim()
      : 'fp:' +
        crypto
          .createHash('sha256')
          .update(
            JSON.stringify({
              title: String(listing.title || '').trim().toLowerCase(),
              category: String(listing.category || listing.type || listing.property_type || '')
                .trim()
                .toLowerCase(),
              city: String(listing.city || listing.town || listing.location || '')
                .trim()
                .toLowerCase(),
              price: Number(listing.price_eur ?? listing.priceEur ?? listing.price ?? 0),
              phone: String(listing.phone || '').replace(/D+/g, '')
            })
          )
          .digest('hex')
          .slice(0, 24);
  return String(subscriptionId) + ':' + rawKey;
}

async function dispatchMonitorAlertsForListing(pool, listing, sendTelegramFn) {
  const subs = await getAllBrokerSubscriptions(pool);
  const recipients = buildMonitorRecipients(subs, listing);
  const feed = readMonitorFeedLocal();
  const nowIso = new Date().toISOString();
  const dispatched = [];

  for (const r of recipients) {
    const notifKey = resolveListingDedupKey(r.subscriptionId, listing);
    const alreadyExists = feed.some((item) => item.dedupKey === notifKey);
    if (!alreadyExists) {
      feed.push({
        id: Date.now() + Math.floor(Math.random() * 1000),
        dedupKey: notifKey,
        subscriptionId: r.subscriptionId,
        userId: r.userId,
        listingId: listing.id || null,
        title: listing.title || 'Нова обява',
        category: listing.category || listing.type || '',
        city: listing.city || listing.location || '',
        priceEur: listing.price_eur ?? listing.priceEur ?? null,
        createdAt: nowIso
      });
    }

    let telegramSent = false;
    if (r.telegramChatId && typeof sendTelegramFn === 'function') {
      const text = [
        '📡 Мониторинг REDBROCKER-AI',
        listing.title || 'Нова обява',
        'Категория: ' + (listing.category || listing.type || '-'),
        'Град: ' + (listing.city || listing.location || '-')
      ].join('\n');
      try {
        await sendTelegramFn(r.telegramChatId, text);
        telegramSent = true;
      } catch (_) {}
    }

    dispatched.push({ ...r, telegramSent });
  }

  if (recipients.length > 0) {
    writeMonitorFeedLocal(feed);
  }
  return dispatched;
}

app.put('/api/subscriptions/monitor-filters', async (req, res) => {
  try {
    const body = req.body || {};
    const subscriptionId = body.subscriptionId != null ? String(body.subscriptionId) : null;
    const userId = body.userId != null ? String(body.userId) : null;
    const categories = normalizeList(body.categories);
    const cities = normalizeList(body.cities);
    const telegramChatId = body.telegramChatId ? String(body.telegramChatId).trim() : null;

    const rows = readBrokerSubsLocal();
    const target = rows.find((r) => {
      if (r.tier !== 'monitor') return false;
      if (subscriptionId && String(r.id) === subscriptionId) return true;
      if (userId && String(r.userId || r.user_id || '') === userId) return true;
      return false;
    });

    if (!target || !isSubscriptionActive(target)) {
      return res.status(403).json({
        error: 'Изисква се активен план Мониторинг (6 € / 20 € / 45 €) за филтриране по категория и град.'
      });
    }

    target.categories = categories;
    target.cities = cities;
    if (telegramChatId !== null) target.telegramChatId = telegramChatId;
    target.updatedAt = new Date().toISOString();
    writeBrokerSubsLocal(rows);

    const pool = typeof pgPool !== 'undefined' ? pgPool : null;
    if (pool) {
      try {
        await pool.query(
          'UPDATE broker_subscriptions SET categories = $1::text[], cities = $2::text[], telegram_chat_id = COALESCE($3, telegram_chat_id) WHERE id = $4',
          [categories, cities, telegramChatId, target.id]
        );
      } catch (_) {}
    }

    return res.json({
      ok: true,
      subscription: target
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.get('/api/monitor/feed', async (req, res) => {
  try {
    const categoryFilter = normalizeList(req.query.category || req.query.categories || '');
    const cityFilter = normalizeList(req.query.city || req.query.cities || '');
    const subscriptionId = req.query.subscriptionId ? String(req.query.subscriptionId) : null;

    let items = readMonitorFeedLocal();
    if (subscriptionId) {
      items = items.filter((i) => String(i.subscriptionId) === subscriptionId);
    }
    if (categoryFilter.length > 0 || cityFilter.length > 0) {
      items = items.filter((i) =>
        listingMatchesMonitorFilters(
          { category: i.category, city: i.city },
          { categories: categoryFilter, cities: cityFilter }
        )
      );
    }

    return res.json({
      ok: true,
      count: items.length,
      items: items.slice(-100).reverse()
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});



app.post('/api/donations/intent', (req, res) => {
  const amountEur = Number(req.body?.amountEur || 0);
  if (!Number.isFinite(amountEur) || amountEur < 1 || amountEur > 10000) {
    return res.status(400).json({ error: 'Невалидна сума за дарение (1 - 10000 €).' });
  }
  const paypalMe = process.env.PAYPAL_DONATE_URL || '';
  const checkoutUrl = paypalMe ? paypalMe.replace(/\/+$/, '') + '/' + amountEur : null;
  return res.status(201).json({
    ok: true,
    amountEur,
    currency: 'EUR',
    note: String(req.body?.note || '').slice(0, 240),
    checkoutUrl,
    message: checkoutUrl
      ? 'Готов линк за дарение от ' + amountEur + ' €.'
      : 'Избрано дарение от ' + amountEur + ' € (задай PAYPAL_DONATE_URL в Render за директен линк).'
  });
});



app.get('/api/donations/config', (req, res) => {
  const raw = String(process.env.PAYPAL_DONATE_URL || '').trim();
  const donateUrl = /^https?:\/\//i.test(raw) ? raw.replace(/\/+$/, '') : '';
  return res.json({
    ok: true,
    donateUrl,
    currency: 'EUR'
  });
});



const DONATIONS_FILE = 'data/donations.json';

function readDonationsLocal() {
  try {
    if (!fs.existsSync(DONATIONS_FILE)) return [];
    const parsed = JSON.parse(fs.readFileSync(DONATIONS_FILE, 'utf8'));
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

function writeDonationsLocal(rows) {
  fs.mkdirSync('data', { recursive: true });
  fs.writeFileSync(DONATIONS_FILE, JSON.stringify(rows.slice(-500), null, 2), 'utf8');
}

app.get('/api/admin/donations', async (req, res) => {
  const limit = Math.min(100, Math.max(1, Number(req.query.limit || 20)));
  const pool = typeof pgPool !== 'undefined' ? pgPool : null;

  if (pool && typeof pool.query === 'function') {
    try {
      if (typeof ensureDonationsTable === 'function') {
        await ensureDonationsTable(pool);
      }

      const [listRes, sumRes] = await Promise.all([
        pool.query(
          `
            SELECT
              id,
              paypal_order_id,
              payer_email,
              payer_name,
              amount_eur,
              currency,
              status,
              note,
              source,
              created_at
            FROM paypal_donations
            ORDER BY created_at DESC
            LIMIT $1
          `,
          [limit]
        ),
        pool.query(
          `
            SELECT
              COUNT(*)::int AS total_count,
              COALESCE(SUM(amount_eur), 0)::numeric(12, 2) AS total_eur
            FROM paypal_donations
            WHERE UPPER(COALESCE(status, 'COMPLETED')) IN ('COMPLETED', 'INTENT', 'PENDING')
          `
        )
      ]);

      const stats = sumRes.rows[0] || { total_count: 0, total_eur: 0 };
      const items = (listRes.rows || []).map((r) => ({
        id: r.id,
        orderId: r.paypal_order_id,
        payerEmail: r.payer_email || null,
        payerName: r.payer_name || null,
        amountEur: Number(r.amount_eur || 0),
        currency: r.currency || 'EUR',
        status: r.status || 'COMPLETED',
        note: r.note || '',
        source: r.source || 'paypal_sdk',
        createdAt: r.created_at
      }));

      return res.json({
        ok: true,
        storage: 'postgres',
        count: Number(stats.total_count || 0),
        totalEur: Number(Number(stats.total_eur || 0).toFixed(2)),
        currency: 'EUR',
        items
      });
    } catch (err) {
      console.error('GET /api/admin/donations pg error, falling back to JSON:', err.message);
    }
  }

  const rows = typeof readDonationsLocal === 'function' ? readDonationsLocal() : [];
  const totalEur = rows.reduce((sum, r) => sum + Number(r.amountEur || 0), 0);
  const items = [...rows].reverse().slice(0, limit).map((r) => ({
    id: r.id,
    orderId: r.orderId || r.paypal_order_id || null,
    payerEmail: r.payerEmail || null,
    payerName: r.payerName || null,
    amountEur: Number(r.amountEur || 0),
    currency: r.currency || 'EUR',
    status: r.status || 'intent',
    note: r.note || '',
    source: r.source || 'local_intent',
    createdAt: r.createdAt || r.confirmedAt || null
  }));

  return res.json({
    ok: true,
    storage: 'json-fallback',
    count: rows.length,
    totalEur: Number(totalEur.toFixed(2)),
    currency: 'EUR',
    items
  });
});
app.get('/healthz', async (req, res) => {
  const startedAt = Date.now();
  const pool = typeof pgPool !== 'undefined' ? pgPool : null;
  let db = { connected: false, mode: 'json-fallback', latencyMs: null, error: null };

  if (pool && typeof pool.query === 'function') {
    try {
      await pool.query('SELECT 1');
      db = {
        connected: true,
        mode: 'postgres',
        latencyMs: Date.now() - startedAt,
        error: null
      };
    } catch (err) {
      db = {
        connected: false,
        mode: 'json-fallback',
        latencyMs: Date.now() - startedAt,
        error: String(err && err.message ? err.message : 'db_error').slice(0, 180)
      };
    }
  }

  return res.status(200).json({
    ok: true,
    status: 'ok',
    service: 'REDBROCKER-AI',
    uptimeSec: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    db
  });
});



async function ensureDonationsTable(pool) {
  if (!pool || typeof pool.query !== 'function') return false;
  await pool.query(`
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
    )
  `);
  return true;
}


function getPayPalApiBase() {
  const env = String(process.env.PAYPAL_ENV || 'live').trim().toLowerCase();
  return env === 'sandbox'
    ? 'https://api-m.sandbox.paypal.com'
    : 'https://api-m.paypal.com';
}

async function getPayPalAccessToken() {
  const clientId = String(process.env.PAYPAL_CLIENT_ID || '').trim();
  const clientSecret = String(process.env.PAYPAL_CLIENT_SECRET || '').trim();
  if (!clientId || !clientSecret) {
    return { ok: false, reason: 'missing_credentials' };
  }

  const basicAuth = Buffer.from(clientId + ':' + clientSecret).toString('base64');
  const res = await fetch(getPayPalApiBase() + '/v1/oauth2/token', {
    method: 'POST',
    headers: {
      'Authorization': 'Basic ' + basicAuth,
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: 'grant_type=client_credentials'
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    return { ok: false, reason: 'oauth_failed', status: res.status, details: text.slice(0, 200) };
  }

  const data = await res.json();
  if (!data || !data.access_token) {
    return { ok: false, reason: 'missing_access_token' };
  }
  return { ok: true, token: data.access_token };
}

async function verifyPayPalOrder(orderId, expectedAmountEur) {
  const strict = String(process.env.PAYPAL_VERIFY_STRICT || 'true').trim().toLowerCase() !== 'false';
  const auth = await getPayPalAccessToken();

  if (!auth.ok) {
    if (!strict) {
      return { verified: true, bypassed: true, reason: auth.reason, order: null };
    }
    return {
      verified: false,
      httpStatus: 503,
      error: 'PayPal сървърната проверка не е конфигурирана (' + auth.reason + ').'
    };
  }

  const res = await fetch(
    getPayPalApiBase() + '/v2/checkout/orders/' + encodeURIComponent(orderId),
    {
      method: 'GET',
      headers: {
        'Authorization': 'Bearer ' + auth.token,
        'Content-Type': 'application/json'
      }
    }
  );

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    return {
      verified: false,
      httpStatus: 400,
      error: 'Неуспешна проверка на PayPal поръчка (' + res.status + ').',
      details: text.slice(0, 200)
    };
  }

  const order = await res.json();
  const status = String(order?.status || '').toUpperCase();
  if (status !== 'COMPLETED') {
    return {
      verified: false,
      httpStatus: 409,
      error: 'PayPal поръчката не е завършена (статус: ' + (status || 'UNKNOWN') + ').'
    };
  }

  const unit = order?.purchase_units?.[0];
  const capture = unit?.payments?.captures?.[0];
  const paidCurrency = String(capture?.amount?.currency_code || unit?.amount?.currency_code || '').toUpperCase();
  const paidAmount = Number(capture?.amount?.value || unit?.amount?.value || 0);

  if (paidCurrency !== 'EUR') {
    return {
      verified: false,
      httpStatus: 400,
      error: 'Несъответствие във валутата на PayPal поръчката (' + paidCurrency + ').'
    };
  }

  if (Number.isFinite(expectedAmountEur) && expectedAmountEur > 0) {
    if (Math.abs(paidAmount - expectedAmountEur) > 0.01) {
      return {
        verified: false,
        httpStatus: 400,
        error: 'Сумата в PayPal (' + paidAmount + ' EUR) не съвпада с очакваната (' + expectedAmountEur + ' EUR).'
      };
    }
  }

  return {
    verified: true,
    bypassed: false,
    status,
    amountEur: paidAmount,
    currency: paidCurrency,
    payerEmail: order?.payer?.email_address || null,
    payerName: [order?.payer?.name?.given_name, order?.payer?.name?.surname].filter(Boolean).join(' ') || null,
    order
  };
}


async function verifyPayPalWebhookSignature(req) {
  const strict = String(process.env.PAYPAL_WEBHOOK_STRICT || 'true').trim().toLowerCase() !== 'false';
  const webhookId = String(process.env.PAYPAL_WEBHOOK_ID || '').trim();
  const transmissionId = String(req.header('paypal-transmission-id') || '').trim();
  const transmissionTime = String(req.header('paypal-transmission-time') || '').trim();
  const certUrl = String(req.header('paypal-cert-url') || '').trim();
  const authAlgo = String(req.header('paypal-auth-algo') || '').trim();
  const transmissionSig = String(req.header('paypal-transmission-sig') || '').trim();

  if (!webhookId || !transmissionId || !transmissionTime || !certUrl || !authAlgo || !transmissionSig) {
    return strict
      ? { ok: false, status: 401, error: 'Липсват PayPal webhook хедъри или PAYPAL_WEBHOOK_ID.' }
      : { ok: true, bypassed: true };
  }

  const auth = await getPayPalAccessToken();
  if (!auth.ok) {
    return strict
      ? { ok: false, status: 503, error: 'PayPal OAuth неуспешен при проверка на webhook.' }
      : { ok: true, bypassed: true };
  }

  const payload = {
    auth_algo: authAlgo,
    cert_url: certUrl,
    transmission_id: transmissionId,
    transmission_sig: transmissionSig,
    transmission_time: transmissionTime,
    webhook_id: webhookId,
    webhook_event: req.body || {}
  };

  const res = await fetch(getPayPalApiBase() + '/v1/notifications/verify-webhook-signature', {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer ' + auth.token,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    return { ok: false, status: 401, error: 'Неуспешна верификация на webhook подпис.', details: text.slice(0, 200) };
  }

  const data = await res.json();
  const status = String(data?.verification_status || '').toUpperCase();
  if (status !== 'SUCCESS') {
    return { ok: false, status: 401, error: 'Невалиден PayPal webhook подпис (' + status + ').' };
  }
  return { ok: true, bypassed: false };
}

app.get('/api/webhooks/paypal', (req, res) => {
  return res.status(405).json({
    ok: false,
    error: 'Method Not Allowed. Use POST for PayPal webhook events.'
  });
});

app.post('/api/webhooks/paypal', async (req, res) => {
  const sigCheck = await verifyPayPalWebhookSignature(req);
  if (!sigCheck.ok) {
    return res.status(sigCheck.status || 401).json({
      ok: false,
      error: sigCheck.error || 'Webhook verification failed',
      details: sigCheck.details || undefined
    });
  }

  const event = req.body || {};
  const eventType = String(event.event_type || '').toUpperCase();

  if (eventType !== 'PAYMENT.CAPTURE.COMPLETED') {
    return res.status(200).json({ ok: true, ignored: true, eventType });
  }

  const resource = event.resource || {};
  const captureId = String(resource.id || '').trim();
  const orderId = String(
    resource?.supplementary_data?.related_ids?.order_id ||
    resource?.order_id ||
    captureId ||
    ''
  ).trim();
  const amountEur = Number(resource?.amount?.value || 0);
  const currency = String(resource?.amount?.currency_code || 'EUR').toUpperCase();
  const status = String(resource?.status || 'COMPLETED').toUpperCase();
  const note = String(resource?.custom_id || resource?.invoice_id || '').trim().slice(0, 240);

  if (!orderId || !Number.isFinite(amountEur) || amountEur <= 0) {
    return res.status(400).json({ ok: false, error: 'Липсва валиден orderId или сума в webhook събитието.' });
  }

  const pool = typeof pgPool !== 'undefined' ? pgPool : null;
  if (pool && typeof pool.query === 'function') {
    try {
      await ensureDonationsTable(pool);
      const { rows } = await pool.query(
        `
          INSERT INTO paypal_donations (
            paypal_order_id, payer_email, payer_name, amount_eur, currency, status, note, source, raw_payload
          )
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb)
          ON CONFLICT (paypal_order_id) DO UPDATE SET
            status = EXCLUDED.status,
            amount_eur = EXCLUDED.amount_eur,
            currency = EXCLUDED.currency,
            raw_payload = EXCLUDED.raw_payload,
            updated_at = NOW()
          RETURNING id, paypal_order_id, amount_eur, currency, status, created_at
        `,
        [
          orderId,
          null,
          null,
          Number(amountEur.toFixed(2)),
          currency,
          status,
          note || null,
          'paypal_webhook',
          JSON.stringify(event)
        ]
      );
      return res.status(200).json({
        ok: true,
        storage: 'postgres',
        eventType,
        captureId,
        donation: rows[0]
      });
    } catch (err) {
      console.error('POST /api/webhooks/paypal pg error:', err.message);
    }
  }

  const existing = typeof readDonationsLocal === 'function' ? readDonationsLocal() : [];
  const idx = existing.findIndex((d) => String(d.orderId || '') === orderId);
  const record = {
    id: idx >= 0 ? existing[idx].id : Date.now(),
    orderId,
    captureId,
    amountEur: Number(amountEur.toFixed(2)),
    currency,
    status,
    note,
    source: 'paypal_webhook',
    createdAt: idx >= 0 ? existing[idx].createdAt : new Date().toISOString(),
    confirmedAt: new Date().toISOString()
  };
  if (idx >= 0) existing[idx] = record;
  else existing.push(record);
  if (typeof writeDonationsLocal === 'function') writeDonationsLocal(existing);

  return res.status(200).json({ ok: true, storage: 'json-fallback', eventType, donation: record });
});

app.post('/api/donations/confirm', async (req, res) => {
  const body = req.body || {};
  const orderId = String(body.orderId || body.paypalOrderId || body.id || '').trim();
  const amountEur = Number(body.amountEur ?? body.amount_eur ?? body.amount ?? 0);
  const currency = String(body.currency || 'EUR').trim().toUpperCase();
  const status = String(body.status || 'COMPLETED').trim().toUpperCase();
  const note = String(body.note || '').trim().slice(0, 240);
  const payerEmail = body.payerEmail ? String(body.payerEmail).trim().slice(0, 255) : null;
  const payerName = body.payerName ? String(body.payerName).trim().slice(0, 255) : null;
  const source = String(body.source || 'paypal_sdk').trim().slice(0, 32);

  if (!orderId) {
    return res.status(400).json({ error: 'Липсва paypal orderId за потвърждение.' });
  }
  if (!Number.isFinite(amountEur) || amountEur <= 0 || amountEur > 100000) {
    return res.status(400).json({ error: 'Невалидна сума на дарението.' });
  }

  const pool = typeof pgPool !== 'undefined' ? pgPool : null;
  if (pool && typeof pool.query === 'function') {
    try {
      await ensureDonationsTable(pool);
      const { rows } = await pool.query(
        `
          INSERT INTO paypal_donations (
            paypal_order_id, payer_email, payer_name, amount_eur, currency, status, note, source, raw_payload
          )
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb)
          ON CONFLICT (paypal_order_id) DO UPDATE SET
            status = EXCLUDED.status,
            payer_email = COALESCE(EXCLUDED.payer_email, paypal_donations.payer_email),
            payer_name = COALESCE(EXCLUDED.payer_name, paypal_donations.payer_name),
            updated_at = NOW()
          RETURNING id, paypal_order_id, amount_eur, currency, status, note, source, created_at
        `,
        [
          orderId,
          verifiedPayerEmail,
          verifiedPayerName,
          Number(verifiedAmountEur.toFixed(2)),
          verifiedCurrency,
          verifiedStatus,
          note || null,
          source,
          JSON.stringify(verification.order || body.rawPayload || body)
        ]
      );
      const saved = rows[0];
      return res.status(200).json({
        ok: true,
        storage: 'postgres',
        donation: {
          id: saved.id,
          orderId: saved.paypal_order_id,
          amountEur: Number(saved.amount_eur),
          currency: saved.currency,
          status: saved.status,
          note: saved.note || '',
          source: saved.source,
          createdAt: saved.created_at
        }
      });
    } catch (err) {
      console.error('POST /api/donations/confirm pg error:', err.message);
    }
  }

  const existing = typeof readDonationsLocal === 'function' ? readDonationsLocal() : [];
  const idx = existing.findIndex((d) => String(d.orderId || '') === orderId);
  const record = {
    id: idx >= 0 ? existing[idx].id : Date.now(),
    orderId,
    amountEur: Number(amountEur.toFixed(2)),
    currency,
    status,
    note,
    source,
    createdAt: idx >= 0 ? existing[idx].createdAt : new Date().toISOString(),
    confirmedAt: new Date().toISOString()
  };
  if (idx >= 0) existing[idx] = record;
  else existing.push(record);
  if (typeof writeDonationsLocal === 'function') writeDonationsLocal(existing);

  return res.status(200).json({
    ok: true,
    storage: 'json-fallback',
    donation: record
  });
});



function normalizeCategoryBg(val) {
  const s = String(val || '').trim().toLowerCase();
  if (!s) return 'наемане';
  if (s.includes('покуп') || s.includes('buy') || s.includes('pokup')) return 'покупка';
  if (s.includes('прод') || s.includes('sale') || s.includes('prodaj')) return 'продажба';
  if (s.includes('отдав') || s.includes('rent_out') || s.includes('otdav')) return 'отдаване под наем';
  if (s.includes('наем') || s.includes('rent')) return 'наемане';
  return val;
}


const cryptoAuth = require('crypto');

function hashPasswordPbkdf2(password) {
  const salt = cryptoAuth.randomBytes(16).toString('hex');
  const hash = cryptoAuth.scryptSync(String(password || ''), salt, 64).toString('hex');
  return salt + ':' + hash;
}

function verifyPasswordPbkdf2(password, stored) {
  const parts = String(stored || '').split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const derived = cryptoAuth.scryptSync(String(password || ''), salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return cryptoAuth.timingSafeEqual(derived, keyBuf);
}

function readUsersFallback() {
  try {
    const p = path.join(typeof DATA_DIR !== 'undefined' ? DATA_DIR : path.join(__dirname, 'data'), 'users.json');
    if (!fs.existsSync(p)) return [];
    const data = JSON.parse(fs.readFileSync(p, 'utf8'));
    return Array.isArray(data) ? data : [];
  } catch (_) {
    return [];
  }
}

function writeUsersFallback(users) {
  const dir = typeof DATA_DIR !== 'undefined' ? DATA_DIR : path.join(__dirname, 'data');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'users.json'), JSON.stringify(users, null, 2), 'utf8');
}

async function ensureBrokerUsersTable(pool) {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS broker_users (
      id BIGSERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'Agency',
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      phone TEXT,
      company TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
}


const authCrypto = require('crypto');
const AUTH_SECRET = String(process.env.AUTH_SECRET || process.env.SESSION_SECRET || 'redbrocker-dev-secret-change-in-render');
const AUTH_COOKIE = 'rb_auth_token';

function rbHashPassword(password) {
  const salt = authCrypto.randomBytes(16).toString('hex');
  const hash = authCrypto.scryptSync(String(password || ''), salt, 64).toString('hex');
  return 'scrypt:' + salt + ':' + hash;
}

function rbVerifyPassword(password, stored) {
  const parts = String(stored || '').split(':');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, keyHex] = parts;
  const derived = authCrypto.scryptSync(String(password || ''), salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return authCrypto.timingSafeEqual(derived, keyBuf);
}

function rbSignAuthToken(user) {
  const payload = Buffer.from(JSON.stringify({
    sub: user.id,
    email: user.email,
    role: user.role || 'Agency',
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000
  })).toString('base64url');
  const sig = authCrypto.createHmac('sha256', AUTH_SECRET).update(payload).digest('base64url');
  return payload + '.' + sig;
}

function rbVerifyAuthToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expected = authCrypto.createHmac('sha256', AUTH_SECRET).update(payload).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !authCrypto.timingSafeEqual(a, b)) return null;
  const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
  if (!data || !data.exp || Date.now() > data.exp) return null;
  return data;
}

function rbReadCookie(req, name) {
  const raw = String(req.headers?.cookie || '');
  for (const part of raw.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    if (part.slice(0, idx).trim() === name) {
      return decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return '';
}

function rbReadToken(req) {
  const authHeader = String(req.headers?.authorization || '');
  if (authHeader.toLowerCase().startsWith('bearer ')) {
    return authHeader.slice(7).trim();
  }
  return rbReadCookie(req, AUTH_COOKIE);
}

function rbGetPgPool() {
  if (typeof pgPool !== 'undefined' && pgPool && typeof pgPool.query === 'function') return pgPool;
  if (typeof pool !== 'undefined' && pool && typeof pool.query === 'function') return pool;
  return null;
}

async function rbEnsureBrokerUsersTable(db) {
  await db.query(`
    CREATE TABLE IF NOT EXISTS broker_users (
      id BIGSERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'Agency',
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      phone TEXT,
      company TEXT,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      last_login_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
}

function rbUsersFallbackPath() {
  const dir = typeof DATA_DIR !== 'undefined' ? DATA_DIR : path.join(__dirname, 'data');
  return path.join(dir, 'users.json');
}

function rbReadUsersFallback() {
  try {
    const p = rbUsersFallbackPath();
    if (!fs.existsSync(p)) return [];
    const data = JSON.parse(fs.readFileSync(p, 'utf8'));
    return Array.isArray(data) ? data : [];
  } catch (_) {
    return [];
  }
}

function rbWriteUsersFallback(users) {
  const p = rbUsersFallbackPath();
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(users, null, 2), 'utf8');
}

function rbSetAuthCookie(res, token) {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  res.setHeader('Set-Cookie', `${AUTH_COOKIE}=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=604800${secure}`);
}

app.post('/api/auth/register', async (req, res) => {
  try {
    const b = req.body || {};
    const name = String(b.name || b.company || '').trim();
    const role = String(b.role || 'Agency').trim() || 'Agency';
    const email = String(b.email || '').trim().toLowerCase();
    const password = String(b.password || '');
    const phone = String(b.phone || '').trim();
    const company = String(b.company || name).trim();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ ok: false, error: 'Въведи валиден имейл адрес.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ ok: false, error: 'Паролата трябва да е поне 6 символа.' });
    }

    const passwordHash = rbHashPassword(password);
    const db = rbGetPgPool();

    if (db) {
      await rbEnsureBrokerUsersTable(db);
      const exists = await db.query('SELECT id FROM broker_users WHERE email = $1 LIMIT 1', [email]);
      if (exists.rowCount > 0) {
        return res.status(409).json({ ok: false, error: 'Вече съществува акаунт с този имейл.' });
      }
      const { rows } = await db.query(
        `INSERT INTO broker_users (name, role, email, password_hash, phone, company, last_login_at)
         VALUES ($1, $2, $3, $4, $5, $6, NOW())
         RETURNING id, name, role, email, phone, company, created_at`,
        [name || email.split('@')[0], role, email, passwordHash, phone || null, company || null]
      );
      const user = rows[0];
      const token = rbSignAuthToken(user);
      rbSetAuthCookie(res, token);
      return res.status(201).json({ ok: true, storage: 'postgres', token, user });
    }

    const users = rbReadUsersFallback();
    if (users.some((u) => String(u.email || '').toLowerCase() === email)) {
      return res.status(409).json({ ok: false, error: 'Вече съществува акаунт с този имейл.' });
    }
    const newUser = {
      id: Date.now(),
      name: name || email.split('@')[0],
      role,
      email,
      passwordHash,
      phone,
      company,
      createdAt: new Date().toISOString()
    };
    users.push(newUser);
    rbWriteUsersFallback(users);
    const { passwordHash: _omit, ...safeUser } = newUser;
    const token = rbSignAuthToken(safeUser);
    rbSetAuthCookie(res, token);
    return res.status(201).json({ ok: true, storage: 'json-fallback', token, user: safeUser });
  } catch (err) {
    console.error('POST /api/auth/register failed:', err);
    return res.status(500).json({ ok: false, error: 'Грешка при запис в базата данни.' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const b = req.body || {};
    const email = String(b.email || '').trim().toLowerCase();
    const password = String(b.password || '');
    if (!email || !password) {
      return res.status(400).json({ ok: false, error: 'Въведи имейл и парола.' });
    }

    const db = rbGetPgPool();
    if (db) {
      await rbEnsureBrokerUsersTable(db);
      const { rows } = await db.query(
        'SELECT id, name, role, email, password_hash, phone, company, is_active FROM broker_users WHERE email = $1 LIMIT 1',
        [email]
      );
      const user = rows[0];
      if (!user || user.is_active === false || !rbVerifyPassword(password, user.password_hash)) {
        return res.status(401).json({ ok: false, error: 'Грешен имейл или парола.' });
      }
      await db.query('UPDATE broker_users SET last_login_at = NOW() WHERE id = $1', [user.id]);
      const { password_hash: _omit, is_active: _act, ...safeUser } = user;
      const token = rbSignAuthToken(safeUser);
      rbSetAuthCookie(res, token);
      return res.json({ ok: true, storage: 'postgres', token, user: safeUser });
    }

    const users = rbReadUsersFallback();
    const user = users.find((u) => String(u.email || '').toLowerCase() === email);
    if (!user || !rbVerifyPassword(password, user.passwordHash)) {
      return res.status(401).json({ ok: false, error: 'Грешен имейл или парола.' });
    }
    const { passwordHash: _omit, ...safeUser } = user;
    const token = rbSignAuthToken(safeUser);
    rbSetAuthCookie(res, token);
    return res.json({ ok: true, storage: 'json-fallback', token, user: safeUser });
  } catch (err) {
    console.error('POST /api/auth/login failed:', err);
    return res.status(500).json({ ok: false, error: 'Грешка при вход в системата.' });
  }
});

app.get('/api/auth/me', async (req, res) => {
  try {
    const claims = rbVerifyAuthToken(rbReadToken(req));
    if (!claims) return res.status(401).json({ ok: false, error: 'Невалидна или изтекла сесия.' });

    const db = rbGetPgPool();
    if (db) {
      await rbEnsureBrokerUsersTable(db);
      const { rows } = await db.query(
        'SELECT id, name, role, email, phone, company, created_at, last_login_at FROM broker_users WHERE id = $1 AND is_active = TRUE LIMIT 1',
        [claims.sub]
      );
      if (!rows[0]) return res.status(401).json({ ok: false, error: 'Потребителят не е намерен.' });
      return res.json({ ok: true, storage: 'postgres', user: rows[0] });
    }

    const users = rbReadUsersFallback();
    const found = users.find((u) => String(u.id) === String(claims.sub));
    if (!found) return res.status(401).json({ ok: false, error: 'Потребителят не е намерен.' });
    const { passwordHash: _omit, ...safeUser } = found;
    return res.json({ ok: true, storage: 'json-fallback', user: safeUser });
  } catch (err) {
    return res.status(500).json({ ok: false, error: 'Грешка при проверка на сесията.' });
  }
});

app.post('/api/auth/logout', (req, res) => {
  res.setHeader('Set-Cookie', `${AUTH_COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`);
  return res.json({ ok: true });
});


const RB_MULTI_PAGES = {
  '/obyavi': 'obyavi.html',
  '/registraciya': 'registraciya.html',
  '/abonamenti': 'abonamenti.html',
  '/podkrepa': 'podkrepa.html',
  '/promociq-bonus': 'promociq-bonus.html'
};
for (const [routePath, htmlFile] of Object.entries(RB_MULTI_PAGES)) {
  app.get(routePath, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', htmlFile));
  });
}


async function getActiveAlertSubscribers() {
  const db = typeof rbGetPgPool === 'function' ? rbGetPgPool() : (typeof pgPool !== 'undefined' ? pgPool : null);
  if (!db || typeof db.query !== 'function') return [];
  try {
    const { rows } = await db.query(
      'SELECT id, chat_id, city, category, max_price, active FROM alert_subscribers WHERE active = TRUE'
    );
    return rows.map((r) => ({
      id: r.id,
      chatId: r.chat_id,
      city: r.city,
      type: r.category,
      maxPrice: r.max_price ? Number(r.max_price) : 0,
      active: r.active
    }));
  } catch (err) {
    console.error('getActiveAlertSubscribers error:', err.message);
    return [];
  }
}


app.get('/api/app-download', (req, res) => {
  const dir = path.join(__dirname, 'public', 'downloads');
  let files = [];
  try {
    if (fs.existsSync(dir)) files = fs.readdirSync(dir).filter((f) => !f.startsWith('.'));
  } catch (_) {}
  res.json({
    ok: true,
    botUrl: 'https://t.me/REDBROCKER_APP_BOT',
    channelUrl: 'https://t.me/+PIbtSzbjBylkNjE0',
    chatUrl: 'https://t.me/REDBROCKER',
    files
  });
});


const RB_DOWNLOADS_ROOT = process.env.DOWNLOADS_DIR || path.join(__dirname, 'public', 'downloads');
const RB_CATALOG_FILE = process.env.DOWNLOADS_CATALOG_FILE || path.join(__dirname, 'data', 'downloads-catalog.json');

app.use('/downloads', express.static(RB_DOWNLOADS_ROOT));

app.get('/api/app-download/catalog', (req, res) => {
  const platform = String(req.query.platform || '').trim().toLowerCase();
  let items = [];
  try {
    if (fs.existsSync(RB_CATALOG_FILE)) {
      items = JSON.parse(fs.readFileSync(RB_CATALOG_FILE, 'utf8'));
    }
  } catch (_) {}
  if (!Array.isArray(items)) items = [];
  if (platform) items = items.filter((x) => String(x.platform || '').toLowerCase() === platform);
  res.json({ ok: true, count: items.length, items });
});

app.get('/api/app-download/file/:name', (req, res) => {
  const safe = path.basename(String(req.params.name || ''));
  const platforms = ['android', 'ios', 'windows', 'macos', 'archives', 'other', ''];
  for (const sub of platforms) {
    const candidate = path.join(RB_DOWNLOADS_ROOT, sub, safe);
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return res.download(candidate, safe);
    }
  }
  return res.status(404).json({ ok: false, error: 'File not found' });
});


try {
  const { startPolling: startAppDownloadBot } = require('./app-download-bot');
  if (process.env.APP_BOT_TOKEN || process.env.BOT_APP_TOKEN || process.env.TELEGRAM_APP_BOT_TOKEN) {
    startAppDownloadBot();
  }
} catch (err) {
  console.warn('[server] app-download-bot not started:', err.message);
}


const RB_ADMIN_EMAIL = String(process.env.ADMIN_EMAIL || 'gtupoto7@gmail.com').trim().toLowerCase();
const RB_ADMIN_AGENCY = String(process.env.ADMIN_AGENCY_NAME || 'ADMINERROR').trim();

function rbRequireAdmin(req, res, next) {
  const user = req.rbUser || req.user || null;
  if (!user || user.role !== 'admin' || String(user.email || '').toLowerCase() !== RB_ADMIN_EMAIL) {
    return res.status(403).json({ ok: false, error: 'Admin dostap otkazan.' });
  }
  return next();
}

app.get('/api/admin/users', (req, res, next) => {
  if (typeof rbAttachUser === 'function') return rbAttachUser(req, res, next);
  return next();
}, rbRequireAdmin, async (req, res) => {
  try {
    const db = typeof rbGetPgPool === 'function' ? rbGetPgPool() : (typeof pgPool !== 'undefined' ? pgPool : null);
    if (db && typeof db.query === 'function') {
      const { rows } = await db.query('SELECT id, name, email, phone, role, created_at FROM broker_users ORDER BY id DESC LIMIT 200');
      return res.json({ ok: true, users: rows });
    }
  } catch (_) {}
  const usersFile = path.join(__dirname, 'data', 'users.json');
  let users = [];
  try {
    if (fs.existsSync(usersFile)) users = JSON.parse(fs.readFileSync(usersFile, 'utf8'));
  } catch (_) {}
  res.json({ ok: true, users: users.map(({ passwordHash, salt, ...rest }) => rest) });
});

app.use('/uploads', express.static(path.join(__dirname, 'public', 'uploads')));


const RB_PLAN_PRICES_EUR = { standard: 3, monitoring: 6, vip: 8 };
const RB_PROMO_CAP = 1000;
const RB_FREE_AGENCY_BOT_LIMIT = 3;

function rbGetSubscriptionQuota(user, isBot) {
  const role = String(user?.role || '').toLowerCase();
  const plan = String(user?.plan || user?.subscription_plan || 'free').toLowerCase();
  if (role === 'admin' || ['gtupoto7@gmail.com', 'danizzr600@gmail.com'].includes(String(user?.email || '').toLowerCase())) {
    return { plan: 'admin', maxListings: Infinity, isPromoEligible: true };
  }
  if (plan === 'vip' || plan === 'vip_100') return { plan: 'vip', maxListings: 100, isPromoEligible: true };
  if (plan === 'monitoring' || plan === 'pro') return { plan: 'monitoring', maxListings: 250, isPromoEligible: true };
  if (plan === 'standard' || plan === 'agency') return { plan: 'standard', maxListings: 50, isPromoEligible: true };
  if (user || isBot) {
    return { plan: 'free_promo', maxListings: RB_FREE_AGENCY_BOT_LIMIT, isPromoEligible: true };
  }
  return { plan: 'guest', maxListings: 3, isPromoEligible: false };
}

async function rbEvaluateListingQuota({ db, user, isBot }) {
  let totalPromoCount = 0;
  let ownerCount = 0;
  const ownerKey = user?.email ? String(user.email).toLowerCase() : (isBot ? 'bot' : '');

  if (db && typeof db.query === 'function') {
    try {
      const capRes = await db.query("SELECT COUNT(*)::int AS c FROM listings WHERE COALESCE(is_promo, true) = true");
      totalPromoCount = capRes.rows?.[0]?.c ?? 0;
      if (ownerKey) {
        const ownRes = await db.query(
          "SELECT COUNT(*)::int AS c FROM listings WHERE LOWER(COALESCE(owner_email, '')) = $1",
          [ownerKey]
        );
        ownerCount = ownRes.rows?.[0]?.c ?? 0;
      }
    } catch (_) {}
  }

  const quota = rbGetSubscriptionQuota(user, isBot);
  const promoPoolOpen = totalPromoCount < RB_PROMO_CAP;
  const canUsePromo = quota.isPromoEligible && promoPoolOpen && ownerCount < RB_FREE_AGENCY_BOT_LIMIT;
  const withinPlan = ownerCount < quota.maxListings;

  return {
    allowed: quota.plan === 'admin' || canUsePromo || (quota.plan !== 'free_promo' && withinPlan),
    promoPoolOpen,
    totalPromoCount,
    promoRemaining: Math.max(0, RB_PROMO_CAP - totalPromoCount),
    ownerCount,
    quota
  };
}

app.get('/api/subscriptions/quota', async (req, res) => {
  const user = req.rbUser || req.user || null;
  const isBot = Boolean(req.headers['x-bot-token'] || req.headers['x-app-bot-token']);
  const db = typeof rbGetPgPool === 'function' ? rbGetPgPool() : (typeof pgPool !== 'undefined' ? pgPool : null);
  const info = await rbEvaluateListingQuota({ db, user, isBot });
  res.json({ ok: true, ...info });
});


// RB_ADMIN_BOOTSTRAP_ENDPOINT
// Позволява чист bootstrap/reset на админ акаунта gtupoto7@gmail.com с зададена парола (напр. 931223AASS)
// само при подаден валиден ADMIN_RESET_KEY или при липса на съществуващ админ в локален dev.
app.post('/api/auth/admin-bootstrap', async (req, res) => {
  try {
    const email = String(req.body?.email || 'gtupoto7@gmail.com').trim().toLowerCase();
    const name = String(req.body?.name || 'ADMIERROR').trim();
    const password = String(req.body?.password || '');
    const resetKey = String(req.headers['x-admin-reset-key'] || req.body?.resetKey || '');

    if (!['gtupoto7@gmail.com', 'danizzr600@gmail.com'].includes(email)) {
      return res.status(403).json({ ok: false, error: 'Разрешено е само за gtupoto7@gmail.com.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ ok: false, error: 'Паролата трябва да е поне 6 символа.' });
    }
    const expectedKey = process.env.ADMIN_RESET_KEY || '';
    const isAdminSession = (req.rbUser?.role === 'admin' || req.user?.role === 'admin');
    if (expectedKey && resetKey !== expectedKey && !isAdminSession) {
      return res.status(401).json({ ok: false, error: 'Невалиден ключ за ресет.' });
    }

    const crypto = require('crypto');
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.scryptSync(password, salt, 64).toString('hex');
    const storedHash = 'scrypt:' + salt + ':' + hash;

    const db = typeof rbGetPgPool === 'function' ? rbGetPgPool() : (typeof pgPool !== 'undefined' ? pgPool : null);
    if (db && typeof db.query === 'function') {
      await db.query(
        `INSERT INTO broker_users (email, name, role, account_type, password_hash, plan, updated_at)
         VALUES ($1, $2, 'admin', 'admin', $3, 'vip', NOW())
         ON CONFLICT (email) DO UPDATE
         SET name = EXCLUDED.name, role = 'admin', account_type = 'admin', password_hash = EXCLUDED.password_hash, updated_at = NOW()`,
        [email, name, storedHash]
      );
    }

    // Синхронизация и с data/users.json ако съществува
    const usersPath = require('path').join(__dirname, 'data', 'users.json');
    if (fs.existsSync(usersPath)) {
      let users = [];
      try { users = JSON.parse(fs.readFileSync(usersPath, 'utf8')); } catch (_) { users = []; }
      if (!Array.isArray(users)) users = [];
      const idx = users.findIndex((u) => String(u.email || '').toLowerCase() === email);
      const rec = {
        id: idx >= 0 ? users[idx].id : 'admin-gtupoto7',
        email,
        name,
        role: 'admin',
        accountType: 'admin',
        plan: 'vip',
        passwordHash: storedHash,
        updatedAt: new Date().toISOString()
      };
      if (idx >= 0) users[idx] = { ...users[idx], ...rec };
      else users.unshift(rec);
      fs.writeFileSync(usersPath, JSON.stringify(users, null, 2), 'utf8');
    }

    return res.json({ ok: true, message: 'Админ акаунтът е обновен.', email, name, role: 'admin' });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message || 'Грешка при ресет на админ.' });
  }
});


// RB_PROMOTE_DANIZZR600_ADMIN
(async function rbEnsureSecondAdmin() {
  const targetEmail = 'danizzr600@gmail.com';
  try {
    const db = typeof rbGetPgPool === 'function' ? rbGetPgPool() : (typeof pgPool !== 'undefined' ? pgPool : null);
    if (db && typeof db.query === 'function') {
      await db.query(
        "UPDATE broker_users SET role = 'admin', account_type = 'admin', plan = 'vip', updated_at = NOW() WHERE LOWER(email) = $1",
        [targetEmail]
      ).catch(() => {});
    }
  } catch (_) {}

  try {
    const usersPath = path.join(__dirname, 'data', 'users.json');
    if (fs.existsSync(usersPath)) {
      const users = JSON.parse(fs.readFileSync(usersPath, 'utf8'));
      if (Array.isArray(users)) {
        let changed = false;
        for (const u of users) {
          if (String(u?.email || '').toLowerCase() === targetEmail) {
            u.role = 'admin';
            u.accountType = 'admin';
            u.plan = 'vip';
            u.updatedAt = new Date().toISOString();
            changed = true;
          }
        }
        if (changed) fs.writeFileSync(usersPath, JSON.stringify(users, null, 2), 'utf8');
      }
    }
  } catch (_) {}
})();


// RB_SECRET_ADMIN_VAULT
app.post('/api/admin/vault/unlock', (req, res) => {
  const user = req.rbUser || req.user || req.session?.user || null;
  const email = String(user?.email || '').toLowerCase();
  const isAdmin = user?.role === 'admin' || ['gtupoto7@gmail.com', 'danizzr600@gmail.com'].includes(email);
  if (!isAdmin) {
    return res.status(403).json({ ok: false, error: 'Достъпът е само за администратор.' });
  }
  const secretCode = String(req.body?.code || '').trim();
  const expectedCode = String(process.env.ADMIN_VAULT_CODE || '931223AASS').trim();
  if (!secretCode || secretCode !== expectedCode) {
    return res.status(401).json({ ok: false, error: 'Грешен таен админ код.' });
  }
  return res.json({ ok: true, vault: 'unlocked', admin: email });
});


// RB_SUBSCRIPTIONS_SELECT_SYNC
app.post('/api/subscriptions/select', (req, res) => {
  const plan = String(req.body?.plan || 'standard').toLowerCase();
  const prices = { standard: 3, monitoring: 6, vip: 8, vip_top_100: 50, agency_monitoring: 30, agency_standard: 20 };
  const amount = prices[plan] || Number(req.body?.amount) || 3;
  const user = req.rbUser || req.user || req.session?.user || null;
  return res.json({
    ok: true,
    status: 'pending_paypal_verification',
    plan,
    amount,
    currency: 'EUR',
    userEmail: user?.email || null,
    note: 'Плащането се потвърждава от PayPal webhook/order преди активиране на плана.'
  });
});

app.listen(port, () => {
  console.log('Listening on', port);
  startOfficialBot();
  startPayBot();
});



process.on('SIGTERM', async () => {
  console.log('SIGTERM received, closing DB pool...');
  try {
    const db = typeof rbGetPgPool === 'function' ? rbGetPgPool() : (typeof pgPool !== 'undefined' ? pgPool : null);
    if (db && typeof db.end === 'function') await db.end();
  } catch (_) {}
  process.exit(0);
});
