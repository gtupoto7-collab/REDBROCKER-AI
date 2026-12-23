const fs = require('fs');
const path = require('path');

const SITE = 'https://redbrocker-ai.onrender.com';
const API = process.env.LISTINGS_API_URL ||
  `${SITE}/api/listings`;

const OUT = path.join(__dirname, '../public');
const LIMIT = 10000;
const MAX_BYTES = 45 * 1024 * 1024;

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function publicListing(item) {
  if (!item || typeof item !== 'object') return false;

  const status = String(item.status || '').toLowerCase();

  if (item.isPublic === false ||
      item.published === false ||
      item.isDeleted === true ||
      item.deleted === true ||
      item.isDraft === true ||
      item.noindex === true) return false;

  if (['draft', 'pending', 'private', 'deleted',
       'archived', 'rejected', 'inactive',
       'sold', 'rented'].includes(status)) return false;

  return true;
}

function listingUrl(item) {
  const candidate =
    item.canonicalUrl ||
    item.publicUrl ||
    item.url ||
    (item.slug ? `/imot/${encodeURIComponent(item.slug)}` : null) ||
    (item.id != null ? `/imot/${encodeURIComponent(item.id)}` : null);

  if (!candidate) return null;

  try {
    const url = new URL(candidate, SITE);

    if (url.origin !== SITE) return null;
    if (!['http:', 'https:'].includes(url.protocol)) return null;

    url.hash = '';
    url.search = '';

    if (/^\/(admin|api|login|register|dashboard|account)(\/|$)/i
      .test(url.pathname)) return null;

    if (url.href.length > 2048) return null;

    return url.href;
  } catch {
    return null;
  }
}

function modifiedDate(item) {
  const value = item.updatedAt ||
    item.updated_at ||
    item.modifiedAt ||
    item.modified_at ||
    item.publishedAt;

  if (!value) return '';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';

  return `<lastmod>${date.toISOString().slice(0, 10)}</lastmod>`;
}

function xmlDocument(entries) {
  return '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    entries.join('\n') +
    '\n</urlset>';
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });

  const response = await fetch(API, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(30000)
  });

  if (!response.ok) {
    throw new Error(`Listings API returned HTTP ${response.status}`);
  }

  const payload = await response.json();

  const listings = Array.isArray(payload)
    ? payload
    : payload.listings || payload.items || payload.data;

  if (!Array.isArray(listings)) {
    throw new Error('API did not return a listings array');
  }

  if (payload.hasMore === true ||
      payload.nextPage ||
      payload.nextCursor ||
      (Number.isFinite(Number(payload.total)) &&
       Number(payload.total) > listings.length)) {
    throw new Error(
      'API is paginated. Full pagination must be implemented before generating sitemap.'
    );
  }

  const urls = new Map();
  urls.set(`${SITE}/`, '');

  for (const item of listings) {
    if (!publicListing(item)) continue;

    const url = listingUrl(item);
    if (!url) continue;

    urls.set(url, modifiedDate(item));
  }

  const entries = [...urls.entries()].map(([url, lastmod]) =>
    `<url><loc>${escapeXml(url)}</loc>${lastmod}</url>`
  );

  const chunks = [];
  let current = [];

  for (const entry of entries) {
    const candidate = [...current, entry];

    if (current.length &&
        (candidate.length > LIMIT ||
         Buffer.byteLength(xmlDocument(candidate)) > MAX_BYTES)) {
      chunks.push(current);
      current = [];
    }

    current.push(entry);
  }

  if (current.length) chunks.push(current);

  const generated = [];

  if (chunks.length === 1) {
    fs.writeFileSync(
      path.join(OUT, 'sitemap.xml'),
      xmlDocument(chunks[0])
    );
    generated.push('sitemap.xml');
  } else {
    const index = [];

    chunks.forEach((chunk, i) => {
      const name = `sitemap-${i + 1}.xml`;

      fs.writeFileSync(
        path.join(OUT, name),
        xmlDocument(chunk)
      );

      generated.push(name);

      index.push(
        `<sitemap><loc>${SITE}/${name}</loc></sitemap>`
      );
    });

    fs.writeFileSync(
      path.join(OUT, 'sitemap.xml'),
      '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      index.join('\n') +
      '\n</sitemapindex>'
    );

    generated.push('sitemap.xml');
  }

  for (const file of fs.readdirSync(OUT)) {
    if (/^sitemap-\d+\.xml$/.test(file) &&
        !generated.includes(file)) {
      fs.unlinkSync(path.join(OUT, file));
    }
  }

  console.log(`SUCCESS: ${urls.size} URLs`);
  console.log(`Generated ${chunks.length} sitemap file(s)`);
}

main().catch(error => {
  console.error('SITEMAP ERROR:', error.message);
  process.exitCode = 1;
});
