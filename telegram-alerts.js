const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const LOCAL_DEDUP_FILE = process.env.ALERT_DEDUP_FILE || path.join(__dirname, 'data', 'alert-deliveries.json');
const MAX_LOCAL_ENTRIES = 5000;

function matchesAlert(alert, listing) {
  if (!alert || alert.active === false) return false;

  if (alert.city && listing.city) {
    if (String(alert.city).trim().toLowerCase() !== String(listing.city).trim().toLowerCase()) {
      return false;
    }
  }

  if (alert.type && listing.type) {
    if (String(alert.type).trim().toLowerCase() !== String(listing.type).trim().toLowerCase()) {
      return false;
    }
  }

  if (alert.lang && alert.lang !== 'all' && listing.lang) {
    if (String(alert.lang).toLowerCase() !== String(listing.lang).toLowerCase()) {
      return false;
    }
  }

  const price = Number(listing.price || 0);
  if (alert.minPrice && price > 0 && price < Number(alert.minPrice)) return false;
  if (alert.maxPrice && price > 0 && price > Number(alert.maxPrice)) return false;

  const sqm = Number(listing.sqm || 0);
  if (alert.minSqm && sqm > 0 && sqm < Number(alert.minSqm)) return false;

  return true;
}

function formatListingMessage(listing, baseUrl) {
  const lines = [
    '🏠 <b>Нова съвпадаща обява — REDBROCKER-AI</b>',
    `<b>${escapeHtml(listing.title || 'Имот')}</b>`,
    `📍 ${escapeHtml(listing.city || '')}${listing.location ? ' — ' + escapeHtml(listing.location) : ''}`,
    `💶 ${Number(listing.price || 0)} | 📐 ${Number(listing.sqm || 0)} кв.м | 🏷 ${escapeHtml(listing.type || 'наем')}`,
    `🌐 Език: ${escapeHtml(String(listing.lang || 'bg').toUpperCase())}`
  ];

  if (listing.phone) {
    lines.push(`📞 ${escapeHtml(listing.phone)}`);
  }
  if (listing.mapUrl && /^https?:\/\//i.test(listing.mapUrl)) {
    lines.push(`🗺 <a href="${escapeAttr(listing.mapUrl)}">Виж на картата</a>`);
  }
  if (baseUrl && listing.id) {
    lines.push(`🔗 <a href="${escapeAttr(baseUrl)}">Отвори платформата</a>`);
  }

  return lines.join('\n');
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeAttr(str) {
  return escapeHtml(str).replace(/"/g, '&quot;');
}

function buildDeliveryHash(listing, chatId, text) {
  const listingKey = listing && listing.id !== undefined && listing.id !== null
    ? String(listing.id)
    : `${listing?.city || ''}|${listing?.title || ''}|${listing?.price || ''}`;
  return crypto
    .createHash('sha256')
    .update(`${listingKey}:${String(chatId)}:${text}`)
    .digest('hex');
}

function readLocalDedup() {
  try {
    if (!fs.existsSync(LOCAL_DEDUP_FILE)) return {};
    const raw = JSON.parse(fs.readFileSync(LOCAL_DEDUP_FILE, 'utf8'));
    return raw && typeof raw === 'object' ? raw : {};
  } catch (_) {
    return {};
  }
}

function writeLocalDedup(mapObj) {
  try {
    const entries = Object.entries(mapObj);
    const trimmed = entries.length > MAX_LOCAL_ENTRIES
      ? Object.fromEntries(entries.slice(entries.length - MAX_LOCAL_ENTRIES))
      : mapObj;
    fs.mkdirSync(path.dirname(LOCAL_DEDUP_FILE), { recursive: true });
    fs.writeFileSync(LOCAL_DEDUP_FILE, JSON.stringify(trimmed), 'utf8');
  } catch (_) {}
}

async function claimDeliverySlot(pool, listing, chatId, deliveryHash) {
  const listingId = String(listing?.id ?? 'unknown');
  const chatKey = String(chatId);

  if (pool) {
    try {
      const { rows } = await pool.query(
        `INSERT INTO alert_deliveries (listing_id, chat_id, delivery_hash, status)
         VALUES ($1, $2, $3, 'pending')
         ON CONFLICT (delivery_hash) DO NOTHING
         RETURNING id`,
        [listingId, chatKey, deliveryHash]
      );
      if (rows.length === 0) {
        return { claimed: false, source: 'postgres' };
      }
      return { claimed: true, source: 'postgres' };
    } catch (err) {
      console.warn('[tg-dedup-pg] Fallback to local cache:', err.message);
    }
  }

  const localMap = readLocalDedup();
  if (localMap[deliveryHash]) {
    return { claimed: false, source: 'local' };
  }
  localMap[deliveryHash] = { listingId, chatId: chatKey, ts: Date.now() };
  writeLocalDedup(localMap);
  return { claimed: true, source: 'local' };
}

async function finalizeDeliverySlot(pool, deliveryHash, ok) {
  if (ok) {
    if (pool) {
      try {
        await pool.query(
          `UPDATE alert_deliveries SET status = 'sent', sent_at = NOW() WHERE delivery_hash = $1`,
          [deliveryHash]
        );
      } catch (_) {}
    }
    return;
  }

  // При неуспешно пращане освобождаваме слота, за да може следващ опит да повтори
  if (pool) {
    try {
      await pool.query(`DELETE FROM alert_deliveries WHERE delivery_hash = $1 AND status = 'pending'`, [deliveryHash]);
    } catch (_) {}
  }
  const localMap = readLocalDedup();
  if (localMap[deliveryHash]) {
    delete localMap[deliveryHash];
    writeLocalDedup(localMap);
  }
}

async function sendTelegramMessage(token, chatId, text) {
  if (!token || !chatId || typeof fetch !== 'function') return { ok: false, reason: 'missing_config' };
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 6000);
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: String(chatId),
        text,
        parse_mode: 'HTML',
        disable_web_page_preview: false
      }),
      signal: ctrl.signal
    });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok && Boolean(data.ok), data };
  } catch (err) {
    return { ok: false, reason: err.message };
  } finally {
    clearTimeout(timer);
  }
}

async function dispatchListingAlerts(opts) {
  const {
    listing,
    pool = null,
    alerts = [],
    baseUrl = process.env.PUBLIC_URL || 'https://redsoftwareteam-ltd.onrender.com'
  } = opts || {};

  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token || !listing) return { sent: 0, skipped: true };

  let candidates = Array.isArray(alerts) ? alerts : [];

  if (pool) {
    try {
      const { rows } = await pool.query(
        `SELECT id, telegram_chat_id AS "chatId", city, type, lang, min_price AS "minPrice", max_price AS "maxPrice", min_sqm AS "minSqm", active
         FROM alert_subscriptions
         WHERE active = TRUE AND telegram_chat_id IS NOT NULL`
      );
      if (rows.length) candidates = candidates.concat(rows);
    } catch (_) {
      // Игнорираме, ако таблицата още не е мигрирана
    }
  }

  const matchedChatIds = new Set();
  for (const alert of candidates) {
    const chatId = alert.chatId || alert.telegramChatId || alert.telegram_chat_id;
    if (!chatId) continue;
    if (matchesAlert(alert, listing)) {
      matchedChatIds.add(String(chatId));
    }
  }

  if (!matchedChatIds.size && process.env.TELEGRAM_DEFAULT_CHAT_ID) {
    matchedChatIds.add(String(process.env.TELEGRAM_DEFAULT_CHAT_ID));
  }

  const text = formatListingMessage(listing, baseUrl);

  let sent = 0;
  let deduplicated = 0;

  for (const chatId of matchedChatIds) {
    const deliveryHash = buildDeliveryHash(listing, chatId, text);
    const slot = await claimDeliverySlot(pool, listing, chatId, deliveryHash);
    if (!slot.claimed) {
      deduplicated += 1;
      continue;
    }

    const result = await sendTelegramMessage(token, chatId, text);
    await finalizeDeliverySlot(pool, deliveryHash, result.ok);
    if (result.ok) sent += 1;
  }

  return { sent, deduplicated, recipients: matchedChatIds.size };
}


function normalizeCategoryBg(val) {
  const s = String(val || '').trim().toLowerCase();
  if (!s) return 'наемане';
  if (s.includes('покуп') || s.includes('buy') || s.includes('pokup')) return 'покупка';
  if (s.includes('прод') || s.includes('sale') || s.includes('prodaj')) return 'продажба';
  if (s.includes('отдав') || s.includes('rent_out') || s.includes('otdav')) return 'отдаване под наем';
  if (s.includes('наем') || s.includes('rent')) return 'наемане';
  return val;
}

module.exports = {
  matchesAlert,
  formatListingMessage,
  buildDeliveryHash,
  dispatchListingAlerts
};
