const fs = require('fs');
const path = require('path');

const htmlFiles = [
  'public/index.html',
  'public/index-pro.html',
  'public/obyavi.html'
];

const block = `
<style id="rb-kill-3cards-css">
  .rb-dead-3cards {
    display: none !important;
    height: 0 !important;
    margin: 0 !important;
    padding: 0 !important;
    overflow: hidden !important;
  }

  #rbLowerSiteBgWrap,
  .rb-lower-site-bg {
    background:
      linear-gradient(180deg, rgba(6, 9, 18, 0.22) 0%, rgba(7, 11, 22, 0.34) 55%, rgba(5, 8, 16, 0.54) 100%),
      url('/assets/oip3-lower.webp?v=clean3') center top / cover fixed no-repeat !important;
  }

  @media (max-width: 1024px) {
    #rbLowerSiteBgWrap,
    .rb-lower-site-bg {
      background-attachment: scroll !important;
    }
  }
</style>

<script id="rb-kill-3cards-js">
(function () {
  function killThreeBoxes() {
    const needles = ['luksozna vila', 'moderna biznes', 'sveta interiorna'];
    document.querySelectorAll('section, div, article').forEach((el) => {
      if (el.id === 'rbLowerSiteBgWrap' || el.id === 'rbTrustFooter') return;
      if (el.querySelector('form') || /абонаменти за регистрирани брокери/i.test(el.textContent || '')) return;
      const txt = (el.textContent || '').toLowerCase();
      const matched = needles.filter((n) => txt.includes(n)).length;
      if (matched >= 2 && el.offsetHeight < 420) {
        el.classList.add('rb-dead-3cards');
        try { el.remove(); } catch (_) {}
      }
    });
  }

  killThreeBoxes();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', killThreeBoxes);
  }
  window.addEventListener('load', killThreeBoxes);
  setTimeout(killThreeBoxes, 400);
  setTimeout(killThreeBoxes, 1200);
})();
</script>
`;

for (const rel of htmlFiles) {
  if (!fs.existsSync(rel)) continue;
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(rel, path.join('backups', 'kill-3cards', `${path.basename(rel)}-${stamp}.html`));

  let html = fs.readFileSync(rel, 'utf8');
  html = html
    .replace(/<style id="rb-kill-3cards-css">[\s\S]*?<\/style>\s*/gi, '')
    .replace(/<script id="rb-kill-3cards-js">[\s\S]*?<\/script>\s*/gi, '');

  html = html.includes('</body>') ? html.replace('</body>', block + '\n</body>') : html + block;
  fs.writeFileSync(rel, html, 'utf8');
  console.log('Killed 3 demo cards in:', rel);
}
