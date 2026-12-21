const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const tmpDedupFile = path.join(
  os.tmpdir(),
  `redbrocker-dedup-${Date.now()}-${Math.random().toString(16).slice(2)}.json`
);

process.env.ALERT_DEDUP_FILE = tmpDedupFile;
process.env.TELEGRAM_BOT_TOKEN = 'test-token-local';
delete process.env.TELEGRAM_DEFAULT_CHAT_ID;

const originalFetch = globalThis.fetch;
let fetchCalls = 0;

globalThis.fetch = async (url, init) => {
  fetchCalls += 1;
  const body = JSON.parse(init?.body || '{}');
  return {
    ok: true,
    json: async () => ({ ok: true, result: { chat_id: body.chat_id } })
  };
};

(async () => {
  try {
    const { dispatchListingAlerts } = require('./telegram-alerts');

    const listing = {
      id: 9001,
      city: 'София',
      type: 'наем',
      price: 650,
      sqm: 62,
      title: 'Двустаен до метро',
      phone: '+359888000111',
      lang: 'bg',
      location: 'Младост 1'
    };

    const alerts = [
      { id: 1, chatId: '123456789', city: 'София', type: 'наем', lang: 'bg', active: true }
    ];

    const first = await dispatchListingAlerts({ listing, pool: null, alerts });
    assert.equal(first.sent, 1, 'Първият вызов трябва да прати 1 съобщение');
    assert.equal(first.deduplicated, 0, 'Първият вызов не трябва да има дубликати');
    assert.equal(fetchCalls, 1, 'Telegram API трябва да е извикан веднъж');

    const second = await dispatchListingAlerts({ listing, pool: null, alerts });
    assert.equal(second.sent, 0, 'Вторият вызов не трябва да праща повторно');
    assert.equal(second.deduplicated, 1, 'Вторият вызов трябва да отчете 1 дубликат');
    assert.equal(fetchCalls, 1, 'Telegram API не трябва да се вика втори път');

    console.log('OK: Deduplication passed', { first, second, fetchCalls });
  } finally {
    globalThis.fetch = originalFetch;
    try { fs.unlinkSync(tmpDedupFile); } catch (_) {}
  }
})();
