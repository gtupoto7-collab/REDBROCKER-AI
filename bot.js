const fs = require('fs');
const path = require('path');

const TOKEN = process.env.TELEGRAM_BOT_TOKEN || '';
const ADMIN_CHAT_ID = process.env.TELEGRAM_CHAT_ID || '';
const PUBLIC_URL = (process.env.PUBLIC_URL || 'https://redbrocker-ai.onrender.com').replace(/\/+$/, '');
const DATA_DIR = path.join(__dirname, 'data');
const LISTINGS_FILE = path.join(DATA_DIR, 'listings.json');
const LEADS_FILE = path.join(DATA_DIR, 'leads.json');

const sessions = new Map(); // chatId -> { mode, city, type, maxPrice, phone }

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

function parseQuery(q) {
  const raw = String(q || '').toLowerCase();
  const type = raw.includes('продаж') || raw.includes('sale') || raw.includes('buy')
    ? 'продажба'
    : raw.includes('наем') || raw.includes('rent')
      ? 'наем'
      : '';
  const sqmMatch = raw.match(/(\d+)\s*(кв|m2|м2|sqm)/i);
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
  for (const [k, label] of cities) {
    if (raw.includes(k)) { city = label; break; }
  }
  return { city, type, maxPrice, minSqm };
}

async function tgApi(method, payload) {
  if (!TOKEN) return null;
  const res = await fetch(`https://api.telegram.org/bot${TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return res.json().catch(() => null);
}

function mainMenuKeyboard() {
  return {
    inline_keyboard: [
      [
        { text: '🏠 Наем', callback_data: 'filter:наем' },
        { text: '🏷️ Продажба', callback_data: 'filter:продажба' }
      ],
      [
        { text: '📩 Остави запитване', callback_data: 'mode:lead' },
        { text: '🌐 Отвори сайта', url: PUBLIC_URL }
      ]
    ]
  };
}

function formatListings(items) {
  if (!items.length) return 'Няма съвпадения в момента. Пробвай с друг град или бюджет.';
  return items.slice(0, 5).map((x, i) => {
    const tag = x.verifiedBroker ? '✅ ' : (x.priority ? '⭐ ' : '');
    const agency = x.agencyName ? ` [${x.agencyName}]` : '';
    const link = x.mediaUrl && /^https?:\/\//i.test(x.mediaUrl) ? `\n🔗 ${x.mediaUrl}` : '';
    return `${i + 1}. ${tag}<b>${escapeHtml(x.title || 'Имот')}</b>${escapeHtml(agency)}\n📍 ${escapeHtml(x.city || '-')} • ${escapeHtml(x.type || '-')} • <b>${x.price || 0}</b> • ${x.sqm || 0} кв.м\n📞 ${escapeHtml(x.phone || 'няма')}${link}`;
  }).join('\n\n');
}

function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

async function saveLead(lead) {
  const leads = readJsonSafe(LEADS_FILE, []);
  leads.unshift(lead);
  writeJsonSafe(LEADS_FILE, leads.slice(0, 2000));

  if (ADMIN_CHAT_ID) {
    const text = [
      '🚨 <b>Нов лийд от REDBORKER_AI_BOT</b>',
      `Заявка: ${escapeHtml(lead.query || '-')}`,
      `Град: ${escapeHtml(lead.city || '-')} | Тип: ${escapeHtml(lead.type || '-')} | Макс: ${lead.maxPrice || '-'}`,
      `Телефон: <b>${escapeHtml(lead.phone || 'не е даден')}</b>`,
      `От: @${escapeHtml(lead.tgUsername || 'unknown')} (${lead.tgChatId})`
    ].join('\n');
    await tgApi('sendMessage', { chat_id: ADMIN_CHAT_ID, text, parse_mode: 'HTML' });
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
    await tgApi('sendMessage', {
      chat_id: chatId,
      parse_mode: 'HTML',
      text: '<b>REDBROCKER-AI</b> (REDSOFTWARETEAM-LTD)\nПрати търсене (напр. <i>София наем 600 45 кв</i>) или избери бутон.',
      reply_markup: mainMenuKeyboard()
    });
    return;
  }

  if (text === '/lead') {
    sessions.set(chatId, { mode: 'lead_query' });
    await tgApi('sendMessage', {
      chat_id: chatId,
      text: 'Напиши какъв имот търсиш (град, тип, бюджет, кв.м):'
    });
    return;
  }

  if (session.mode === 'lead_query') {
    sessions.set(chatId, { mode: 'lead_phone', query: text });
    await tgApi('sendMessage', {
      chat_id: chatId,
      text: 'Супер. Сега прати телефон за обратна връзка (или "-" за да пропуснеш):'
    });
    return;
  }

  if (session.mode === 'lead_phone') {
    const phone = text === '-' ? '' : text;
    const parsed = parseQuery(session.query || '');
    const lead = {
      id: Date.now(),
      createdAt: new Date().toISOString(),
      source: 'telegram_bot',
      tgChatId: chatId,
      tgUsername,
      name: msg.from?.first_name || 'Telegram клиент',
      phone,
      query: session.query || '',
      city: parsed.city,
      type: parsed.type,
      maxPrice: parsed.maxPrice < 9999999 ? parsed.maxPrice : 0
    };
    await saveLead(lead);
    sessions.set(chatId, { mode: 'search' });
    await tgApi('sendMessage', {
      chat_id: chatId,
      text: 'Запитването е записано. Ще се свържем с теб.',
      reply_markup: mainMenuKeyboard()
    });
    return;
  }

  const q = text.replace(/^\/search\s*/i, '').trim();
  const parsed = parseQuery(q);
  const listings = readJsonSafe(LISTINGS_FILE, []);
  const hits = listings
    .filter((x) =>
      (!parsed.city || String(x.city || '').toLowerCase().includes(parsed.city.toLowerCase())) &&
      (!parsed.type || String(x.type || '').toLowerCase().includes(parsed.type.toLowerCase())) &&
      (!parsed.minSqm || Number(x.sqm || 0) >= parsed.minSqm) &&
      Number(x.price || 0) <= parsed.maxPrice
    )
    .sort((a, b) => Number(Boolean(b.verifiedBroker)) - Number(Boolean(a.verifiedBroker)) || Number(Boolean(b.priority)) - Number(Boolean(a.priority)));

  await tgApi('sendMessage', {
    chat_id: chatId,
    parse_mode: 'HTML',
    text: formatListings(hits),
    reply_markup: mainMenuKeyboard()
  });
}

async function handleCallback(cb) {
  const chatId = cb.message?.chat?.id;
  const data = cb.data || '';
  if (!chatId) return;

  await tgApi('answerCallbackQuery', { callback_query_id: cb.id });

  if (data === 'mode:lead') {
    sessions.set(chatId, { mode: 'lead_query' });
    await tgApi('sendMessage', { chat_id: chatId, text: 'Напиши какъв имот търсиш (град, тип, бюджет):' });
    return;
  }

  if (data.startsWith('filter:')) {
    const type = data.split(':')[1];
    const listings = readJsonSafe(LISTINGS_FILE, []);
    const hits = listings.filter((x) => String(x.type || '').toLowerCase().includes(type.toLowerCase()));
    await tgApi('sendMessage', {
      chat_id: chatId,
      parse_mode: 'HTML',
      text: formatListings(hits),
      reply_markup: mainMenuKeyboard()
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
    console.error('[bot] poll error:', err.message);
  }
  setTimeout(pollLoop, 1200);
}

function startBot() {
  if (!TOKEN) {
    console.log('[bot] TELEGRAM_BOT_TOKEN is not set — skipping bot polling.');
    return;
  }
  if (running) return;
  running = true;
  console.log('[bot] REDBORKER_AI_BOT polling started.');
  pollLoop();
}

module.exports = { startBot, saveLead };

if (require.main === module) {
  startBot();
}
