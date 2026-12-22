const fs = require('fs');
const path = require('path');

const targets = [
  'public/index.html',
  'public/index-pro.html',
  'public/obyavi.html',
  'public/registraciya.html'
];

const mergedBlock = `
<style id="rb-merged-top-css">
  /* Mahame starite dublirani 4D/banner sloeve, za da ostane samo edna gorna funkciq */
  #rbTop4dStage,
  #rbTop4dRoot,
  #rbTop4dOverlay,
  #rbTop4dBanner {
    display: none !important;
  }

  #rbUnifiedTopBar {
    position: relative;
    max-width: 1560px;
    margin: 8px auto 10px;
    padding: 12px 16px;
    border-radius: 20px;
    overflow: hidden;
    z-index: 40;
    border: 1px solid rgba(255, 23, 56, 0.58);
    box-shadow: 0 18px 46px rgba(0, 0, 0, 0.78), 0 0 28px rgba(255, 23, 56, 0.24);
    background:
      linear-gradient(180deg, rgba(6, 7, 12, 0.72) 0%, rgba(9, 12, 22, 0.92) 100%),
      url('/assets/5.png?v=merged') center/cover no-repeat;
  }

  #rbUnifiedTopBar.rb-merged-ready > header,
  #rbUnifiedTopBar.rb-merged-ready > nav,
  #rbUnifiedTopBar.rb-merged-ready .rb-search-slot {
    background: transparent !important;
    border: 0 !important;
    box-shadow: none !important;
  }
</style>

<script id="rb-merged-top-js">
(function () {
  function mergeTopZones() {
    // 1. Chistim dublirani top baneri
    document.querySelectorAll('#rbTop4dStage, #rbTop4dRoot, #rbTop4dOverlay, #rbTop4dBanner').forEach((el) => el.remove());

    // 2. Namirame osnovniq header/nav (zona 1) i tursachkata
    const header = document.querySelector('header, .rb-topbar, .topbar');
    const nav = document.querySelector('nav.rb-nav, .rb-subnav, header + nav');
    const search = document.querySelector('#rbSearchBar, .rb-search-bar, input[placeholder*="Търси"]')?.closest('section, form, div');

    if (!header) return;

    let host = document.getElementById('rbUnifiedTopBar');
    if (!host) {
      host = document.createElement('div');
      host.id = 'rbUnifiedTopBar';
      header.parentNode.insertBefore(host, header);
    }

    host.appendChild(header);
    if (nav && nav !== header && !host.contains(nav)) {
      host.appendChild(nav);
    }
    if (search && search.id !== 'rbFreePrioritySection' && !host.contains(search) && search.offsetHeight < 170) {
      search.classList.add('rb-search-slot');
      host.appendChild(search);
    }

    // 3. Mahame otdelni dublirashchi hero/banner kutii vednaga nad host-a (zona 2)
    let prev = host.previousElementSibling;
    while (prev) {
      const target = prev;
      prev = prev.previousElementSibling;
      if (target.tagName === 'SCRIPT' || target.tagName === 'STYLE') continue;
      if (target.offsetHeight > 60 && target.offsetHeight < 360) {
        target.remove();
      }
    }

    host.classList.add('rb-merged-ready');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mergeTopZones);
  } else {
    mergeTopZones();
  }
})();
</script>
`;

for (const rel of targets) {
  if (!fs.existsSync(rel)) continue;
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(rel, path.join('backups', 'merge-top-1-2', `${path.basename(rel)}-${stamp}.html`));

  let html = fs.readFileSync(rel, 'utf8');
  html = html
    .replace(/<style id="rb-merged-top-css">[\s\S]*?<\/style>\s*/gi, '')
    .replace(/<script id="rb-merged-top-js">[\s\S]*?<\/script>\s*/gi, '');

  if (html.includes('</body>')) {
    html = html.replace('</body>', mergedBlock + '\n</body>');
  } else {
    html += mergedBlock;
  }
  fs.writeFileSync(rel, html, 'utf8');
  console.log('Merged top 1+2:', rel);
}
