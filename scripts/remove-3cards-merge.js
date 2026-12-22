const fs = require('fs');
const path = require('path');

const targets = [
  'public/index.html',
  'public/index-pro.html',
  'public/obyavi.html',
  'public/registraciya.html'
];

for (const rel of targets) {
  if (!fs.existsSync(rel)) continue;
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(rel, path.join('backups', 'remove-3cards', `${path.basename(rel)}-${stamp}.html`));

  let html = fs.readFileSync(rel, 'utf8');

  // 1. Maha stari kill-3cards / xmas blokove ako gi ima
  html = html.replace(/<style[^>]*id=["']rb-kill-3cards-css["'][^>]*>[\s\S]*?<\/style>\s*/gi, '');
  html = html.replace(/<script[^>]*id=["']rb-kill-3cards-js["'][^>]*>[\s\S]*?<\/script>\s*/gi, '');
  html = html.replace(/<style[^>]*id=["']rb-xmas-decor-css["'][^>]*>[\s\S]*?<\/style>\s*/gi, '');
  html = html.replace(/<script[^>]*id=["']rb-xmas-decor-js["'][^>]*>[\s\S]*?<\/script>\s*/gi, '');

  // 2. Maha blokove s 3-te prozorecheta po sudurjanie ili id/class
  html = html.replace(/<[^>]*(?:id|class)=["'][^"']*(?:3cards|three-cards|showcase-3|rb-3-cards|rb-cards-3)[^"']*["'][^>]*>[\s\S]*?<\/(?:section|div)>\s*/gi, '');
  html = html.replace(/<(?:section|div)[^>]*>[\s\S]*?Luksozna vila s baseyn[\s\S]*?Sveta interiorna chast[\s\S]*?<\/(?:section|div)>\s*/gi, '');

  // 3. Maha predishni merge override ako sushtestvuva
  html = html.replace(/<style[^>]*id=["']rb-merge-3cards-css["'][^>]*>[\s\S]*?<\/style>\s*/gi, '');
  html = html.replace(/<script[^>]*id=["']rb-merge-3cards-js["'][^>]*>[\s\S]*?<\/script>\s*/gi, '');

  // 4. CSS: skriti 3-te prozorecheta i slei gornata i dolnata sekciya
  const mergeCss = `<style id="rb-merge-3cards-css">
  [id*="3cards"], [class*="3cards"],
  [id*="three-cards"], [class*="three-cards"],
  [id*="rb-showcase"], [class*="rb-showcase"],
  .rb-3-grid, .rb-triple-cards,
  #rbXmasGarland, #rbSnowCanvas, .rb-santa-hat-svg {
    display: none !important;
    height: 0 !important;
    margin: 0 !important;
    padding: 0 !important;
    border: 0 !important;
    overflow: hidden !important;
  }
  .wrap, main.wrap {
    gap: 0 !important;
  }
  #viewHome .card + .card,
  #rbSubscriptionsSection,
  [id*="subscription"],
  [class*="subscription-band"] {
    margin-top: 0 !important;
  }
</style>`;

  // 5. JS runtime predpazitel za dinamichno injektirani 3 karti pri zarevjdane
  const mergeJs = `<script id="rb-merge-3cards-js">
(function () {
  function cleanThreeCards() {
    const needles = ['Luksozna vila s baseyn', 'Moderna biznes sgrada', 'Sveta interiorna chast'];
    document.querySelectorAll('section, div, article').forEach((el) => {
      if (el.id === 'rb4Shell' || el.id === 'viewHome' || el.tagName === 'BODY') return;
      const txt = (el.textContent || '');
      const hits = needles.filter((n) => txt.includes(n)).length;
      if (hits >= 2 && txt.length < 900) {
        el.remove();
      }
    });
    document.querySelectorAll('#rbXmasGarland, #rbSnowCanvas').forEach((n) => n.remove());
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', cleanThreeCards);
  } else {
    cleanThreeCards();
  }
  setTimeout(cleanThreeCards, 400);
  setTimeout(cleanThreeCards, 1500);
})();
</script>`;

  html = html.includes('</head>') ? html.replace('</head>', `${mergeCss}\n</head>`) : `${mergeCss}\n${html}`;
  html = html.includes('</body>') ? html.replace('</body>', `${mergeJs}\n</body>`) : `${html}\n${mergeJs}`;

  fs.writeFileSync(rel, html, 'utf8');
  console.log('Removed 3-card block and merged sections in:', rel);
}
