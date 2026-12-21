const PHONE_REGEX = /(?:\+359|0)\s*8[789]\d[\s-]?\d{3}[\s-]?\d{3}/;

function extractPhone(text = '') {
  const m = String(text).match(PHONE_REGEX);
  return m ? m[0].replace(/[\s-]/g, '') : '';
}

function parseRssItems(xmlText = '', agencyName = 'External Feed') {
  const items = [...xmlText.matchAll(/<item>([\s\S]*?)<\/item>/gi)];
  return items.map((match, idx) => {
    const block = match[1];
    const tag = (name) => {
      const m = block.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)<\\/${name}>`, 'i'));
      return m ? m[1].replace(/<!\[CDATA\[|\]\]>/g, '').trim() : '';
    };

    const title = tag('title');
    const description = tag('description').replace(/<[^>]+>/g, ' ');
    const link = tag('link');
    const phone = extractPhone(`${title} ${description}`);

    const priceMatch = `${title} ${description}`.match(/(\d{2,6})\s*(?:евро|eur|лв|bgn)/i);
    const sqmMatch = `${title} ${description}`.match(/(\d{2,4})\s*(?:кв\.?\s*м?|m2|м2)/i);

    return {
      id: Date.now() + idx,
      source: 'external',
      priority: false,
      verifiedBroker: false,
      brokerName: agencyName,
      agencyName,
      city: /софия|sofia/i.test(description) ? 'София' : 'България',
      type: /продаж|sale/i.test(title) ? 'продажба' : 'наем',
      price: priceMatch ? Number(priceMatch[1]) : 0,
      sqm: sqmMatch ? Number(sqmMatch[1]) : 0,
      title: title || 'Външна обява',
      phone,
      mediaUrl: link,
      verifiedAt: new Date().toISOString().slice(0, 10)
    };
  });
}

async function importFeedUrl(url, agencyName = 'External Feed') {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'REDBROCKER-AI-Importer/1.0' }
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const xml = await res.text();
  return parseRssItems(xml, agencyName);
}

module.exports = { parseRssItems, importFeedUrl };
