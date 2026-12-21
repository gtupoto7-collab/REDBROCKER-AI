const fs = require('fs');
const path = require('path');

const PUBLIC_URL = (process.env.PUBLIC_URL || 'https://redbrocker-ai.onrender.com').replace(/\/+$/, '');
const DATA_DIR = path.join(__dirname, 'data');
const LISTINGS_FILE = path.join(DATA_DIR, 'listings.json');
const LEADS_FILE = path.join(DATA_DIR, 'leads.json');
const PAYMENTS_FILE = path.join(DATA_DIR, 'payments.json');

const TOKENS = {
  official: process.env.BOT_OFFICIAL_TOKEN || process.env.TELEGRAM_BOT_TOKEN || '',
  pay: process.env.BOT_PAY_TOKEN || '',
  downloads: process.env.BOT_DOWNLOADS_TOKEN || ''
};

const DOWNLOADS = {
  android: process.env.DL_ANDROID_URL || `${PUBLIC_URL}/downloads/redbrocker-android.apk`,
  windows: process.env.DL_WINDOWS_URL || `${PUBLIC_URL}/downloads/redbrocker-setup.exe`,
  linux: process.env.DL_LINUX_URL || `${PUBLIC_URL}/downloads/redbrocker-linux.AppImage`,
  ios: process.env.DL_IOS_URL || `${PUBLIC_URL}/downloads/redbrocker-ios.html`
};

const PAYPAL_CHECKOUT_URL = process.env.PAYPAL_CHECKOUT_URL || '';
const KEEPER_WALLET_NOTE = process.env.KEEPER_WALLET_NOTE || 'Telegram Stars + Keeper / TON checkout';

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
  return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

async function tgCall(token, method, payload) {
  if (!token) return null;
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return res.json().catch(() => null);
}

// BOT 1: Oficialen (katalog, tursene, lead-ove)
async function handleOfficial(msg, cb) {
  const token = TOKENS.official;
  if (cb) {
    const chatId = cb.message?.chat?.id;
    const data = cb.data || '';
    await tgCall(token, 'answerCallbackQuery', { callback_query_id: cb.id });
    if (!chatId) return;
    const type = data.replace('type:', '');
    const hits = readJsonSafe(LISTINGS_FILE, []).filter((x) =>
      String(x.type || '').toLowerCase().includes(type.toLowerCase())
    );
    const txt = hits.slice(0, 5).map((x, i) =>
      `${i + 1}. <b>${esc(x.title)}</b> — ${esc(x.city)} • ${x.price} • Tel: ${esc(x.phone || '-')}`
    ).join('\n') || 'Nyama obyavi.';
    await tgCall(token, 'sendMessage', { chat_id: chatId, parse_mode: 'HTML', text: txt });
    return;
  }

  const chatId = msg.chat.id;
  const text = (msg.text || '').trim();
  if (!text) return;

  if (text === '/start' || text === '/help') {
    await tgCall(token, 'sendMessage', {
      chat_id: chatId,
      parse_mode: 'HTML',
      text: '<b>REDBROCKER-AI Official Bot</b>\nPrati tursene (napr. <i>Sofia naem 600</i>) ili izberi tip.',
      reply_markup: {
        inline_keyboard: [
          [
            { text: 'Naem', callback_data: 'type:naem' },
            { text: 'Prodajba', callback_data: 'type:prodajba' }
          ],
          [{ text: 'Otvori saita', url: PUBLIC_URL }]
        ]
      }
    });
    return;
  }

  const q = text.replace(/^\/search\s*/i, '').trim().toLowerCase();
  const hits = readJsonSafe(LISTINGS_FILE, []).filter((x) =>
    !q || `${x.title || ''} ${x.city || ''} ${x.type || ''} ${x.agencyName || ''}`.toLowerCase().includes(q)
  );
  const leads = readJsonSafe(LEADS_FILE, []);
  leads.unshift({ id: Date.now(), source: 'bot_official', tgChatId: chatId, query: text, createdAt: new Date().toISOString() });
  writeJsonSafe(LEADS_FILE, leads.slice(0, 2000));

  const txt = hits.slice(0, 5).map((x, i) =>
    `${i + 1}. <b>${esc(x.title)}</b> — ${esc(x.city)} • ${x.price} • Tel: ${esc(x.phone || '-')}`
  ).join('\n') || 'Nyama suvpadeniya. Zapitvaneto e zapisano.';

  await tgCall(token, 'sendMessage', { chat_id: chatId, parse_mode: 'HTML', text: txt });
}

// BOT 2: Plashtaniya (PayPal + Telegram Stars / Keeper)
async function handlePay(msg, cb) {
  const token = TOKENS.pay;
  if (cb) {
    const chatId = cb.message?.chat?.id;
    await tgCall(token, 'answerCallbackQuery', { callback_query_id: cb.id });
    if (!chatId) return;
    if (cb.data === 'stars:boost') {
      await tgCall(token, 'sendInvoice', {
        chat_id: chatId,
        title: 'REDBROCKER-AI Agency Boost',
        description: 'Prioritetno pokazvane na agenciya / obyavi za 30 dni',
        payload: `boost_${chatId}_${Date.now()}`,
        currency: 'XTR',
        prices: [{ label: 'Agency Boost', amount: 250 }]
      });
    }
    return;
  }

  if (msg.pre_checkout_query) {
    await tgCall(token, 'answerPreCheckoutQuery', {
      pre_checkout_query_id: msg.pre_checkout_query.id,
      ok: true
    });
    return;
  }

  const chatId = msg.chat.id;
  if (msg.successful_payment) {
    const payments = readJsonSafe(PAYMENTS_FILE, []);
    payments.unshift({
      id: Date.now(),
      method: 'telegram_stars',
      tgChatId: chatId,
      amount: msg.successful_payment.total_amount,
      currency: msg.successful_payment.currency,
      payload: msg.successful_payment.invoice_payload,
      createdAt: new Date().toISOString()
    });
    writeJsonSafe(PAYMENTS_FILE, payments.slice(0, 2000));
    await tgCall(token, 'sendMessage', { chat_id: chatId, text: 'Plashtaneto sus Stars e potvurdeno.' });
    return;
  }

  const rows = [
    [{ text: 'Plati s Telegram Stars (250 XTR)', callback_data: 'stars:boost' }]
  ];
  if (PAYPAL_CHECKOUT_URL) {
    rows.push([{ text: 'Plati prez PayPal', url: PAYPAL_CHECKOUT_URL }]);
  }

  await tgCall(token, 'sendMessage', {
    chat_id: chatId,
    parse_mode: 'HTML',
    text: `<b>REDBROCKER-AI Billing Bot</b>\nPaketi za agencii: PayPal + Telegram Stars.\n<i>${esc(KEEPER_WALLET_NOTE)}</i>`,
    reply_markup: { inline_keyboard: rows }
  });
}

// BOT 3: Downloads (Android, Windows, Linux, iOS)
async function handleDownloads(msg, cb) {
  const token = TOKENS.downloads;
  if (cb) {
    const chatId = cb.message?.chat?.id;
    const os = (cb.data || '').replace('dl:', '');
    await tgCall(token, 'answerCallbackQuery', { callback_query_id: cb.id });
    if (!chatId || !DOWNLOADS[os]) return;
    await tgCall(token, 'sendMessage', {
      chat_id: chatId,
      parse_mode: 'HTML',
      text: `Fail za <b>${esc(os.toUpperCase())}</b>:\n${esc(DOWNLOADS[os])}`
    });
    return;
  }

  const chatId = msg.chat.id;
  await tgCall(token, 'sendMessage', {
    chat_id: chatId,
    parse_mode: 'HTML',
    text: '<b>REDBROCKER-AI Downloads Bot</b>\nIzberi platforma za svalyane:',
    reply_markup: {
      inline_keyboard: [
        [
          { text: 'Android (APK)', callback_data: 'dl:android' },
          { text: 'Windows (EXE)', callback_data: 'dl:windows' }
        ],
        [
          { text: 'Linux', callback_data: 'dl:linux' },
          { text: 'iOS', callback_data: 'dl:ios' }
        ]
      ]
    }
  });
}

const offsets = { official: 0, pay: 0, downloads: 0 };
const started = new Set();

async function pollOne(role, handler) {
  const token = TOKENS[role];
  if (!token) return;
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/getUpdates?timeout=25&offset=${offsets[role]}`);
    const data = await res.json();
    if (data && data.ok && Array.isArray(data.result)) {
      for (const upd of data.result) {
        offsets[role] = upd.update_id + 1;
        if (upd.pre_checkout_query && role === 'pay') {
          await handler({ pre_checkout_query: upd.pre_checkout_query }, null);
        } else if (upd.message) {
          await handler(upd.message, null);
        } else if (upd.callback_query) {
          await handler(null, upd.callback_query);
        }
      }
    }
  } catch (err) {
    console.error(`[bots:${role}] poll error:`, err.message);
  }
  setTimeout(() => pollOne(role, handler), 1500);
}

function startBots() {
  const map = [
    ['official', handleOfficial],
    ['pay', handlePay],
    ['downloads', handleDownloads]
  ];
  for (const [role, fn] of map) {
    if (!TOKENS[role]) {
      console.log(`[bots:${role}] token not set — skipped.`);
      continue;
    }
    if (started.has(role)) continue;
    started.add(role);
    console.log(`[bots:${role}] polling started.`);
    pollOne(role, fn);
  }
}

module.exports = { startBots };
if (require.main === module) startBots();
