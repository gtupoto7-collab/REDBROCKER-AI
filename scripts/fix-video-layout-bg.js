const fs = require('fs');
const path = require('path');

const htmlFiles = [
  'public/index.html',
  'public/index-pro.html',
  'public/obyavi.html'
];

const block = `
<style id="rb-video-fix-css">
  /* 1. Mahame dubliraniq goren/sreden hero baner, ako se povtarq */
  .rb-duplicate-hero,
  section.hero-banner:not(#rbUnifiedTopBar),
  .rb-mid-promo-banner {
    display: none !important;
  }

  /* 2. Pravim OIP 3 realno vidim ot FREE kachvaneto nadolu (bez da ubiva teksta) */
  .rb-lower-site-bg {
    background:
      linear-gradient(180deg, rgba(6, 9, 18, 0.56) 0%, rgba(7, 11, 22, 0.68) 45%, rgba(5, 8, 16, 0.82) 100%),
      url('/assets/oip3-lower.webp?v=vidfix') center top / cover fixed no-repeat !important;
  }

  @media (max-width: 1024px) {
    .rb-lower-site-bg {
      background-attachment: scroll !important;
    }
  }

  /* 3. Poluprozrachen kontrast samo zad kartite i formite, ne pulno cherno */
  .rb-lower-site-bg .card,
  .rb-lower-site-bg .panel,
  .rb-lower-site-bg [class*="plan" i],
  .rb-lower-site-bg [class*="monitor" i],
  .rb-lower-site-bg [class*="chat" i],
  .rb-lower-site-bg form {
    background-color: rgba(8, 12, 24, 0.72) !important;
    backdrop-filter: blur(4px);
  }
</style>

<script id="rb-video-fix-js">
(function () {
  function dedupeHeroAndDockTop1() {
    const topBar = document.getElementById('rbUnifiedTopBar');
    const nav = document.querySelector('nav, .rb-nav, .rb-subnav');
    const search = document.querySelector('input[placeholder*="Търси"]')?.closest('form, .search-row, .rb-search-bar, div');

    if (topBar) {
      if (nav && !topBar.contains(nav)) topBar.appendChild(nav);
      if (search && search.offsetHeight < 180 && !topBar.contains(search)) {
        topBar.appendChild(search);
      }
    }

    // Chistim povtaryashti se baneri s "Nameri svoq imot" izvun #rbUnifiedTopBar
    document.querySelectorAll('section, div, article').forEach((el) => {
      if (topBar && topBar.contains(el)) return;
      if (el.closest('#rbLowerSiteBgWrap')) return;
      const txt = (el.textContent || '').trim();
      if (txt.includes('Nameri svoq imot') && el.offsetHeight > 110 && el.offsetHeight < 340) {
        el.classList.add('rb-duplicate-hero');
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', dedupeHeroAndDockTop1);
  } else {
    dedupeHeroAndDockTop1();
  }
})();
</script>
`;

for (const rel of htmlFiles) {
  if (!fs.existsSync(rel)) continue;
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(rel, path.join('backups', 'video-fix', `${path.basename(rel)}-${stamp}.html`));

  let html = fs.readFileSync(rel, 'utf8');
  html = html
    .replace(/<style id="rb-video-fix-css">[\s\S]*?<\/style>\s*/gi, '')
    .replace(/<script id="rb-video-fix-js">[\s\S]*?<\/script>\s*/gi, '');

  if (html.includes('</body>')) {
    html = html.replace('</body>', block + '\n</body>');
  } else {
    html += block;
  }
  fs.writeFileSync(rel, html, 'utf8');
  console.log('Applied video layout & OIP3 visibility fix:', rel);
}
