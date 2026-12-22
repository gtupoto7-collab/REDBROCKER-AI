const fs = require('fs');
const path = require('path');

const indexPath = path.join('public', 'index.html');
if (!fs.existsSync(indexPath)) {
  console.error('Missing public/index.html');
  process.exit(1);
}

const backupDirs = ['backups/pro-restore', 'backups/vip-downloads', 'backups/lower-bg', 'backups/remove-3cards', 'backups/brutal-clean'];
let bestBackup = null;
let bestSize = fs.statSync(indexPath).size;

for (const dir of backupDirs) {
  if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith('.html')) continue;
    const full = path.join(dir, f);
    const sz = fs.statSync(full).size;
    if (sz > bestSize) {
      bestSize = sz;
      bestBackup = full;
    }
  }
}

const outBackupDir = path.join('backups', 'full-restore');
fs.mkdirSync(outBackupDir, { recursive: true });
const stamp = new Date().toISOString().replace(/[:.]/g, '-');
fs.copyFileSync(indexPath, path.join(outBackupDir, `before-${stamp}.html`));

let html = fs.readFileSync(indexPath, 'utf8');
if (bestBackup) {
  console.log('Merging structure from larger backup:', bestBackup, bestSize, 'bytes');
  const backupHtml = fs.readFileSync(bestBackup, 'utf8');
  if (backupHtml.includes('</html>') && backupHtml.length > html.length) {
    html = backupHtml;
  }
}

// Премахни стари guard-ове, които крият блокове
html = html.replace(/<style[^>]*id=["']rb-restore-full-listings-css["'][^>]*>[\s\S]*?<\/style>\s*/gi, '');
html = html.replace(/<script[^>]*id=["']rb-restore-full-listings-js["'][^>]*>[\s\S]*?<\/script>\s*/gi, '');

const restoreCss = `<style id="rb-restore-full-listings-css">
  #viewListings.hidden,
  #rb4Shell.hidden,
  #rbFreePrioritySection.hidden {
    display: block !important;
  }
  .rb-section-hidden {
    display: block !important;
  }
  #rb4VipCards img,
  .listing img,
  .rb-media-card img,
  .rb-free-side-thumb img {
    display: block !important;
    visibility: visible !important;
    opacity: 1 !important;
  }
</style>`;

const restoreJs = `<script id="rb-restore-full-listings-js">
(function () {
  function showListingsAndMedia() {
    ['viewListings', 'rb4Shell', 'rbFreePrioritySection'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) {
        el.classList.remove('hidden');
        el.classList.remove('rb-section-hidden');
        el.style.display = '';
      }
    });
    if (typeof window.loadListings === 'function') {
      try { window.loadListings(); } catch (_) {}
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', showListingsAndMedia);
  } else {
    showListingsAndMedia();
  }
  setTimeout(showListingsAndMedia, 600);
})();
</script>`;

html = html.includes('</head>') ? html.replace('</head>', `${restoreCss}\n</head>`) : `${restoreCss}\n${html}`;
html = html.includes('</body>') ? html.replace('</body>', `${restoreJs}\n</body>`) : `${html}\n${restoreJs}`;

fs.writeFileSync(indexPath, html, 'utf8');
console.log('Updated public/index.html to show listings and media');
