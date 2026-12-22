const fs = require('fs');
const path = require('path');

const backupDir = path.join('backups', 'remove-vip1000');
fs.mkdirSync(backupDir, { recursive: true });

const targets = ['public/index.html', 'public/index-pro.html'];

const hideScript = `
<script id="rb-hide-vip1000">
(function () {
  function hideRedundantVip1000() {
    const byId = document.getElementById('rbVip1000AgencySection');
    if (byId) byId.remove();

    document.querySelectorAll('section, article, div').forEach((el) => {
      if (el.id === 'rb4Shell' || el.id === 'rbFreePrioritySection') return;
      const txt = (el.textContent || '').trim();
      if (/^VIP 1000 obqvi na agencii/i.test(txt) && txt.length < 300) {
        el.remove();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', hideRedundantVip1000);
  } else {
    hideRedundantVip1000();
  }
})();
</script>`;

for (const rel of targets) {
  if (!fs.existsSync(rel)) continue;
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(rel, path.join(backupDir, `${path.basename(rel)}-${stamp}.html`));

  let html = fs.readFileSync(rel, 'utf8');
  html = html.replace(/<section[^>]*id=["']rbVip1000AgencySection["'][^>]*>[\s\S]*?<\/section>\s*/gi, '');

  if (!html.includes('rb-hide-vip1000') && html.includes('</body>')) {
    html = html.replace('</body>', hideScript + '\n</body>');
  }
  fs.writeFileSync(rel, html, 'utf8');
  console.log('Cleaned:', rel);
}
