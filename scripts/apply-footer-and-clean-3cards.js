const fs = require('fs');
const path = require('path');

const htmlFiles = [
  'public/index.html',
  'public/index-pro.html',
  'public/obyavi.html'
];

const block = `
<style id="rb-footer-trust-css">
  /* 1. Mahame 3-te tumny demo kutii pod chata, za da ostane chist fon OIP 3 */
  .rb-demo-3cards,
  .rb-showcase-3cards,
  [data-rb-demo-cards],
  #rbLowerSiteBgWrap .rb-placeholder-grid {
    display: none !important;
  }

  /* 2. Otvaryame fona OIP 3 zad chata, abonamentite i monitoringa */
  #rbLowerSiteBgWrap,
  .rb-lower-site-bg {
    background:
      linear-gradient(180deg, rgba(6, 9, 18, 0.24) 0%, rgba(7, 11, 22, 0.36) 55%, rgba(5, 8, 16, 0.56) 100%),
      url('/assets/oip3-lower.webp?v=trust1') center top / cover fixed no-repeat !important;
  }

  #rbLowerSiteBgWrap > section,
  #rbLowerSiteBgWrap > div:not(#rbTrustFooter) {
    background-color: rgba(8, 12, 24, 0.42) !important;
    backdrop-filter: blur(3px);
  }

  @media (max-width: 1024px) {
    #rbLowerSiteBgWrap,
    .rb-lower-site-bg {
      background-attachment: scroll !important;
    }
  }

  /* 3. Verifikacionen footer s BG / EU / USA i vsichki prava zapazeni */
  #rbTrustFooter {
    margin: 24px auto 12px;
    max-width: 1480px;
    padding: 18px 20px;
    border-radius: 18px;
    border: 1px solid rgba(255, 211, 107, 0.38);
    background: rgba(7, 10, 20, 0.76);
    backdrop-filter: blur(6px);
    color: #f3f5fa;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .rb-trust-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }

  .rb-flags-wrap {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
  }

  .rb-flag-badge {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 6px 11px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 800;
    border: 1px solid rgba(255, 255, 255, 0.2);
    background: rgba(13, 18, 34, 0.85);
  }

  .rb-flag-svg {
    width: 20px;
    height: 14px;
    border-radius: 2px;
    flex-shrink: 0;
    box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.25);
  }

  .rb-verified-pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 12px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 800;
    color: #ffd36b;
    border: 1px solid rgba(255, 211, 107, 0.55);
    background: rgba(38, 16, 24, 0.78);
  }

  .rb-trust-meta {
    font-size: 12px;
    color: #cbd3e3;
    line-height: 1.45;
  }
</style>

<script id="rb-footer-trust-js">
(function () {
  function hideThreeEmptyCards() {
    const terms = ['luksozna vila s baseyn', 'moderna biznes sgrada', 'sveta interiorna chast'];
    document.querySelectorAll('section, div, article').forEach((el) => {
      if (el.id === 'rbLowerSiteBgWrap' || el.id === 'rbTrustFooter') return;
      const t = (el.textContent || '').toLowerCase();
      const hits = terms.filter((k) => t.includes(k)).length;
      if (hits >= 2 && el.offsetHeight > 70 && el.offsetHeight < 340) {
        el.style.setProperty('display', 'none', 'important');
      }
    });
  }

  function injectTrustFooter() {
    if (document.getElementById('rbTrustFooter')) return;
    const host = document.getElementById('rbLowerSiteBgWrap') || document.body;

    const footer = document.createElement('footer');
    footer.id = 'rbTrustFooter';
    footer.innerHTML = [
      '<div class="rb-trust-row">',
        '<div class="rb-flags-wrap">',
          '<span class="rb-verified-pill">✔ Верифицирана платформа • SSL / AI Ready</span>',
          '<span class="rb-flag-badge">',
            '<svg class="rb-flag-svg" viewBox="0 0 3 2" aria-hidden="true"><rect width="3" height="0.67" y="0" fill="#fff"/><rect width="3" height="0.67" y="0.67" fill="#00966e"/><rect width="3" height="0.67" y="1.33" fill="#d62612"/></svg>',
            'България',
          '</span>',
          '<span class="rb-flag-badge">',
            '<svg class="rb-flag-svg" viewBox="0 0 3 2" aria-hidden="true"><rect width="3" height="2" fill="#003399"/><circle cx="1.5" cy="1" r="0.52" fill="none" stroke="#ffcc00" stroke-width="0.14" stroke-dasharray="0.06 0.21"/></svg>',
            'Европейски съюз',
          '</span>',
          '<span class="rb-flag-badge">',
            '<svg class="rb-flag-svg" viewBox="0 0 19 10" aria-hidden="true"><rect width="19" height="10" fill="#b22234"/><rect y="1.54" width="19" height="0.77" fill="#fff"/><rect y="3.08" width="19" height="0.77" fill="#fff"/><rect y="4.62" width="19" height="0.77" fill="#fff"/><rect y="6.15" width="19" height="0.77" fill="#fff"/><rect y="7.69" width="19" height="0.77" fill="#fff"/><rect y="9.23" width="19" height="0.77" fill="#fff"/><rect width="7.6" height="5.38" fill="#3c3b6e"/></svg>',
            'USA',
          '</span>',
        '</div>',
        '<div class="rb-trust-meta"><strong>REDSOFTWARETEAM-LTD</strong> • Международна Software, Hosting, Internet &amp; AI компания</div>',
      '</div>',
      '<div class="rb-trust-meta">© ' + new Date().getFullYear() + ' REDBROCKER-AI / REDSOFTWARETEAM-LTD. Всички права са запазени.</div>'
    ].join('');

    host.appendChild(footer);
  }

  function run() {
    hideThreeEmptyCards();
    injectTrustFooter();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }
})();
</script>
`;

for (const rel of htmlFiles) {
  if (!fs.existsSync(rel)) continue;
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(rel, path.join('backups', 'footer-trust', `${path.basename(rel)}-${stamp}.html`));

  let html = fs.readFileSync(rel, 'utf8');
  html = html
    .replace(/<style id="rb-footer-trust-css">[\s\S]*?<\/style>\s*/gi, '')
    .replace(/<script id="rb-footer-trust-js">[\s\S]*?<\/script>\s*/gi, '');

  if (html.includes('</body>')) {
    html = html.replace('</body>', block + '\n</body>');
  } else {
    html += block;
  }
  fs.writeFileSync(rel, html, 'utf8');
  console.log('Updated 3-card cleanup & trust footer:', rel);
}
