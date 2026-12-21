function normalizeToken(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

function normalizeList(input) {
  const raw = Array.isArray(input)
    ? input
    : String(input || '')
        .split(',')
        .map((s) => s.trim());
  return [...new Set(raw.map(normalizeToken).filter(Boolean))];
}

function isSubscriptionActive(sub, now = new Date()) {
  if (!sub || sub.status !== 'active') return false;
  const exp = sub.expires_at || sub.expiresAt;
  if (!exp) return true;
  const expTime = new Date(exp).getTime();
  return Number.isFinite(expTime) && expTime > now.getTime();
}

function listingMatchesMonitorFilters(listing, filters = {}) {
  const categories = normalizeList(filters.categories);
  const cities = normalizeList(filters.cities);

  const listingCategory = normalizeToken(
    listing.category || listing.type || listing.property_type || ''
  );
  const listingCity = normalizeToken(
    listing.city || listing.town || listing.location || ''
  );

  const categoryOk =
    categories.length === 0 || (listingCategory && categories.includes(listingCategory));
  const cityOk =
    cities.length === 0 || (listingCity && cities.includes(listingCity));

  return categoryOk && cityOk;
}

function buildMonitorRecipients(subscriptions = [], listing = {}, now = new Date()) {
  const recipients = [];

  for (const sub of subscriptions) {
    if (sub.tier !== 'monitor') continue;
    if (!isSubscriptionActive(sub, now)) continue;

    const filters = {
      categories: sub.categories || [],
      cities: sub.cities || []
    };

    if (!listingMatchesMonitorFilters(listing, filters)) continue;

    recipients.push({
      subscriptionId: sub.id,
      userId: sub.user_id ?? sub.userId ?? null,
      agencyName: sub.agency_name || sub.agencyName || '',
      telegramChatId: sub.telegram_chat_id || sub.telegramChatId || null,
      channels: {
        telegram: Boolean(sub.telegram_chat_id || sub.telegramChatId),
        app: true
      },
      matchedFilters: {
        categories: normalizeList(filters.categories),
        cities: normalizeList(filters.cities)
      }
    });
  }

  return recipients;
}

module.exports = {
  normalizeToken,
  normalizeList,
  isSubscriptionActive,
  listingMatchesMonitorFilters,
  buildMonitorRecipients
};
