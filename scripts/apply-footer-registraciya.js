const fs = require('fs');
const path = require('path');

const file = 'public/registraciya.html';
if (!fs.existsSync(file)) {
  console.error('Missing', file);
  process.exit(1);
}

const stamp = new Date().toISOString().replace(/[:.]/g, '-');
fs.copyFileSync(file, path.join('backups', 'reg-footer', `registraciya-${stamp}.html`));

let html = fs.readFileSync(file, 'utf8');
html = html
  .replace(/<style id="rb-reg-footer-css">[\s\S]*?<\/style>\s*/gi, '')
  .replace(/<script id="rb-reg-footer-js">[\s\S]*?<\/script>\s*/gi, '');

const block = `
<style id="rb-reg-footer-css">
  #rbTrustFooter {
    margin: 28px auto 18px;
    max-width: 1200px;
    padding: 16px 20px;
    border-radius: 16px;
    border: 1px solid rgba(255, 211, 107, 0.38);
    background: rgba(7, 10, 20, 0.84);
    color: #f3f5fa;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .rb-trust-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; }
  .rb-flags-wrap { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
  .rb-flag-badge {
    display: inline-flex; align-items: center; gap: 7px; padding: 5px 10px;
    border-radius: 999px; font-size: 12px; font-weight: 800;
    border: 1px solid rgba(255, 255, 255, 0.2); background: rgba(13, 18, 34, 0.9);
  }
  .rb-flag-svg { width: 20px; height: 14px; border-radius: 2px; flex-shrink: 0; }
  .rb-verified-pill {
    display: inline-flex; align-items: center; gap: 6px; padding: 5px 12px;
    border-radius: 999px; font-size: 12px; font-weight: 800; color: #ffd36b;
    border: 1px solid rgba(255, 211, 107, 0.55); background: rgba(38, 16, 24, 0.82);
  }
  .rb-trust-meta { font-size: 12px; color: #cbd3e3; line-height: 1.45; }
</style>

<script id="rb-reg-footer-js">
(function () {
  if (document.getElementById('rbTrustFooter')) return;
  const footer = document.createElement('footer');
  footer.id = 'rbTrustFooter';
  footer.innerHTML = [
    '<div class="rb-trust-row">',
      '<div class="rb-flags-wrap">',
        '<span class="rb-verified-pill">✔ Верифицирана платформа • SSL / AI Ready</span>',
        '<span class="rb-flag-badge"><svg class="rb-flag-svg" viewBox="0 0 3 2"><rect width="3" height="0.67" y="0" fill="#fff"/><rect width="3" height="0.67" y="0.67" fill="#00966e"/><rect width="3" height="0.67" y="1.33" fill="#d62612"/></svg>България</span>',
        '<span class="rb-flag-badge"><svg class="rb-flag-svg" viewBox="0 0 3 2"><rect width="3" height="2" fill="#003399"/><circle cx="1.5" cy="1" r="0.52" fill="none" stroke="#ffcc00" stroke-width="0.14" stroke-dasharray="0.06 0.21"/></svg>Европейски съюз</span>',
        '<span class="rb-flag-badge"><svg class="rb-flag-svg" viewBox="0 0 19 10"><rect width="19" height="10" fill="#b22234"/><rect y="1.54" width="19" height="0.77" fill="#fff"/><rect y="3.08" width="19" height="0.77" fill="#fff"/><rect y="4.62" width="19" height="0.77" fill="#fff"/><rect y="6.15" width="19" height="0.77" fill="#fff"/><rect y="7.69" width="19" height="0.77" fill="#fff"/><rect y="9.23" width="19" height="0.77" fill="#fff"/><rect width="7.6" height="5.38" fill="#3c3b6e"/></svg>USA</span>',
      '</div>',
      '<div class="rb-trust-meta"><strong>REDSOFTWARETEAM-LTD</strong> • Международна Software, Hosting, Internet &amp; AI компания</div>',
    '</div>',
    '<div class="rb-trust-meta">© ' + new Date().getFullYear() + ' REDBROCKER-AI / REDSOFTWARETEAM-LTD. Всички права са запазени.</div>'
  ].join('');
  document.body.appendChild(footer);
})();
</script>
`;

html = html.includes('</body>') ? html.replace('</body>', block + '\n</body>') : html + block;
fs.writeFileSync(file, html, 'utf8');
console.log('Injected #rbTrustFooter into', file);
