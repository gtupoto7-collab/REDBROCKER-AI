const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.json({ limit: '10mb' }));
app.use(express.static('public'));

const DATA_FILE = path.join(__dirname, 'data', 'listings.json');

function loadListings() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch {
    return [];
  }
}

function saveListings(items) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(items, null, 2), 'utf8');
}

function parseQuickQuery(q) {
  const raw = String(q || '').toLowerCase();
  const type = raw.includes('продаж') || raw.includes('купув')
    ? 'продажба'
    : raw.includes('наем')
      ? 'наем'
      : '';

  const sqmMatch = raw.match(/(\d+)\s*(кв|m2|м2)/i);
  const minSqm = sqmMatch ? Number(sqmMatch[1]) : 0;

  const nums = (raw.match(/\b\d{2,7}\b/g) || [])
    .map(Number)
    .filter((n) => n !== minSqm);
  const maxPrice = nums.length ? Math.max(...nums) : 999999;

  const city = raw.includes('софия') ? 'софия'
    : raw.includes('перник') ? 'перник'
    : raw.includes('варна') ? 'варна'
    : raw.includes('пловдив') ? 'пловдив'
    : '';

  return { city, type, maxPrice, minSqm };
}

app.get('/api/search', (req, res) => {
  const qParsed = req.query.q ? parseQuickQuery(req.query.q) : {};
  const city = String(req.query.city || qParsed.city || '').toLowerCase();
  const type = String(req.query.type || qParsed.type || '').toLowerCase();
  const maxPrice = Number(req.query.maxPrice || qParsed.maxPrice || 999999);
  const minSqm = Number(req.query.minSqm || qParsed.minSqm || 0);

  const all = loadListings();
  const internal = all
    .filter((x) =>
      (!city || String(x.city || '').toLowerCase().includes(city)) &&
      (!type || String(x.type || '').toLowerCase().includes(type)) &&
      Number(x.price || 0) <= maxPrice &&
      Number(x.sqm || 0) >= minSqm
    )
    .sort((a, b) => Number(Boolean(b.priority)) - Number(Boolean(a.priority)));

  res.json({
    internal,
    external: [],
    externalNote: internal.length
      ? 'Приоритетни обекти на екипа'
      : 'Няма вътрешни съвпадения — тук ще се върже външен фийд/агрегатор'
  });
});

app.post('/api/listings', (req, res) => {
  const { city, type, price, sqm, title, phone, mediaUrl, priority } = req.body || {};
  if (!title || !phone) {
    return res.status(400).json({ error: 'Липсват заглавие или телефон' });
  }

  const item = {
    id: Date.now(),
    source: 'internal',
    priority: priority !== false,
    city: city || 'София',
    type: type || 'наем',
    price: Number(price || 0),
    sqm: Number(sqm || 0),
    title: String(title).trim(),
    phone: String(phone).trim(),
    mediaUrl: String(mediaUrl || '').trim(),
    verifiedAt: new Date().toISOString().slice(0, 10)
  };

  const all = loadListings();
  all.unshift(item);
  saveListings(all);
  res.status(201).json(item);
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log('Listening on', port));
