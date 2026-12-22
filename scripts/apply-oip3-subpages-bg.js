const fs = require('fs');
const path = require('path');

const assetsDir = path.join('public', 'assets');
const candidates = ['oip3-lower.webp', 'oip3-lower.jpg', 'oip3-lower.jpeg', 'oip3-lower.png'];
const found = candidates.find((f) => fs.existsSync(path.join(assetsDir, f))) || 'oip3-lower.webp';
const bgUrl = `/assets/${found}?v=oip3sub`;

// Vsichki stranici/funkcii bez public/index.html (nachalnata ostava po narudenata shema)
const subpageTargets = [
  'public/index-pro.html',
  'public/obyavi.html',
  'public/obyavi/index.html',
  'public/registraciya.html',
  'public/admin.html'
];

const block = `
<style id="rb-oip3-subpages-css">
  html,
  body,
  main,
  .rb-page,
  .rb-container,
  .rb-section,
  .rb-card,
  .rb-panel,
  .rb-modal,
  .rb-drawer {
    background-color: transparent !important;
  }

  body {
    min-height: 100vh;
    background:
      linear-gradient(180deg, rgba(6, 8, 15, 0.80) 0%, rgba(7, 10, 19, 0.87) 55%, rgba(5, 7, 13, 0.93) 100%),
      url('${bgUrl}') center top / cover fixed no-repeat !important;
    color: #f8f9fc;
  }

  /* Prazni / funkcionalni buton-i i tab-karti s lek kiber-fon, bez da ubivat teksta */
  .rb-fn-card,
  .rb-action-tile,
  .rb-subpage-btn-bg {
    position: relative;
    overflow: hidden;
    background:
      linear-gradient(180deg, rgba(8, 11, 20, 0.78) 0%, rgba(14, 10, 22, 0.90) 100%),
      url('${bgUrl}') center center / cover no-repeat !important;
    border: 1px solid rgba(255, 23, 56, 0.45);
  }

  @media (max-width: 1024px) {
    body {
      background-attachment: scroll !important;
      background-size: cover !important;
      background-position: center top !important;
    }
  }
</style>

<script id="rb-oip3-subpages-js">
(function () {
  function markActionButtons() {
    const candidates = document.querySelectorAll(
      '.rb-fn-card, .rb-action-tile, [data-rb-fn-btn], .rb-nav-card'
    );
    candidates.forEach((el) => el.classList.add('rb-subpage-btn-bg'));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', markActionButtons);
  } else {
    markActionButtons();
  }
})();
</script>
`;

for (const rel of subpageTargets) {
  if (!fs.existsSync(rel)) continue;
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(rel, path.join('backups', 'oip3-subpages', `${path.basename(rel)}-${stamp}.html`));

  let html = fs.readFileSync(rel, 'utf8');
  html = html
    .replace(/<style id="rb-oip3-subpages-css">[\s\S]*?<\/style>\s*/gi, '')
    .replace(/<script id="rb-oip3-subpages-js">[\s\S]*?<\/script>\s*/gi, '');

  if (html.includes('</body>')) {
    html = html.replace('</body>', block + '\n</body>');
  } else {
    html += block;
  }
  fs.writeFileSync(rel, html, 'utf8');
  console.log('Applied OIP3 subpage background:', rel, '->', bgUrl);
}
