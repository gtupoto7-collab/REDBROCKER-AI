const fs = require('fs');
const path = require('path');

const assetsDir = path.join('public', 'assets');
const candidates = ['oip3-lower.webp', 'oip3-lower.jpg', 'oip3-lower.jpeg', 'oip3-lower.png'];
const found = candidates.find((f) => fs.existsSync(path.join(assetsDir, f))) || 'oip3-lower.webp';
const bgUrl = `/assets/${found}?v=oip3lower`;

const htmlFiles = [
  'public/index.html',
  'public/index-pro.html',
  'public/obyavi.html'
];

const block = `
<style id="rb-oip3-lower-css">
  /* Gornata zona (1) ostava s OIP; ot FREE kachvaneto nadolu do dnoto vurvi OIP 3 */
  .rb-lower-site-bg {
    position: relative !important;
    background:
      linear-gradient(180deg, rgba(6, 8, 15, 0.80) 0%, rgba(7, 10, 19, 0.86) 38%, rgba(5, 7, 13, 0.92) 100%),
      url('${bgUrl}') center top / cover fixed no-repeat !important;
    border-radius: 24px;
    padding-bottom: 32px;
  }

  /* iOS/Android fallback, zashtoto background-attachment: fixed chesto chupi mobilniq scroll */
  @media (max-width: 1024px) {
    .rb-lower-site-bg {
      background-attachment: scroll !important;
      background-size: cover !important;
      background-position: center top !important;
    }
  }

  .rb-lower-site-bg > * {
    position: relative;
    z-index: 2;
  }

  /* Zapazvame kontrast-a na chat-a, 3-te karti, abonamentite i monitoringa */
  .rb-lower-site-bg .card,
  .rb-lower-site-bg .panel,
  .rb-lower-site-bg [class*="plan" i],
  .rb-lower-site-bg [class*="monitor" i],
  .rb-lower-site-bg [class*="chat" i] {
    background-color: rgba(8, 11, 20, 0.84) !important;
    backdrop-filter: blur(6px);
  }
</style>

<script id="rb-oip3-lower-js">
(function () {
  function applyOip3FromUploadDown() {
    const freeHost =
      document.querySelector('.rb-free-bg-host') ||
      document.getElementById('rbFreeUploadCard') ||
      Array.from(document.querySelectorAll('section, article, div')).find((el) =>
        /bezplatno kachvane na imot/i.test((el.textContent || '').slice(0, 260)) &&
        el.querySelector('form')
      );

    if (!freeHost || !freeHost.parentElement) return;

    const parent = freeHost.parentElement;
    const kids = Array.from(parent.children);
    const startIdx = kids.indexOf(freeHost);
    if (startIdx === -1) return;

    let wrap = document.getElementById('rbLowerSiteBgWrap');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'rbLowerSiteBgWrap';
      wrap.className = 'rb-lower-site-bg';
      parent.insertBefore(wrap, freeHost);
    }

    for (let i = startIdx; i < kids.length; i++) {
      const node = kids[i];
      if (node === wrap || node.tagName === 'SCRIPT' || node.tagName === 'STYLE') continue;
      wrap.appendChild(node);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyOip3FromUploadDown);
  } else {
    applyOip3FromUploadDown();
  }
})();
</script>
`;

for (const rel of htmlFiles) {
  if (!fs.existsSync(rel)) continue;
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(rel, path.join('backups', 'oip3-lower', `${path.basename(rel)}-${stamp}.html`));

  let html = fs.readFileSync(rel, 'utf8');
  html = html
    .replace(/<style id="rb-oip3-lower-css">[\s\S]*?<\/style>\s*/gi, '')
    .replace(/<script id="rb-oip3-lower-js">[\s\S]*?<\/script>\s*/gi, '');

  if (html.includes('</body>')) {
    html = html.replace('</body>', block + '\n</body>');
  } else {
    html += block;
  }
  fs.writeFileSync(rel, html, 'utf8');
  console.log('Applied OIP3 lower site background:', rel, '->', bgUrl);
}
