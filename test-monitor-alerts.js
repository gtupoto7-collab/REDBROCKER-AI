const assert = require('assert');
const {
  listingMatchesMonitorFilters,
  buildMonitorRecipients
} = require('./monitor-alerts');

const now = new Date('2026-12-22T00:00:00.000Z');
const future = new Date('2027-06-22T00:00:00.000Z').toISOString();
const past = new Date('2026-01-01T00:00:00.000Z').toISOString();

// 1. Съвпадение по категория (или type) и град (case-insensitive / интервали)
assert.strictEqual(
  listingMatchesMonitorFilters(
    { type: 'Апартаменти', city: ' София ' },
    { categories: ['апартаменти'], cities: ['софия'] }
  ),
  true
);

assert.strictEqual(
  listingMatchesMonitorFilters(
    { category: 'къщи', city: 'Варна' },
    { categories: ['апартаменти'], cities: ['варна'] }
  ),
  false
);

// 2. Получатели за мониторинг: само активен monitor с валиден expires_at
const subscriptions = [
  {
    id: 1,
    userId: 101,
    agencyName: 'Агенция Варна',
    tier: 'monitor',
    status: 'active',
    expiresAt: future,
    categories: ['апартаменти'],
    cities: ['варна'],
    telegramChatId: 'tg_101'
  },
  {
    id: 2,
    userId: 102,
    agencyName: 'Изтекъл Мониторинг',
    tier: 'monitor',
    status: 'active',
    expiresAt: past,
    categories: ['апартаменти'],
    cities: ['варна'],
    telegramChatId: 'tg_102'
  },
  {
    id: 3,
    userId: 103,
    agencyName: 'VIP без мониторинг',
    tier: 'vip_top100',
    status: 'active',
    expiresAt: future,
    categories: ['апартаменти'],
    cities: ['варна'],
    telegramChatId: 'tg_103'
  },
  {
    id: 4,
    userId: 104,
    agencyName: 'Друг град',
    tier: 'monitor',
    status: 'active',
    expiresAt: future,
    categories: ['апартаменти'],
    cities: ['софия'],
    telegramChatId: null
  }
];

const listing = {
  id: 9001,
  title: 'Тристаен до Морската',
  category: 'Апартаменти',
  city: 'Варна'
};

const recipients = buildMonitorRecipients(subscriptions, listing, now);

assert.strictEqual(recipients.length, 1);
assert.strictEqual(recipients[0].subscriptionId, 1);
assert.strictEqual(recipients[0].telegramChatId, 'tg_101');
assert.deepStrictEqual(recipients[0].channels, { telegram: true, app: true });

console.log('OK: test-monitor-alerts.js passed');
