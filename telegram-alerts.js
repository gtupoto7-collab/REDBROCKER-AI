const crypto = require('crypto');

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

  // По избор четем активни абонаменти и от Neon PostgreSQL, ако таблицата съществува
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
  const hash = crypto.createHash('sha1').update(`${listing.id || ''}:${text}`).digest('hex').slice(0, 10);

  let sent = 0;
  for (const chatId of matchedChatIds) {
    const result = await sendTelegramMessage(token, chatId, text);
    if (result.ok) sent += 1;
  }

  return { sent, recipients: matchedChatIds.size, hash };
}

module.exports = {
  matchesAlert,
  formatListingMessage,
  dispatchListingAlerts
};
