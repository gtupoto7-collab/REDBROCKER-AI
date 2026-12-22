const fs = require('fs');
const path = require('path');

const targets = [
  'public/index.html',
  'public/index-pro.html',
  'public/obyavi.html',
  'public/registraciya.html'
];

for (const rel of targets) {
  if (!fs.existsSync(rel)) continue;
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(rel, path.join('backups', 'lower-bg', `${path.basename(rel)}-${stamp}.html`));

  let html = fs.readFileSync(rel, 'utf8');

  // 1. Махаме стария override, който убиваше долния фон
  html = html.replace(/<style[^>]*id=["']rb-brutal-core-css["'][^>]*>[\s\S]*?<\/style>\s*/gi, '');
  html = html.replace(/<style[^>]*id=["']rb-restore-lower-bg-css["'][^>]*>[\s\S]*?<\/style>\s*/gi, '');
  html = html.replace(/<script[^>]*id=["']rb-restore-lower-bg-js["'][^>]*>[\s\S]*?<\/script>\s*/gi, '');

  // 2. Връщаме стария долен фон и спираме снега/гирляндите
  const lowerBgCss = `<style id="rb-restore-lower-bg-css">
  #rbSnowCanvas, #rbXmasGarland, .rb-santa-hat-svg, .rb-snow-cap::before {
    display: none !important;
    content: none !important;
  }
  #rbLowerSiteBgWrap, .rb-lower-site-bg {
    display: block !important;
    visibility: visible !important;
    background-color: #07090f !important;
    background-image:
      linear-gradient(180deg, rgba(6, 8, 14, 0.72) 0%, rgba(7, 10, 18, 0.88) 100%),
      url('/assets/bg-2.jpg'),
      url('/assets/hero-villa.jpg') !important;
    background-size: cover !important;
    background-position: center !important;
    background-repeat: no-repeat !important;
  }
  html, body {
    background-color: #07090f !important;
  }
</style>`;

  const lowerBgJs = `<script id="rb-restore-lower-bg-js">
(function () {
  function restoreLowerBg() {
    document.querySelectorAll('#rbSnowCanvas, #rbXmasGarland, .rb-santa-hat-svg').forEach((el) => el.remove());
    const wrap = document.getElementById('rbLowerSiteBgWrap');
    if (wrap) {
      wrap.style.display = 'block';
      wrap.style.visibility = 'visible';
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', restoreLowerBg);
  } else {
    restoreLowerBg();
  }
  setTimeout(restoreLowerBg, 500);
})();
</script>`;

  html = html.includes('</head>') ? html.replace('</head>', `${lowerBgCss}\n</head>`) : `${lowerBgCss}\n${html}`;
  html = html.includes('</body>') ? html.replace('</body>', `${lowerBgJs}\n</body>`) : `${html}\n${lowerBgJs}`;

  fs.writeFileSync(rel, html, 'utf8');
  console.log('Restored lower background and removed snow in:', rel);
}
