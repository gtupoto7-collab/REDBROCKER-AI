const fs = require('fs');
const path = require('path');

const targets = [
  'public/index.html',
  'public/index-pro.html',
  'public/obyavi.html',
  'public/registraciya.html'
];

const block = `
<style id="rb-banner-options-css">
  #rbUnifiedTopBar {
    position: relative;
    max-width: 1560px;
    margin: 8px auto 12px;
    padding: 16px 18px 18px;
    border-radius: 22px;
    overflow: hidden;
    border: 1px solid rgba(255, 23, 56, 0.65);
    box-shadow: 0 20px 52px rgba(0, 0, 0, 0.82), 0 0 32px rgba(255, 23, 56, 0.25);
    background:
      linear-gradient(180deg, rgba(6, 7, 12, 0.64) 0%, rgba(7, 10, 18, 0.86) 58%, rgba(6, 8, 14, 0.95) 100%),
      url('/assets/5.png?v=banner-opts') center/cover no-repeat;
  }

  #rbUnifiedTopBar::before {
    content: '';
    position: absolute;
    inset: 0;
    pointer-events: none;
    background:
      radial-gradient(circle at 18% 15%, rgba(255, 23, 56, 0.26), transparent 45%),
      radial-gradient(circle at 86% 20%, rgba(255, 211, 107, 0.16), transparent 40%);
  }

  #rbUnifiedTopBar > * {
    position: relative;
    z-index: 2;
  }

  /* Начертани стъклени „слотове“ за опциите вътре в банера */
  #rbUnifiedTopBar header,
  #rbUnifiedTopBar .rb-topbar {
    background: rgba(8, 11, 20, 0.62) !important;
    backdrop-filter: blur(8px);
    border: 1px solid rgba(255, 255, 255, 0.14) !important;
    border-radius: 16px !important;
    padding: 10px 14px !important;
  }

  #rbUnifiedTopBar nav,
  #rbUnifiedTopBar .rb-nav {
    margin-top: 10px;
    background: rgba(10, 13, 24, 0.68) !important;
    border: 1px solid rgba(255, 23, 56, 0.36) !important;
    border-radius: 14px !important;
    padding: 6px 10px !important;
  }

  #rbUnifiedTopBar .rb-search-slot,
  #rbUnifiedTopBar #rbBannerSearchDock {
    margin-top: 10px;
    background: rgba(8, 11, 20, 0.72) !important;
    border: 1px solid rgba(255, 211, 107, 0.32) !important;
    border-radius: 15px !important;
    padding: 8px 12px !important;
  }

  @media (max-width: 768px) {
    #rbUnifiedTopBar {
      padding: 12px;
      border-radius: 18px;
    }
  }
</style>

<script id="rb-banner-options-js">
(function () {
  function dockOptionsIntoBanner() {
    const banner = document.getElementById('rbUnifiedTopBar');
    if (!banner) return;

    const header = document.querySelector('header, .rb-topbar');
    if (header && !banner.contains(header)) banner.appendChild(header);

    const nav = document.querySelector('nav.rb-nav, .rb-subnav, header + nav');
    if (nav && !banner.contains(nav)) banner.appendChild(nav);

    let dock = document.getElementById('rbBannerSearchDock');
    const searchInput = document.querySelector('input[placeholder*="Търси"]');
    const searchBox = searchInput ? searchInput.closest('form, .search-row, .rb-search-bar, [id*="search" i]') : null;

    if (searchBox && searchBox.id !== 'rbFreePrioritySection' && !banner.contains(searchBox) && searchBox.offsetHeight < 180) {
      if (!dock) {
        dock = document.createElement('div');
        dock.id = 'rbBannerSearchDock';
        banner.appendChild(dock);
      }
      dock.appendChild(searchBox);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', dockOptionsIntoBanner);
  } else {
    dockOptionsIntoBanner();
  }
})();
</script>
`;

for (const rel of targets) {
  if (!fs.existsSync(rel)) continue;
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(rel, path.join('backups', 'banner-options', `${path.basename(rel)}-${stamp}.html`));

  let html = fs.readFileSync(rel, 'utf8');
  html = html
    .replace(/<style id="rb-banner-options-css">[\s\S]*?<\/style>\s*/gi, '')
    .replace(/<script id="rb-banner-options-js">[\s\S]*?<\/script>\s*/gi, '');

  if (html.includes('</body>')) {
    html = html.replace('</body>', block + '\n</body>');
  } else {
    html += block;
  }
  fs.writeFileSync(rel, html, 'utf8');
  console.log('Docked options inside banner:', rel);
}
