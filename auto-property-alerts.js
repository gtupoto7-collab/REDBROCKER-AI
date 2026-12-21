const crypto = require('crypto');
const {
  normalizeBgCategory,
  formatLocation,
  buildListingCard
} = require('./telegram-bot-bg');

function makeAlertKey(subscriber, listing) {
  const subId = String(subscriber.id || subscriber.chatId || subscriber.chat_id || subscriber.contact || 'anon');
  const listId = String(listing.id || listing._id || listing.url || `${listing.title || ''}:${listing.price || ''}`);
  return crypto.createHash('sha256').update(`${subId}|${listId}`).digest('hex');
}

function matchesSubscription(sub, listing) {
  if (!sub || sub.active === false || sub.paused === true) return false;

  const subCity = String(sub.city || sub.grad || '').trim().toLowerCase();
  const itemCity = String(listing.city || listing.grad || '').trim().toLowerCase();
  if (subCity && subCity !== 'всички' && itemCity && !itemCity.includes(subCity) && !subCity.includes(itemCity)) {
    return false;
  }

  const subType = String(sub.type || sub.tip || sub.category || '').trim();
  if (subType && subType.toLowerCase() !== 'всички') {
    const want = normalizeBgCategory(subType);
    const got = normalizeBgCategory(listing.type || listing.tip || listing.category);
    if (want !== got) return false;
  }

  const maxPrice = Number(sub.maxPrice ?? sub.max_price ?? sub.budget ?? 0);
  const price = Number(listing.price ?? listing.cena ?? 0);
  if (Number.isFinite(maxPrice) && maxPrice > 0 && Number.isFinite(price) && price > 0 && price > maxPrice) {
    return false;
  }

  return true;
}

async function sendCardToChat(fetchFn, botToken, chatId, card) {
  const base = `https://api.telegram.org/bot${botToken}`;
  if (card.method === 'sendPhoto' && card.photo) {
    const r = await fetchFn(`${base}/sendPhoto`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        photo: card.photo,
        caption: card.caption,
        parse_mode: card.parse_mode,
        reply_markup: card.reply_markup
      })
    });
    const j = await r.json().catch(() => ({}));
    if (r.ok && j.ok) return { ok: true, mode: 'photo', messageId: j.result?.message_id };
  }

  const r = await fetchFn(`${base}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text: card.text || card.caption,
      parse_mode: card.parse_mode,
      disable_web_page_preview: false,
      reply_markup: card.reply_markup
    })
  });
  const j = await r.json().catch(() => ({}));
  return { ok: Boolean(r.ok && j.ok), mode: 'text', messageId: j.result?.message_id, error: j.description };
}

async function notifySubscribersForListing(listing, deps = {}) {
  const fetchFn = deps.fetchFn || global.fetch;
  const botToken = String(deps.botToken || (process.env.TELEGRAM_BOT_TOKEN || process.env.BOT_OFFICIAL_TOKEN) || '').trim();
  const channelChatId = String(deps.channelChatId || (process.env.TELEGRAM_CHANNEL_CHAT_ID || process.env.TELEGRAM_CHANNEL_ID) || '').trim();
  const subscribers = Array.isArray(deps.subscribers) ? deps.subscribers : [];
  const hasSent = deps.hasSent || (async () => false);
  const markSent = deps.markSent || (async () => {});

  const card = buildListingCard(listing, { alert: true });
  const results = { matched: 0, sent: 0, skippedDuplicate: 0, failed: 0, channelSent: false };

  if (botToken && channelChatId) {
    try {
      const chRes = await sendCardToChat(fetchFn, botToken, channelChatId, card);
      results.channelSent = chRes.ok;
    } catch (_) {
      results.channelSent = false;
    }
  }

  for (const sub of subscribers) {
    if (!matchesSubscription(sub, listing)) continue;
    results.matched += 1;

    const key = makeAlertKey(sub, listing);
    if (await hasSent(key)) {
      results.skippedDuplicate += 1;
      continue;
    }

    const chatId = sub.chatId || sub.chat_id || sub.telegram_chat_id;
    if (!botToken || !chatId) {
      results.failed += 1;
      continue;
    }

    try {
      const res = await sendCardToChat(fetchFn, botToken, chatId, card);
      if (res.ok) {
        results.sent += 1;
        await markSent(key, sub, listing, res);
      } else {
        results.failed += 1;
      }
    } catch (_) {
      results.failed += 1;
    }
  }

  return {
    ...results,
    location: formatLocation(listing),
    category: normalizeBgCategory(listing.type || listing.tip || listing.category)
  };
}

module.exports = {
  makeAlertKey,
  matchesSubscription,
  notifySubscribersForListing
};
