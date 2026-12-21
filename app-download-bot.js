const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const TOKEN =
  process.env.APP_BOT_TOKEN ||
  process.env.BOT_APP_TOKEN ||
  process.env.TELEGRAM_APP_BOT_TOKEN ||
  '';

const BASE_URL = (process.env.PUBLIC_BASE_URL || 'https://redbrocker-ai.onrender.com').replace(/\/+$/, '');
const DATA_ROOT = process.env.DOWNLOADS_DIR || path.join(process.cwd(), 'public', 'downloads');
const CATALOG_FILE = process.env.DOWNLOADS_CATALOG_FILE || path.join(process.cwd(), 'data', 'downloads-catalog.json');
const MAX_BOT_DOWNLOAD_BYTES = 20 * 1024 * 1024;

const ADMIN_IDS = new Set(
  String(process.env.APP_BOT_ADMIN_IDS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
);

const ALLOWED_EXT = new Set([
  '.apk', '.aab', '.xapk',
  '.ipa', '.plist',
  '.exe', '.msi', '.msix', '.appx',
  '.dmg', '.pkg',
  '.zip', '.rar', '.7z', '.tar', '.gz',
  '.pdf', '.json'
]);

function ensureDirs() {
  for (const sub of ['', 'android', 'ios', 'windows', 'macos', 'archives', 'other']) {
    fs.mkdirSync(path.join(DATA_ROOT, sub), { recursive: true });
  }
  fs.mkdirSync(path.dirname(CATALOG_FILE), { recursive: true });
}

function classifyPlatform(fileName) {
  const ext = path.extname(String(fileName || '')).toLowerCase();
  if (['.apk', '.aab', '.xapk'].includes(ext)) return 'android';
  if (['.ipa', '.plist'].includes(ext)) return 'ios';
  if (['.exe', '.msi', '.msix', '.appx'].includes(ext)) return 'windows';
  if (['.dmg', '.pkg'].includes(ext)) return 'macos';
  if (['.zip', '.rar', '.7z', '.tar', '.gz'].includes(ext)) return 'archives';
  return 'other';
}

function sanitizeName(name) {
  const base = path.basename(String(name || 'file.bin')).replace(/[^a-zA-Z0-9._-]/g, '_');
  return base || `file_${Date.now()}.bin`;
}

function isPublicStaticRoot() {
  const pubDownloads = path.resolve(process.cwd(), 'public', 'downloads');
  const resolvedRoot = path.resolve(DATA_ROOT);
  return resolvedRoot === pubDownloads || resolvedRoot.startsWith(pubDownloads + path.sep);
}

function getPublicUrlForRel(relPath) {
  const clean = relPath.replace(/^\/+/, '').split(path.sep).join('/');
  if (isPublicStaticRoot()) {
    return `${BASE_URL}/downloads/${clean}`;
  }
  return `${BASE_URL}/api/app-download/file/${encodeURIComponent(path.basename(clean))}`;
}

function readCatalog() {
  try {
    if (!fs.existsSync(CATALOG_FILE)) return [];
    const data = JSON.parse(fs.readFileSync(CATALOG_FILE, 'utf8'));
    return Array.isArray(data) ? data : [];
  } catch (_) {
    return [];
  }
}

function writeCatalog(items) {
  ensureDirs();
  fs.writeFileSync(CATALOG_FILE, JSON.stringify(items, null, 2), 'utf8');
}

function isAuthorizedUploader(userId) {
  if (ADMIN_IDS.size === 0) return true;
  return ADMIN_IDS.has(String(userId || ''));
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

async function downloadTelegramFile(fileId, destPath) {
  const info = await tgApi('getFile', { file_id: fileId });
  if (!info?.file_path) throw new Error('Telegram getFile returned no file_path');
  const url = `https://api.telegram.org/file/bot${TOKEN}/${info.file_path}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Download failed HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(destPath, buf);
  const sha256 = crypto.createHash('sha256').update(buf).digest('hex').slice(0, 16);
  return { size: buf.length, sha256 };
}

function syncDiskToCatalog() {
  ensureDirs();
  const catalog = readCatalog();
  const byRel = new Map(catalog.map((x) => [x.relPath, x]));
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name.startsWith('.')) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else {
        const relPath = path.relative(DATA_ROOT, full).split(path.sep).join('/');
        const existing = byRel.get(relPath);
        if (!existing) {
          const st = fs.statSync(full);
          const platform = classifyPlatform(entry.name);
          catalog.unshift({
            id: crypto.randomBytes(6).toString('hex'),
            name: entry.name,
            platform,
            relPath,
            url: getPublicUrlForRel(relPath),
            size: st.size,
            uploadedAt: st.mtime.toISOString(),
            source: 'disk-sync'
          });
        } else {
          existing.url = getPublicUrlForRel(relPath);
        }
      }
    }
  };
  walk(DATA_ROOT);
  writeCatalog(catalog);
  return catalog;
}

function buildPublicListText(platformFilter = '') {
  const items = syncDiskToCatalog().filter((it) => !platformFilter || it.platform === platformFilter);
  const lines = [
    'REDBROCKER-AI — Публични файлове за сваляне',
    `Web / PWA: ${BASE_URL}/`,
    'Канал: https://t.me/+PIbtSzbjBylkNjE0',
    'Чат: https://t.me/REDBROCKER',
    ''
  ];

  if (!items.length) {
    lines.push('Няма качени файлове още. Изпрати .apk, .ipa, .zip или друг файл (до 20 MB) като документ на бота.');
    return lines.join('\n');
  }

  for (const it of items.slice(0, 25)) {
    const kb = Math.max(1, Math.round((it.size || 0) / 1024));
    lines.push(`• [${it.platform.toUpperCase()}] ${it.name} (${kb} KB)`);
    lines.push(`  ${it.url}`);
  }
  return lines.join('\n');
}

async function handleDocumentUpload(msg) {
  const chatId = msg.chat.id;
  const userId = msg.from?.id;
  if (!isAuthorizedUploader(userId)) {
    await tgApi('sendMessage', { chat_id: chatId, text: 'Нямаш права за качване на файлове.' });
    return;
  }

  const doc = msg.document;
  if (!doc?.file_id) return;

  const originalName = sanitizeName(doc.file_name || `upload_${Date.now()}.bin`);
  const ext = path.extname(originalName).toLowerCase();
  if (ALLOWED_EXT.size && ext && !ALLOWED_EXT.has(ext)) {
    await tgApi('sendMessage', {
      chat_id: chatId,
      text: `Разширението ${ext} не е в разрешения списък.`
    });
    return;
  }

  if (Number(doc.file_size || 0) > MAX_BOT_DOWNLOAD_BYTES) {
    await tgApi('sendMessage', {
      chat_id: chatId,
      text: 'Файлът е над 20 MB — Telegram Bot API не позволява директно изтегляне на сървъра. Качи го в GitHub Releases / външен линк или архивирай по-малка част.'
    });
    return;
  }

  const platform = classifyPlatform(originalName);
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const storedName = `${stamp}_${originalName}`;
  const relPath = `${platform}/${storedName}`;
  const fullPath = path.join(DATA_ROOT, relPath);

  try {
    ensureDirs();
    const { size, sha256 } = await downloadTelegramFile(doc.file_id, fullPath);
    const url = getPublicUrlForRel(relPath);

    const catalog = readCatalog();
    catalog.unshift({
      id: crypto.randomBytes(6).toString('hex'),
      name: originalName,
      storedName,
      platform,
      relPath,
      url,
      size,
      sha256,
      fileId: doc.file_id,
      uploadedBy: userId || null,
      uploadedAt: new Date().toISOString()
    });
    writeCatalog(catalog);

    await tgApi('sendMessage', {
      chat_id: chatId,
      text: [
        'Запазено за публично сваляне!',
        `Файл: ${originalName}`,
        `Платформа: ${platform.toUpperCase()}`,
        `Размер: ${Math.max(1, Math.round(size / 1024))} KB`,
        `SHA256: ${sha256}`,
        `Линк: ${url}`
      ].join('\n'),
      reply_markup: {
        inline_keyboard: [
          [{ text: 'Свали файла', url }],
          [{ text: 'Всички файлове', callback_data: 'list_all' }]
        ]
      }
    });
  } catch (err) {
    console.error('[app-download-bot] upload error:', err.message);
    await tgApi('sendMessage', {
      chat_id: chatId,
      text: `Грешка при запазване на файла: ${err.message}`
    }).catch(() => {});
  }
}

async function handleUpdate(update) {
  const msg = update.message || update.callback_query?.message;
  const chatId = msg?.chat?.id;
  if (!chatId) return;

  if (update.callback_query) {
    await tgApi('answerCallbackQuery', { callback_query_id: update.callback_query.id }).catch(() => {});
  }

  if (update.message?.document) {
    await handleDocumentUpload(update.message);
    return;
  }

  const raw = String(update.message?.text || update.callback_query?.data || '').trim();
  const cmd = raw.toLowerCase();

  let filter = '';
  if (cmd === 'list_android' || cmd === '/android') filter = 'android';
  else if (cmd === 'list_ios' || cmd === '/ios') filter = 'ios';
  else if (cmd === 'list_windows' || cmd === '/windows') filter = 'windows';
  else if (cmd === 'list_archives' || cmd === '/zip') filter = 'archives';

  const items = syncDiskToCatalog().filter((it) => !filter || it.platform === filter);
  const buttons = items.slice(0, 8).map((it) => ([
    { text: `${it.platform.toUpperCase()}: ${it.name.slice(0, 32)}`, url: it.url }
  ]));
  buttons.push([
    { text: 'Android', callback_data: 'list_android' },
    { text: 'iOS', callback_data: 'list_ios' },
    { text: 'Windows', callback_data: 'list_windows' },
    { text: 'Всички', callback_data: 'list_all' }
  ]);

  await tgApi('sendMessage', {
    chat_id: chatId,
    text: buildPublicListText(filter),
    reply_markup: { inline_keyboard: buttons }
  });
}

async function startPolling() {
  ensureDirs();
  syncDiskToCatalog();
  if (!TOKEN) {
    console.log('[app-download-bot] APP_BOT_TOKEN not set; polling skipped.');
    return;
  }
  await tgApi('setMyCommands', {
    commands: [
      { command: 'start', description: 'Публични файлове за сваляне' },
      { command: 'files', description: 'Списък с всички файлове' },
      { command: 'android', description: 'APK / AAB файлове' },
      { command: 'ios', description: 'IPA / iOS файлове' },
      { command: 'windows', description: 'EXE / MSI файлове' }
    ]
  }).catch((e) => console.warn('[app-download-bot] setMyCommands:', e.message));

  let offset = 0;
  console.log('[app-download-bot] Polling started; saving uploads to', DATA_ROOT);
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

module.exports = { startPolling, syncDiskToCatalog, buildPublicListText, DATA_ROOT, CATALOG_FILE };
