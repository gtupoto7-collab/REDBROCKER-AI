const fs = require('fs');
const path = require('path');

const BASE_URL = 'https://redbrocker-ai.onrender.com';

const LOCALES = {
  bg: {
    url: `${BASE_URL}/`,
    lang: 'bg',
    name: 'Български',
    title: 'REDBROCKER-AI | Имоти, Квартири, Продажби и Наеми в България',
    desc: 'REDBROCKER-AI събира обяви за недвижими имоти, квартири, апартаменти, къщи и парцели в България. Търсете наеми, продажби и имоти без брокер.',
    h1: 'Имоти, квартири и наеми в България — REDBROCKER-AI',
    sub: 'Търсете апартаменти, стаи, къщи и парцели в София, Пловдив, Варна, Бургас и цялата страна — директно от собственик без брокер или чрез агенция.',
    ctaAll: 'Всички обяви',
    ctaReg: 'Регистрация / Брокери'
  },
  en: {
    url: `${BASE_URL}/en/`,
    lang: 'en',
    name: 'English',
    title: 'REDBROCKER-AI | Apartments for Rent & Property in Bulgaria (No Commission)',
    desc: 'Find apartments for rent, flats, rooms, houses and land in Bulgaria (Sofia, Plovdiv, Varna, Burgas). Direct from owners without broker or verified agencies.',
    h1: 'Apartments for Rent & Real Estate in Bulgaria',
    sub: 'Search flats, studios, houses and commercial properties across Sofia, Plovdiv, Varna, Burgas and Bansko — direct from owners or trusted brokers.',
    ctaAll: 'Browse Listings',
    ctaReg: 'Brokers & Agencies'
  },
  de: {
    url: `${BASE_URL}/de/`,
    lang: 'de',
    name: 'Deutsch',
    title: 'REDBROCKER-AI | Wohnung mieten & Immobilien in Bulgarien (Provisionsfrei)',
    desc: 'Mieten oder kaufen Sie Wohnungen, Häuser und Grundstücke in Bulgarien (Sofia, Plowdiw, Warna, Burgas). Direkt vom Eigentümer ohne Makler oder über Agenturen.',
    h1: 'Immobilien & Wohnungen mieten in Bulgarien',
    sub: 'Entdecken Sie Apartments, Studios, Häuser und Baugrundstücke in ganz Bulgarien — provisionsfrei vom Eigentümer oder mit geprüften Maklern.',
    ctaAll: 'Alle Angebote',
    ctaReg: 'Makler & Agenturen'
  },
  fr: {
    url: `${BASE_URL}/fr/`,
    lang: 'fr',
    name: 'Français',
    title: 'REDBROCKER-AI | Location appartement & Immobilier en Bulgarie (Sans commission)',
    desc: 'Trouvez un appartement à louer, une maison ou un terrain en Bulgarie (Sofia, Plovdiv, Varna, Bourgas). Directement du propriétaire sans agence ou via courtier.',
    h1: 'Immobilier et location d’appartements en Bulgarie',
    sub: 'Parcourez les annonces de studios, appartements, villas et terrains partout en Bulgarie — direct propriétaire ou agences vérifiées.',
    ctaAll: 'Voir les annonces',
    ctaReg: 'Courtiers & Agences'
  },
  zh: {
    url: `${BASE_URL}/zh/`,
    lang: 'zh',
    name: '中文',
    title: 'REDBROCKER-AI | 保加利亚租房与房产投资平台 (无中介直租)',
    desc: '在保加利亚（索非亚、普罗夫迪夫、瓦尔纳、布尔加斯）寻找公寓出租、别墅、土地和商业地产。支持房东直租免佣金及认证中介房源。',
    h1: '保加利亚房产与公寓租赁平台',
    sub: '覆盖索非亚、瓦尔纳、布尔加斯和普罗夫迪夫的公寓、别墅与投资地产，支持房东直租与专业经纪人服务。',
    ctaAll: '浏览房源',
    ctaReg: '经纪人注册'
  },
  el: {
    url: `${BASE_URL}/el/`,
    lang: 'el',
    name: 'Ελληνικά',
    title: 'REDBROCKER-AI | Ενοικιάσεις διαμερισμάτων & Ακίνητα στη Βουλγαρία',
    desc: 'Βρείτε διαμερίσματα προς ενοικίαση, σπίτια και οικόπεδα στη Βουλγαρία (Σόφια, Φιλιππούπολη, Βάρνα, Μπουργκάς). Χωρίς μεσίτη από ιδιοκτήτη ή μέσω γραφείων.',
    h1: 'Ακίνητα και ενοικιάσεις διαμερισμάτων στη Βουλγαρία',
    sub: 'Αναζητήστε γκαρσονιέρες, διαμερίσματα, σπίτια και επενδυτικά ακίνητα σε όλη τη Βουλγαρία — απευθείας από ιδιοκτήτη ή μεσίτη.',
    ctaAll: 'Όλες οι αγγελίες',
    ctaReg: 'Μεσίτες & Γραφεία'
  },
  ru: {
    url: `${BASE_URL}/ru/`,
    lang: 'ru',
    name: 'Русский',
    title: 'REDBROCKER-AI | Аренда квартир и недвижимость в Болгарии (Без комиссии)',
    desc: 'Найдите квартиру в аренду, дом, студию или участок в Болгарии (София, Пловдив, Варна, Бургас). Напрямую от собственника без посредников или через агентства.',
    h1: 'Недвижимость и аренда квартир в Болгарии',
    sub: 'Поиск жилья, апартаментов, домов и коммерческой недвижимости по всей Болгарии — от владельцев без комиссии и проверенных брокеров.',
    ctaAll: 'Все объявления',
    ctaReg: 'Брокерам и агентствам'
  }
};

const hreflangLinks = Object.entries(LOCALES)
  .map(([code, data]) => `  <link rel="alternate" hreflang="${code}" href="${data.url}" />`)
  .concat([`  <link rel="alternate" hreflang="x-default" href="${BASE_URL}/" />`])
  .join('\n');

const langSwitcherHtml = Object.entries(LOCALES)
  .map(([code, data]) => `<a class="rb-lang-pill" href="${code === 'bg' ? '/' : `/${code}/`}" hreflang="${code}">${data.name}</a>`)
  .join('');

// 1. Инжектираме hreflang в главната public/index.html
const indexPath = path.join('public', 'index.html');
if (fs.existsSync(indexPath)) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(indexPath, path.join('backups', 'multilang-seo', `index-${stamp}.html`));
  let idxHtml = fs.readFileSync(indexPath, 'utf8');
  idxHtml = idxHtml.replace(/<!-- rb-hreflang-start -->[\s\S]*?<!-- rb-hreflang-end -->\s*/gi, '');
  const headInsert = `<!-- rb-hreflang-start -->\n  <link rel="canonical" href="${BASE_URL}/" />\n${hreflangLinks}\n<!-- rb-hreflang-end -->\n`;
  if (idxHtml.includes('</head>')) {
    idxHtml = idxHtml.replace('</head>', `${headInsert}</head>`);
  }
  fs.writeFileSync(indexPath, idxHtml, 'utf8');
  console.log('Updated hreflang in public/index.html');
}

// 2. Генерираме статични индексируеми страници за всеки език (osven bg)
for (const [code, data] of Object.entries(LOCALES)) {
  if (code === 'bg') continue;
  const dir = path.join('public', code);
  fs.mkdirSync(dir, { recursive: true });

  const schemaJson = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: data.title,
    description: data.desc,
    url: data.url,
    inLanguage: data.lang,
    isPartOf: {
      '@type': 'WebSite',
      name: 'REDBROCKER-AI',
      url: BASE_URL
    }
  });

  const pageHtml = `<!doctype html>
<html lang="${data.lang}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${data.title}</title>
  <meta name="description" content="${data.desc}" />
  <link rel="canonical" href="${data.url}" />
${hreflangLinks}
  <meta property="og:title" content="${data.title}" />
  <meta property="og:description" content="${data.desc}" />
  <meta property="og:url" content="${data.url}" />
  <meta property="og:type" content="website" />
  <script type="application/ld+json">${schemaJson}</script>
  <style>
    body {
      margin: 0;
      min-height: 100vh;
      font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
      color: #f4f7fc;
      background:
        linear-gradient(180deg, rgba(6, 9, 18, 0.72) 0%, rgba(7, 11, 22, 0.84) 60%, rgba(5, 8, 16, 0.94) 100%),
        url('/assets/oip3-lower.webp') center top / cover fixed no-repeat;
    }
    .wrap { max-width: 1100px; margin: 0 auto; padding: 28px 18px 48px; }
    .langs { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 24px; }
    .rb-lang-pill {
      padding: 6px 12px; border-radius: 999px; font-size: 13px; font-weight: 700;
      color: #e9eef8; text-decoration: none; border: 1px solid rgba(255,255,255,0.22);
      background: rgba(10, 15, 28, 0.78);
    }
    .hero {
      padding: 28px; border-radius: 20px; border: 1px solid rgba(255, 23, 56, 0.45);
      background: rgba(8, 12, 24, 0.74); backdrop-filter: blur(6px);
    }
    h1 { margin: 0 0 12px; font-size: clamp(24px, 3vw, 38px); line-height: 1.2; }
    p { margin: 0 0 18px; font-size: 16px; color: #d5deed; line-height: 1.55; }
    .ctas { display: flex; flex-wrap: wrap; gap: 12px; }
    .btn {
      padding: 12px 20px; border-radius: 12px; font-weight: 800; text-decoration: none;
      display: inline-flex; align-items: center;
    }
    .btn-red { background: #e11d48; color: #fff; }
    .btn-gold { background: rgba(255, 211, 107, 0.14); color: #ffd36b; border: 1px solid rgba(255, 211, 107, 0.5); }
  </style>
</head>
<body>
  <div class="wrap">
    <nav class="langs" aria-label="Language switcher">${langSwitcherHtml}</nav>
    <main class="hero">
      <h1>${data.h1}</h1>
      <p>${data.sub}</p>
      <div class="ctas">
        <a class="btn btn-red" href="/obyavi">${data.ctaAll}</a>
        <a class="btn btn-gold" href="/registraciya">${data.ctaReg}</a>
      </div>
    </main>
  </div>
</body>
</html>`;

  fs.writeFileSync(path.join(dir, 'index.html'), pageHtml, 'utf8');
  console.log('Generated multilingual SEO page:', `public/${code}/index.html`);
}

// 3. Обновяваме public/sitemap.xml с всички езикови версии
const urls = [
  ...Object.values(LOCALES).map((l) => l.url),
  `${BASE_URL}/obyavi`,
  `${BASE_URL}/registraciya`
];
const today = new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url>\n    <loc>${u}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>${u === `${BASE_URL}/` ? '1.0' : '0.8'}</priority>\n  </url>`).join('\n')}
</urlset>
`;
fs.writeFileSync(path.join('public', 'sitemap.xml'), sitemap, 'utf8');
console.log('Updated public/sitemap.xml with', urls.length, 'URLs');
