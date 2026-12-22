const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const SITE_URL = 'https://redbrocker-ai.onrender.com';

// 1. IndexNow ключ (за мигновена индексация в Bing / Edge / Yandex / Seznam)
const keyFile = path.join('public', 'indexnow-key.txt');
let indexNowKey = '';
if (fs.existsSync(keyFile)) {
  indexNowKey = fs.readFileSync(keyFile, 'utf8').trim();
} else {
  indexNowKey = crypto.randomBytes(16).toString('hex');
  fs.writeFileSync(keyFile, indexNowKey, 'utf8');
}
fs.writeFileSync(path.join('public', `${indexNowKey}.txt`), indexNowKey, 'utf8');

// 2. Скрипт за пускане на IndexNow пинг след нов деплой / обява
const pingScript = `#!/usr/bin/env node
const SITE = '${SITE_URL}';
const KEY = '${indexNowKey}';
const urls = [
  SITE + '/',
  SITE + '/obyavi',
  SITE + '/registraciya',
  SITE + '/en/',
  SITE + '/de/',
  SITE + '/fr/',
  SITE + '/zh/',
  SITE + '/el/',
  SITE + '/ru/'
];

(async () => {
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      host: new URL(SITE).host,
      key: KEY,
      keyLocation: SITE + '/' + KEY + '.txt',
      urlList: urls
    })
  });
  console.log('IndexNow status:', res.status, await res.text());
})();
`;
fs.writeFileSync(path.join('scripts', 'ping-indexnow.js'), pingScript, 'utf8');

// 3. OpenSearch XML (позволява Chrome/Firefox/Edge/Opera да добавят REDBROCKER-AI като търсачка)
const openSearch = `<?xml version="1.0" encoding="UTF-8"?>
<OpenSearchDescription xmlns="http://a9.com/-/spec/opensearch/1.1/">
  <ShortName>REDBROCKER-AI</ShortName>
  <Description>Търсене на имоти, квартири, продажби и наеми в България</Description>
  <InputEncoding>UTF-8</InputEncoding>
  <Url type="text/html" template="${SITE_URL}/obyavi?q={searchTerms}"/>
</OpenSearchDescription>
`;
fs.writeFileSync(path.join('public', 'opensearch.xml'), openSearch, 'utf8');

// 4. Web App Manifest (за Opera, Chrome, Edge, Safari PWA/икони)
const manifest = {
  name: 'REDBROCKER-AI — Имоти в България',
  short_name: 'REDBROCKER-AI',
  start_url: '/',
  display: 'standalone',
  background_color: '#070a14',
  theme_color: '#e11d48',
  icons: [
    { src: '/assets/oip-top1.png', sizes: '512x512', type: 'image/png' }
  ]
};
fs.writeFileSync(path.join('public', 'site.webmanifest'), JSON.stringify(manifest, null, 2), 'utf8');

// 5. Мета тагове за всички браузъри в public/index.html
const indexPath = path.join('public', 'index.html');
if (fs.existsSync(indexPath)) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(indexPath, path.join('backups', 'browser-seo', `index-${stamp}.html`));

  let html = fs.readFileSync(indexPath, 'utf8');
  html = html.replace(/<!-- rb-browser-seo-start -->[\s\S]*?<!-- rb-browser-seo-end -->\s*/gi, '');

  const tags = `<!-- rb-browser-seo-start -->
  <meta name="theme-color" content="#e11d48" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-title" content="REDBROCKER-AI" />
  <link rel="manifest" href="/site.webmanifest" />
  <link rel="apple-touch-icon" href="/assets/oip-top1.png" />
  <link rel="search" type="application/opensearchdescription+xml" title="REDBROCKER-AI" href="/opensearch.xml" />
<!-- rb-browser-seo-end -->
`;
  html = html.includes('</head>') ? html.replace('</head>', `${tags}</head>`) : tags + html;
  fs.writeFileSync(indexPath, html, 'utf8');
}

console.log('Done! IndexNow key:', indexNowKey);
