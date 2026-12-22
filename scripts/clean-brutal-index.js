const fs = require('fs');
const path = require('path');

const file = path.join('public', 'index.html');
if (!fs.existsSync(file)) {
  console.error('Missing public/index.html');
  process.exit(1);
}

const stamp = new Date().toISOString().replace(/[:.]/g, '-');
fs.copyFileSync(file, path.join('backups', 'brutal-clean', `index-${stamp}.html`));

let html = fs.readFileSync(file, 'utf8');

// 1. Фикс на box-sizing правилото
html = html.replace(/^\-\s*\{\s*box-sizing:\s*border-box;\s*\}/m, '*, *::before, *::after { box-sizing: border-box; }');

// 2. Премахване на дублирания първи canonical преди rb-hreflang-start
html = html.replace(
  /<link\s+rel=["']canonical["'][^>]*>\s*(?=<!-- rb-hreflang-start -->)/i,
  ''
);

// 3. Премахване на тежките наслагващи стилове, оставяйки SEO/JSON-LD/verification непокътнати
const stripStyleIds = [
  'redbrocker-unified-style',
  'rb-single-topbar-only',
  'rb-index-dark-override',
  'rb-4png-layout-css',
  'rb-free-priority-css',
  'rb-regular-media-css',
  'rb-free-side-thumb-css',
  'rb-oip-top1-css'
];
for (const id of stripStyleIds) {
  html = html.replace(new RegExp(`<style[^>]*id=["']${id}["'][^>]*>[\\s\\S]*?<\\/style>\\s*`, 'gi'), '');
}

// 4. Уеднаквяване на официалния телефон от SEO/JSON-LD (+35987910752)
html = html.replace(/tel:\+359879101752/g, 'tel:+35987910752');
html = html.replace(/\+359\s*879813928/g, '+359 879 107 52');
html = html.replace(/%2B359879813928/g, '%2B35987910752');

// 5. Единен брутален тъмен слой (без градиентни/коледни/овърлейни капани)
const brutalCss = `<style id="rb-brutal-base">
  html, body { background: #06070b !important; color: #f3f4f6 !important; color-scheme: dark !important; }
  .card, .rb-card, .listing, .rb-free-item-card, .rb-media-card { background: #0c0f16 !important; border-color: #262c3a !important; color: #f3f4f6 !important; }
  input, select, textarea { background: #090b10 !important; color: #f3f4f6 !important; border-color: #333b4d !important; }
  #rbXmasGarland, #rbSnowCanvas, .rb-santa-hat-svg { display: none !important; }
</style>`;

html = html.includes('</head>') ? html.replace('</head>', `${brutalCss}\n</head>`) : brutalCss + html;

fs.writeFileSync(file, html, 'utf8');
console.log('Cleaned overlapping UI layers and unified contact phone in public/index.html');
