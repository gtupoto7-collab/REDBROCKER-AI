const fs = require('fs');
const path = require('path');

const indexPath = path.join('public', 'index.html');
if (!fs.existsSync(indexPath)) {
  console.error('Missing public/index.html');
  process.exit(1);
}

const stamp = new Date().toISOString().replace(/[:.]/g, '-');
fs.copyFileSync(indexPath, path.join('backups', 'pro-restore', `index-${stamp}.html`));

let html = fs.readFileSync(indexPath, 'utf8');

// 1. Почистване на конфликтните override блокове от последните корекции
const removeIds = [
  'rb-brutal-base',
  'rb-merge-3cards-css',
  'rb-merge-3cards-js',
  'rb-restore-lower-bg-css',
  'rb-restore-lower-bg-js',
  'rb-kill-3cards-css',
  'rb-kill-3cards-js',
  'rb-xmas-decor-css',
  'rb-xmas-decor-js'
];
for (const id of removeIds) {
  html = html.replace(new RegExp(`<style[^>]*id=["']${id}["'][^>]*>[\\s\\S]*?<\\/style>\\s*`, 'gi'), '');
  html = html.replace(new RegExp(`<script[^>]*id=["']${id}["'][^>]*>[\\s\\S]*?<\\/script>\\s*`, 'gi'), '');
}

// 2. Премахване на стария блок с 3-те карти при наличие
html = html.replace(/<(?:section|div)[^>]*>[\s\S]*?Luksozna vila s baseyn[\s\S]*?Sveta interiorna chast[\s\S]*?<\/(?:section|div)>\s*/gi, '');

// 3. Премахване на захабения админ-текст от публичния банер
html = html.replace(/Задай\s+ADMIERROR\s*\/\s*931223AASS/gi, 'Бърз админ вход');
html = html.replace(/931223AASS/g, '');

// 4. Подреден тъмен PRO слой + скриване на сняг/гирлянди + слети секции
const cleanProCss = `<style id="rb-pro-brutal-clean">
  *, *::before, *::after { box-sizing: border-box; }
  html, body {
    margin: 0;
    background: #06080f;
    color: #f8fafc;
    color-scheme: dark;
    overflow-x: hidden;
  }
  #rbSnowCanvas, #rbXmasGarland, .rb-santa-hat-svg,
  [id*="3cards"], [class*="3cards"], [id*="three-cards"], [class*="three-cards"] {
    display: none !important;
  }
  main.wrap, .wrap {
    gap: 0 !important;
  }
  .rb-topbar, header, nav, .card, .rb-card {
    max-width: 100%;
  }
  .rb-card-actions, .row {
    flex-wrap: wrap;
    gap: 8px;
  }
</style>`;

const cleanProJs = `<script id="rb-pro-brutal-guard">
(function () {
  function tidy() {
    document.querySelectorAll('#rbSnowCanvas, #rbXmasGarland, .rb-santa-hat-svg').forEach(function (el) {
      el.remove();
    });
    var needles = ['Luksozna vila s baseyn', 'Moderna biznes sgrada', 'Sveta interiorna chast'];
    document.querySelectorAll('section, div, article').forEach(function (el) {
      if (el.id === 'rb4Shell' || el.id === 'viewHome' || el.tagName === 'BODY' || el.tagName === 'MAIN') return;
      var txt = el.textContent || '';
      var hits = needles.filter(function (n) { return txt.indexOf(n) !== -1; }).length;
      if (hits >= 2 && txt.length < 900) el.remove();
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', tidy);
  } else {
    tidy();
  }
  setTimeout(tidy, 500);
})();
</script>`;

html = html.includes('</head>') ? html.replace('</head>', cleanProCss + '\n</head>') : cleanProCss + html;
html = html.includes('</body>') ? html.replace('</body>', cleanProJs + '\n</body>') : html + cleanProJs;

fs.writeFileSync(indexPath, html, 'utf8');
console.log('Restored clean PRO brutal layers in public/index.html');
