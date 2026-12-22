const fs = require('fs');
const path = require('path');

const NCP_URL = 'https://www.paypal.com/ncp/payment/MF7QQZCLSA94A';
const targets = ['public/index.html', 'public/index-pro.html', 'public/rb-pages.js'];
const backupDir = path.join('backups', 'paypal-ncp');
fs.mkdirSync(backupDir, { recursive: true });

for (const rel of targets) {
  const full = path.join(rel);
  if (!fs.existsSync(full)) continue;
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(full, path.join(backupDir, `${path.basename(rel)}-${stamp}.bak`));

  let src = fs.readFileSync(full, 'utf8');
  src = src.replace(/https?:\/\/(?:www\.)?paypal\.com\/donate\?token=[A-Za-z0-9_-]+/g, NCP_URL);

  if (rel.endsWith('.html')) {
    src = src.replace(/href="\/abonamenti\?plan=(standard|monitoring|vip)"/g, `href="${NCP_URL}" target="_blank" rel="noopener"`);
    if (!src.includes('rb-paypal-ncp-guard') && src.includes('</body>')) {
      const guard = `<script id="rb-paypal-ncp-guard">
(function () {
  const NCP = ${JSON.stringify(NCP_URL)};
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a,button');
    if (!a) return;
    const href = a.getAttribute('href') || '';
    if (href.includes('paypal.com/donate')) {
      e.preventDefault();
      window.open(NCP, '_blank', 'noopener');
    }
  });
})();
</script>`;
      src = src.replace('</body>', guard + '\n</body>');
    }
  }

  fs.writeFileSync(full, src, 'utf8');
  console.log('Updated:', rel);
}
