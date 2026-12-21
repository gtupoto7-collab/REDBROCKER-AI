const fs = require('fs');
const path = require('path');

const PUBLIC_URL = (process.env.PUBLIC_URL || 'https://redbrocker-ai.onrender.com').replace(/\/+$/, '');
const TOKEN = process.env.BOT_OFFICIAL_TOKEN || process.env.TELEGRAM_BOT_TOKEN || '';
const ADMIN_CHAT_ID = process.env.TELEGRAM_CHAT_ID || '';

const DATA_DIR = path.join(__dirname, 'data');
const LISTINGS_FILE = path.join(DATA_DIR, 'listings.json');
const LEADS_FILE = path.join(DATA_DIR, 'leads.json');

const sessions = new Map();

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

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function parseQuery(q) {
  const raw = String(q || '').toLowerCase();
  const type = raw.includes('продаж') || raw.includes('prodaj') || raw.includes('sale') || raw.includes('buy')
    ? 'продажба'
    : raw.includes('наем') || raw.includes('naem') || raw.includes('rent')
      ? 'наем'
      : '';
  const sqmMatch = raw.match(/(\d+)\s*(кв|kv|m2|м2|sqm)/i);
  const minSqm = sqmMatch ? Number(sqmMatch[1]) : 0;
  const nums = (raw.match(/\b\d{2,7}\b/g) || []).map(Number).filter((n) => n !== minSqm);
  const maxPrice = nums.length ? Math.max(...nums) : 9999999;

  const cities = [
    ['софия', 'София'], ['sofia', 'София'],
    ['варна', 'Варна'], ['varna', 'Варна'],
    ['пловдив', 'Пловдив'], ['plovdiv', 'Пловдив'],
    ['перник', 'Перник'], ['pernik', 'Перник'],
    ['бургас', 'Бургас'], ['burgas', 'Бургас'],
    ['london', 'London'], ['berlin', 'Berlin']
  ];
  let city = '';
  for (const [key, label] of cities) {
    if (raw.includes(key)) { city = label; break; }
  }
  return { city, type, maxPrice, minSqm };
}

async function tgCall(method, payload) {
  if (!TOKEN) return null;
  const res = await fetch(`https://api.telegram.org/bot${TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return res.json().catch(() => null);
}

function mainKeyboard() {
  return {
    inline_keyboard: [
      [
        { text: 'Naem', callback_data: 'type:naem' },
        { text: 'Prodajba', callback_data: 'type:prodajba' }
      ],
      [
        { text: 'Ostavi zapitvane', callback_data: 'mode:lead' },
        { text: 'Otvori saita', url: PUBLIC_URL }
      ]
    ]
  };
}

function formatListings(items) {
  if (!items.length) return 'Nyama suvpadeniya v momenta. Probvai s drug grad ili byudjet.';
  return items.slice(0, 5).map((x, i) => {
    const tag = x.verifiedBroker ? '✅ ' : (x.priority ? '⭐ ' : '');
    const agency = x.agencyName ? ` [${x.agencyName}]` : '';
    const link = x.mediaUrl && /^https?:\/\//i.test(x.mediaUrl) ? `\n🔗 ${x.mediaUrl}` : '';
    return `${i + 1}. ${tag}<b>${esc(x.title || 'Imot')}</b>${esc(agency)}\n📍 ${esc(x.city || '-')} • ${esc(x.type || '-')} • <b>${x.price || 0}</b> • ${x.sqm || 0} kv.m\n📞 ${esc(x.phone || 'nyama')}${link}`;
  }).join('\n\n');
}

function searchListings(query) {
  const parsed = parseQuery(query);
  const all = readJsonSafe(LISTINGS_FILE, []);
  return all
    .filter((x) =>
      (!parsed.city || String(x.city || '').toLowerCase().includes(parsed.city.toLowerCase())) &&
      (!parsed.type || String(x.type || '').toLowerCase().includes(parsed.type.toLowerCase().slice(0, 4))) &&
      (!parsed.minSqm || Number(x.sqm || 0) >= parsed.minSqm) &&
      Number(x.price || 0) <= parsed.maxPrice
    )
    .sort((a, b) =>
      Number(Boolean(b.verifiedBroker)) - Number(Boolean(a.verifiedBroker)) ||
      Number(Boolean(b.priority)) - Number(Boolean(a.priority))
    );
}

async function saveLead(lead) {
  const leads = readJsonSafe(LEADS_FILE, []);
  leads.unshift(lead);
  writeJsonSafe(LEADS_FILE, leads.slice(0, 2000));

  if (ADMIN_CHAT_ID) {
    const text = [
      '🚨 <b>Nov lead — REDBROCKER-AI</b>',
      `Zayavka: ${esc(lead.query || '-')}`,
      `Grad: ${esc(lead.city || '-')} | Tip: ${esc(lead.type || '-')} | Maks: ${lead.maxPrice || '-'}`,
      `Telefon: <b>${esc(lead.phone || 'ne e daden')}</b>`,
      `Ot: @${esc(lead.tgUsername || 'unknown')} (${lead.tgChatId})`,
      'Kontakt: +359 879813928 / Telegram 35979101752'
    ].join('\n');
    await tgCall('sendMessage', { chat_id: ADMIN_CHAT_ID, text, parse_mode: 'HTML' });
  }
}

async function handleMessage(msg) {
  const chatId = msg.chat.id;
  const text = (msg.text || '').trim();
  const tgUsername = msg.from?.username || '';
  if (!text) return;

  const session = sessions.get(chatId) || { mode: 'search' };

  if (text === '/start' || text === '/help') {
    sessions.set(chatId, { mode: 'search' });
    await tgCall('sendMessage', {
      chat_id: chatId,
      parse_mode: 'HTML',
      text: '<b>REDBROCKER-AI</b> (REDSOFTWARETEAM-LTD)\nPrati tursene (napr. <i>Sofia naem 600 45 kv</i>) ili izberi buton.',
      reply_markup: mainKeyboard()
    });
    return;
  }

  if (text === '/post') {
    sessions.set(chatId, { mode: 'post_listing' });
    await tgCall('sendMessage', {
      chat_id: chatId,
      text: 'Prati obqvata v edin red: Grad | Tip (naem/prodajba) | Cena | Kv.m | Telefon | Zaglavie (po izbor: link kum snimka/video)'
    });
    return;
  }

  if (session.mode === 'post_listing') {
    const parts = text.split('|').map((s) => s.trim());
    const [city = 'Sofia', type = 'naem', price = '0', sqm = '0', phone = '', title = 'Imot ot bot', mediaUrl = ''] = parts;
    const listing = {
      id: Date.now(),
      createdAt: new Date().toISOString(),
      source: 'bot_official',
      brokerName: msg.from?.first_name || 'Telegram potrebitel',
      agencyName: 'FREE / Telegram',
      city,
      type,
      price: Number(price) || 0,
      sqm: Number(sqm) || 0,
      phone,
      title,
      mediaUrl: /^https?:\/\//i.test(mediaUrl) ? mediaUrl : '',
      photos: /^https?:\/\//i.test(mediaUrl) ? [mediaUrl] : []
    };
    const listings = readJsonSafe(LISTINGS_FILE, []);
    listings.unshift(listing);
    writeJsonSafe(LISTINGS_FILE, listings.slice(0, 5000));
    const pub = await publishListingToChannel(listing);
    if (pub?.url) {
      listing.tgChannelMessageId = pub.messageId;
      listing.tgChannelUrl = pub.url;
      writeJsonSafe(LISTINGS_FILE, listings);
    }
    sessions.set(chatId, { mode: 'search' });
    await tgCall('sendMessage', {
      chat_id: chatId,
      parse_mode: 'HTML',
      text: pub?.url
        ? `Obqvata e publikuvana v @REDBROCKER: ${esc(pub.url)}`
        : 'Obqvata e zapisana v bazata (proveri dali bot-ut e admin v @REDBROCKER).'
    });
    return;
  }

  if (text === '/lead') {
    sessions.set(chatId, { mode: 'lead_query' });
    await tgCall('sendMessage', { chat_id: chatId, text: 'Napishi kakuv imot tursish (grad, tip, byudjet, kv.m):' });
    return;
  }

  if (session.mode === 'lead_query') {
    sessions.set(chatId, { mode: 'lead_phone', query: text });
    await tgCall('sendMessage', { chat_id: chatId, text: 'Prati telefon za obratna vruzka (ili "-" za da propusnesh):' });
    return;
  }

  if (session.mode === 'lead_phone') {
    const phone = text === '-' ? '' : text;
    const parsed = parseQuery(session.query || '');
    await saveLead({
      id: Date.now(),
      createdAt: new Date().toISOString(),
      source: 'bot_official',
      tgChatId: chatId,
      tgUsername,
      name: msg.from?.first_name || 'Telegram klient',
      phone,
      query: session.query || '',
      city: parsed.city,
      type: parsed.type,
      maxPrice: parsed.maxPrice < 9999999 ? parsed.maxPrice : 0
    });
    sessions.set(chatId, { mode: 'search' });
    await tgCall('sendMessage', {
      chat_id: chatId,
      text: 'Zapitvaneto e zapisano. Shte se svarjem s teb.',
      reply_markup: mainKeyboard()
    });
    return;
  }

  const q = text.replace(/^\/search\s*/i, '').trim();
  const hits = searchListings(q);
  await tgCall('sendMessage', {
    chat_id: chatId,
    parse_mode: 'HTML',
    text: formatListings(hits),
    reply_markup: mainKeyboard()
  });
}

async function handleCallback(cb) {
  const chatId = cb.message?.chat?.id;
  const data = cb.data || '';
  if (!chatId) return;

  await tgCall('answerCallbackQuery', { callback_query_id: cb.id });

  if (data === 'mode:lead') {
    sessions.set(chatId, { mode: 'lead_query' });
    await tgCall('sendMessage', { chat_id: chatId, text: 'Napishi kakuv imot tursish (grad, tip, byudjet):' });
    return;
  }

  if (data.startsWith('type:')) {
    const type = data.split(':')[1];
    const hits = searchListings(type);
    await tgCall('sendMessage', {
      chat_id: chatId,
      parse_mode: 'HTML',
      text: formatListings(hits),
      reply_markup: mainKeyboard()
    });
  }
}

let offset = 0;
let running = false;

async function pollLoop() {
  if (!TOKEN) return;
  try {
    const res = await fetch(`https://api.telegram.org/bot${TOKEN}/getUpdates?timeout=25&offset=${offset}`);
    const data = await res.json();
    if (data && data.ok && Array.isArray(data.result)) {
      for (const upd of data.result) {
        offset = upd.update_id + 1;
        if (upd.message) await handleMessage(upd.message);
        if (upd.callback_query) await handleCallback(upd.callback_query);
      }
    }
  } catch (err) {
    console.error('[bot-official] poll error:', err.message);
  }
  setTimeout(pollLoop, 1200);
}

function startOfficialBot() {
  if (!TOKEN) {
    console.log('[bot-official] BOT_OFFICIAL_TOKEN / TELEGRAM_BOT_TOKEN not set — skipped.');
    return;
  }
  if (running) return;
  running = true;
  console.log('[bot-official] polling started.');
  pollLoop();
}

module.exports = { startOfficialBot, saveLead };
if (require.main === module) startOfficialBot();
