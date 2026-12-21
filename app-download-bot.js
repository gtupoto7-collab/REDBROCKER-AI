const fs = require('fs');
const path = require('path');

const TOKEN =
  process.env.APP_BOT_TOKEN ||
  process.env.BOT_APP_TOKEN ||
  process.env.TELEGRAM_APP_BOT_TOKEN ||
  '';

const BASE_URL = (process.env.PUBLIC_BASE_URL || 'https://redbrocker-ai.onrender.com').replace(/\/+$/, '');
const APK_URL = process.env.RELEASE_APK_URL || `${BASE_URL}/downloads/redbrocker-ai.apk`;
const WIN_URL = process.env.RELEASE_WIN_URL || `${BASE_URL}/downloads/redbrocker-ai-setup.exe`;
const IOS_URL = process.env.RELEASE_IOS_URL || `${BASE_URL}/`;

function detectLocalArtifacts() {
  const dir = path.join(process.cwd(), 'public', 'downloads');
  try {
    if (!fs.existsSync(dir)) return [];
    return fs.readdirSync(dir).filter((f) => !f.startsWith('.'));
  } catch (_) {
    return [];
  }
}

async function tgApi(method, payload) {
  if (!TOKEN) throw new Error('Missing APP_BOT_TOKEN');
  const res = await fetch(`https://api.telegram.org/bot${TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!data.ok) throw new Error(data.description || `Telegram ${method} failed`);
  return data.result;
}

function buildAppMessage() {
  const files = detectLocalArtifacts();
  const lines = [
    'REDBROCKER-AI — Сваляне на приложението',
    '',
    `Уеб / PWA (iOS & всички устройства): ${IOS_URL}`,
    `Android (APK): ${APK_URL}`,
    `Windows: ${WIN_URL}`,
    'Канал: https://t.me/+PIbtSzbjBylkNjE0',
    'Чат: https://t.me/REDBROCKER'
  ];
  if (files.length) {
    lines.push('', `Налични файлове на сървъра: ${files.join(', ')}`);
  }
  return lines.join('\n');
}

async function handleUpdate(update) {
  const msg = update.message || update.callback_query?.message;
  const chatId = msg?.chat?.id;
  if (!chatId) return;

  const text = String(update.message?.text || update.callback_query?.data || '').trim().toLowerCase();

  if (update.callback_query) {
    await tgApi('answerCallbackQuery', { callback_query_id: update.callback_query.id }).catch(() => {});
  }

  const keyboard = {
    inline_keyboard: [
      [{ text: 'Отвори Web / PWA', url: IOS_URL }],
      [
        { text: 'Android APK', url: APK_URL },
        { text: 'Windows', url: WIN_URL }
      ],
      [{ text: 'Статус на файловете', callback_data: 'status' }]
    ]
  };

  if (text === 'status') {
    const files = detectLocalArtifacts();
    await tgApi('sendMessage', {
      chat_id: chatId,
      text: files.length ? `Файлове в /downloads: ${files.join(', ')}` : 'Няма качени бинарни файлове в public/downloads (активен е уеб/PWA линкът).',
      reply_markup: keyboard
    });
    return;
  }

  await tgApi('sendMessage', {
    chat_id: chatId,
    text: buildAppMessage(),
    reply_markup: keyboard
  });
}

async function startPolling() {
  if (!TOKEN) {
    console.log('[app-download-bot] APP_BOT_TOKEN not set; polling skipped.');
    return;
  }
  await tgApi('setMyCommands', {
    commands: [
      { command: 'start', description: 'Линкове за сваляне на REDBROCKER-AI' },
      { command: 'app', description: 'Android / iOS / Windows версия' },
      { command: 'status', description: 'Проверка на наличните файлове' }
    ]
  }).catch((e) => console.warn('[app-download-bot] setMyCommands:', e.message));

  let offset = 0;
  console.log('[app-download-bot] Polling started for @REDBROCKER_APP_BOT');
  while (true) {
    try {
      const updates = await tgApi('getUpdates', { offset, timeout: 25, allowed_updates: ['message', 'callback_query'] });
      for (const u of updates) {
        offset = u.update_id + 1;
        await handleUpdate(u);
      }
    } catch (err) {
      console.error('[app-download-bot] poll error:', err.message);
      await new Promise((r) => setTimeout(r, 4000));
    }
  }
}

if (require.main === module) {
  startPolling();
}

module.exports = { startPolling, buildAppMessage, detectLocalArtifacts };
