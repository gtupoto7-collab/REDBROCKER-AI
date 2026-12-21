const SITE_URL = process.env.PUBLIC_SITE_URL || 'https://redbrocker-ai.onrender.com';
const DONATE_URL = process.env.PAYPAL_DONATE_URL || `${SITE_URL}/#donatePanel`;
const CHANNEL_HANDLE = String(process.env.TELEGRAM_CHANNEL_HANDLE || 'REDBROCKER_OFFICIAL_BULGARIA').replace(/^@/, '');
const CHANNEL_URL = process.env.TELEGRAM_CHANNEL_URL || `https://t.me/${CHANNEL_HANDLE}`;
const HOSTED_BUTTON_ID = process.env.PAYPAL_HOSTED_BUTTON_ID || 'MF7QQZCLSA94A';

function normalizeBgCategory(input) {
  const s = String(input || '').trim().toLowerCase();
  if (!s) return 'наемане';
  if (s.includes('покуп') || s.includes('buy') || s.includes('pokup')) return 'покупка';
  if (s.includes('прод') || s.includes('sale') || s.includes('prodaj')) return 'продажба';
  if (s.includes('отдав') || s.includes('rent_out') || s.includes('otdav')) return 'отдаване под наем';
  if (s.includes('наем') || s.includes('rent')) return 'наемане';
  return 'наемане';
}

function buildUnifiedBotMenu(customText) {
  const text = customText || [
    '<b>REDBROCKER-AI (REDSOFTWARETEAM-LTD)</b>',
    'Избери категория или прати търсене на кирилица (напр. <i>София наемане 600 45 кв</i>).',
    'Можеш и да качиш обява директно: <code>Град | покупка/продажба/наемане/отдаване под наем | цена | кв | телефон | заглавие</code>',
    `Канал: <a href="${CHANNEL_URL}">@${CHANNEL_HANDLE}</a> • PayPal бутон: <code>${HOSTED_BUTTON_ID}</code>`
  ].join('\n');

  return {
    text,
    parse_mode: 'HTML',
    reply_markup: {
      inline_keyboard: [
        [
          { text: 'Покупка', callback_data: 'cat:покупка' },
          { text: 'Продажба', callback_data: 'cat:продажба' }
        ],
        [
          { text: 'Наемане', callback_data: 'cat:наемане' },
          { text: 'Отдаване под наем', callback_data: 'cat:отдаване под наем' }
        ],
        [
          { text: 'Остави запитване', callback_data: 'action:lead' },
          { text: 'Канал REDBROCKER', url: CHANNEL_URL }
        ],
        [
          { text: 'PayPal дарение', url: DONATE_URL },
          { text: 'Отвори сайта', url: SITE_URL }
        ]
      ]
    }
  };
}

function buildChannelPost(listing) {
  const title = listing.title || listing.zaglavie || 'Имот';
  const city = listing.city || listing.grad || 'България';
  const type = normalizeBgCategory(listing.type || listing.tip || 'наемане');
  const price = listing.price ?? listing.cena ?? '';
  const area = listing.area ?? listing.kv ?? '';
  const phone = listing.phone || listing.telefon || '';

  const text = [
    `<b>${title}</b>`,
    `📍 ${city} • ${type}${price ? ` • ${price} €` : ''}${area ? ` • ${area} кв.м` : ''}`,
    phone ? `📞 ${phone}` : '',
    `Канал: <a href="${CHANNEL_URL}">@${CHANNEL_HANDLE}</a>`
  ].filter(Boolean).join('\n');

  return {
    text,
    parse_mode: 'HTML',
    reply_markup: {
      inline_keyboard: [
        [
          { text: 'Отвори сайта', url: SITE_URL },
          { text: 'PayPal дарение', url: DONATE_URL }
        ]
      ]
    }
  };
}

function formatBotListingsDigest(listings, categoryLabel) {
  const cat = normalizeBgCategory(categoryLabel);
  const top = (Array.isArray(listings) ? listings : []).slice(0, 5);
  if (!top.length) {
    return buildUnifiedBotMenu(
      `<b>REDBROCKER-AI</b> — Няма намерени обяви за <b>${cat}</b>.\nНапиши град, тип и бюджет (напр. <i>София покупка 120000</i>):`
    );
  }

  const lines = top.map((item, idx) => {
    const title = item.title || item.zaglavie || 'Имот';
    const city = item.city || item.grad || 'България';
    const type = normalizeBgCategory(item.type || item.tip || cat);
    const price = item.price ?? item.cena ?? '';
    const area = item.area ?? item.kv ?? '';
    const phone = item.phone || item.telefon || '';
    return [
      `${idx + 1}. <b>${title}</b>`,
      `📍 ${city} • ${type}${price ? ` • ${price} €` : ''}${area ? ` • ${area} кв.м` : ''}`,
      phone ? `📞 ${phone}` : ''
    ].filter(Boolean).join('\n');
  });

  return buildUnifiedBotMenu(
    `<b>Резултати (${cat}):</b>\n\n${lines.join('\n\n')}\n\nНапиши какъв имот търсиш (град, тип, бюджет):`
  );
}

module.exports = {
  normalizeBgCategory,
  buildUnifiedBotMenu,
  buildChannelPost,
  formatBotListingsDigest
};

function buildPlatformMapUrl(listing, platform = 'auto') {
  const loc = formatLocation(listing);
  const q = encodeURIComponent(loc);
  const lat = listing?.lat ?? listing?.latitude;
  const lng = listing?.lng ?? listing?.longitude;
  const hasCoords = Number.isFinite(Number(lat)) && Number.isFinite(Number(lng));

  const appleMaps = hasCoords
    ? `maps://?ll=${encodeURIComponent(lat)},${encodeURIComponent(lng)}&q=${q}`
    : `maps://?q=${q}`;
  const googleMaps = hasCoords
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${lat},${lng}`)}`
    : `https://www.google.com/maps/search/?api=1&query=${q}`;
  const androidGeo = hasCoords
    ? `geo:${encodeURIComponent(lat)},${encodeURIComponent(lng)}?q=${encodeURIComponent(`${lat},${lng}(${loc})`)}`
    : `geo:0,0?q=${q}`;

  if (platform === 'ios') return appleMaps;
  if (platform === 'android') return androidGeo;
  return googleMaps;
}

module.exports.buildPlatformMapUrl = buildPlatformMapUrl;
