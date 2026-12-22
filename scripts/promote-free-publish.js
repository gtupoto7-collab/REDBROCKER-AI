const fs = require('fs');
const path = require('path');

const idxPath = path.join('public', 'index.html');
const backupDir = path.join('backups', 'free-top');
fs.mkdirSync(backupDir, { recursive: true });

if (!fs.existsSync(idxPath)) {
  console.error('Missing public/index.html');
  process.exit(1);
}

const stamp = new Date().toISOString().replace(/[:.]/g, '-');
fs.copyFileSync(idxPath, path.join(backupDir, `index-${stamp}.html`));

let html = fs.readFileSync(idxPath, 'utf8');

// 1. Opravqne na VIP badge poziciqta, da ne zakriva zaglavieto
const badgeFix = `
<style id="rb-free-priority-css">
  .rb4-vip-tag, .rb-pro-vip-badge {
    position: static !important;
    display: inline-block !important;
    margin: 8px 0 4px 10px !important;
  }
  #rbFreePrioritySection {
    max-width: 1536px;
    margin: 14px auto 20px;
    padding: 18px 20px;
    border-radius: 20px;
    background: linear-gradient(160deg, rgba(20, 25, 40, 0.96), rgba(9, 12, 21, 0.98));
    border: 1px solid rgba(255, 23, 56, 0.55);
    box-shadow: 0 16px 42px rgba(0, 0, 0, 0.65);
  }
  #rbFreeListingsFeed {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
    gap: 12px;
    margin-top: 14px;
  }
  .rb-free-item-card {
    padding: 14px;
    border-radius: 14px;
    background: #0d1220;
    border: 1px solid rgba(255, 211, 107, 0.35);
    color: #f8f9fc;
  }
</style>
`;

if (!html.includes('rb-free-priority-css') && html.includes('</head>')) {
  html = html.replace('</head>', badgeFix + '\n</head>');
}

// 2. Premestvane na sushtestvuvashtata FREE sekciq (ako ima takava) v #rbFreePrioritySection nad VIP/agenciite
const freeHost = `
<section id="rbFreePrioritySection" aria-label="Bezplatno publikuvane na imot FREE">
  <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
    <div>
      <h2 style="margin:0;color:#fff;font-size:22px;">Bezplatno kachvane na imot (FREE)</h2>
      <div style="color:#aab1c2;font-size:13px;">Publikuvanite FREE obqvi izlizat vednaga v sayta i v /obyavi</div>
    </div>
    <a class="rb-btn rb-btn-primary" href="/obyavi">Vsichki obqvi</a>
  </div>
  <div id="rbFreeFormMount"></div>
  <div id="rbFreeListingsFeed" aria-live="polite"></div>
</section>
`;

if (!html.includes('id="rbFreePrioritySection"')) {
  if (html.includes('id="rb4Shell"')) {
    html = html.replace('<section id="rb4Shell"', freeHost + '\n<section id="rb4Shell"');
  } else if (html.includes('</body>')) {
    html = html.replace('</body>', freeHost + '\n</body>');
  }
}

// 3. Premestvane na parviq <form> za FREE kachvane (ako ima id/text za free/sobstenik) v #rbFreeFormMount
const moveScript = `
<script id="rb-free-mount-script">
(function () {
  const mount = document.getElementById('rbFreeFormMount');
  const feed = document.getElementById('rbFreeListingsFeed');
  if (!mount) return;

  const forms = Array.from(document.querySelectorAll('form'));
  const freeForm = forms.find((f) => /free|sobstenik|kachvane|publikuv/i.test(f.id + ' ' + f.className + ' ' + f.textContent));
  if (freeForm && freeForm.parentElement !== mount) {
    const container = freeForm.closest('section, .card, .rb-card') || freeForm;
    mount.appendChild(container);
  }

  async function refreshFreeFeed() {
    if (!feed) return;
    try {
      const res = await fetch('/api/listings');
      if (!res.ok) return;
      const data = await res.json();
      const list = Array.isArray(data.internal) ? data.internal : (Array.isArray(data.listings) ? data.listings : []);
      const freeOnly = list.filter((x) => !x.isVip && !x.vip).slice(0, 6);
      if (!freeOnly.length) {
        feed.innerHTML = '';
        return;
      }
      feed.innerHTML = freeOnly.map((item) => {
        const title = String(item.title || item.name || 'Imot').replace(/</g, '&lt;');
        const city = String(item.city || '').replace(/</g, '&lt;');
        const price = item.price ? String(item.price) + ' EUR' : '';
        const sqm = item.sqm ? String(item.sqm) + ' kv.m' : '';
        return '<article class="rb-free-item-card"><strong>' + title + '</strong><div style="color:#aab1c2;font-size:13px;">' + [city, sqm, price].filter(Boolean).join(' • ') + '</div></article>';
      }).join('');
    } catch (_) {}
  }

  refreshFreeFeed();
  if (freeForm) {
    freeForm.addEventListener('submit', () => setTimeout(refreshFreeFeed, 900));
  }
})();
</script>
`;

if (!html.includes('rb-free-mount-script') && html.includes('</body>')) {
  html = html.replace('</body>', moveScript + '\n</body>');
}

fs.writeFileSync(idxPath, html, 'utf8');
console.log('OK: Promoted FREE property publishing and live feed in public/index.html');
