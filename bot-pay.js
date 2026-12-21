const fs = require('fs');
const path = require('path');

const TOKEN = process.env.BOT_PAY_TOKEN || '';
const ADMIN_CHAT_ID = process.env.TELEGRAM_CHAT_ID || '';
const PAYPAL_CHECKOUT_URL = process.env.PAYPAL_CHECKOUT_URL || '';
const KEEPER_WALLET_NOTE = process.env.KEEPER_WALLET_NOTE || 'Telegram Stars + Keeper / TON checkout';

const DATA_DIR = path.join(__dirname, 'data');
const PAYMENTS_FILE = path.join(DATA_DIR, 'payments.json');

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

async function tgCall(method, payload) {
  if (!TOKEN) return null;
  const res = await fetch(`https://api.telegram.org/bot${TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return res.json().catch(() => null);
}

function payKeyboard() {
  const rows = [
    [{ text: '⭐ Telegram Stars — Boost (250 XTR)', callback_data: 'stars:boost' }],
    [{ text: '💎 Agency Pro — Stars (750 XTR)', callback_data: 'stars:pro' }]
  ];
  if (PAYPAL_CHECKOUT_URL) {
    rows.push([{ text: '💳 Плати през PayPal', url: PAYPAL_CHECKOUT_URL }]);
  }
  return { inline_keyboard: rows };
}

async function handleMessage(msg) {
  const chatId = msg.chat.id;
  const text = (msg.text || '').trim();

  if (msg.successful_payment) {
    const payments = readJsonSafe(PAYMENTS_FILE, []);
    const record = {
      id: Date.now(),
      method: 'telegram_stars',
      tgChatId: chatId,
      tgUsername: msg.from?.username || '',
      amount: msg.successful_payment.total_amount,
      currency: msg.successful_payment.currency,
      payload: msg.successful_payment.invoice_payload,
      createdAt: new Date().toISOString()
    };
    payments.unshift(record);
    writeJsonSafe(PAYMENTS_FILE, payments.slice(0, 2000));

    await tgCall('sendMessage', {
      chat_id: chatId,
      text: 'Плащането със Stars е получено. Профилът ще бъде активиран.'
    });

    if (ADMIN_CHAT_ID) {
      await tgCall('sendMessage', {
        chat_id: ADMIN_CHAT_ID,
        parse_mode: 'HTML',
        text: `💰 <b>Ново Stars плащане</b>\nОт: @${esc(record.tgUsername || chatId)}\nСума: <b>${record.amount} ${esc(record.currency)}</b>\nPayload: <code>${esc(record.payload)}</code>`
      });
    }
    return;
  }

  if (text === '/start' || text === '/help' || text === '/pay') {
    await tgCall('sendMessage', {
      chat_id: chatId,
      parse_mode: 'HTML',
      text: [
        '<b>REDBROCKER-AI Billing Bot</b>',
        'Плащания от агенции и брокери: <b>PayPal</b> и <b>Telegram Stars</b>.',
        `<i>${esc(KEEPER_WALLET_NOTE)}</i>`,
        PAYPAL_CHECKOUT_URL ? '' : '⚠️ <code>PAYPAL_CHECKOUT_URL</code> още не е зададен в Render.'
      ].filter(Boolean).join('\n'),
      reply_markup: payKeyboard()
    });
  }
}

async function handleCallback(cb) {
  const chatId = cb.message?.chat?.id;
  const data = cb.data || '';
  await tgCall('answerCallbackQuery', { callback_query_id: cb.id });
  if (!chatId) return;

  if (data === 'stars:boost') {
    await tgCall('sendInvoice', {
      chat_id: chatId,
      title: 'REDBROCKER-AI Agency Boost',
      description: 'Приоритетно показване на агенция и обяви за 30 дни',
      payload: `boost_${chatId}_${Date.now()}`,
      currency: 'XTR',
      prices: [{ label: 'Agency Boost', amount: 250 }]
    });
  } else if (data === 'stars:pro') {
    await tgCall('sendInvoice', {
      chat_id: chatId,
      title: 'REDBROCKER-AI Agency Pro',
      description: 'Пълен приоритет + значка Потвърдена агенция за 30 дни',
      payload: `pro_${chatId}_${Date.now()}`,
      currency: 'XTR',
      prices: [{ label: 'Agency Pro', amount: 750 }]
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
        if (upd.pre_checkout_query) {
          await tgCall('answerPreCheckoutQuery', {
            pre_checkout_query_id: upd.pre_checkout_query.id,
            ok: true
          });
        } else if (upd.message) {
          await handleMessage(upd.message);
        } else if (upd.callback_query) {
          await handleCallback(upd.callback_query);
        }
      }
    }
  } catch (err) {
    console.error('[bot-pay] poll error:', err.message);
  }
  setTimeout(pollLoop, 1500);
}

function startPayBot() {
  if (!TOKEN) {
    console.log('[bot-pay] BOT_PAY_TOKEN not set — skipped.');
    return;
  }
  if (running) return;
  running = true;
  console.log('[bot-pay] polling started.');
  pollLoop();
}

module.exports = { startPayBot };
if (require.main === module) startPayBot();
