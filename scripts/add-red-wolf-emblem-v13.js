const fs = require('fs');
const path = require('path');

const files = ['index.html', 'public/index.html'].filter((f) => fs.existsSync(f));
if (!files.length) {
  console.error('No index.html found');
  process.exit(1);
}

const wolfSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="44" height="44" aria-label="RED Wolf Emblem">
  <defs>
    <linearGradient id="rbWolfRed" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#ff3b5c"/>
      <stop offset="60%" stop-color="#c8102e"/>
      <stop offset="100%" stop-color="#580614"/>
    </linearGradient>
    <linearGradient id="rbGoldRim" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#fff3c4"/>
      <stop offset="100%" stop-color="#e59819"/>
    </linearGradient>
  </defs>
  <circle cx="64" cy="64" r="59" fill="#070b14" stroke="url(#rbGoldRim)" stroke-width="4"/>
  <path d="M24 44 L104 44 L97 26 Q64 17 31 26 Z" fill="url(#rbWolfRed)" stroke="#ffd166" stroke-width="2.5"/>
  <rect x="20" y="42" width="88" height="9" rx="3" fill="#0d1322" stroke="#ffd166" stroke-width="2"/>
  <path d="M54 34 L74 34 L64 23 Z" fill="#ffd166"/>
  <path d="M30 53 L46 66 L64 58 L82 66 L98 53 L92 88 L64 114 L36 88 Z" fill="#182235" stroke="#e2e8f0" stroke-width="3" stroke-linejoin="round"/>
  <path d="M44 74 L58 79 L51 85 Z" fill="#ff3b5c"/>
  <path d="M84 74 L70 79 L77 85 Z" fill="#ff3b5c"/>
  <path d="M55 96 L73 96 L64 109 Z" fill="#070b14"/>
  <rect x="34" y="84" width="60" height="17" rx="4" fill="#070b14" stroke="#ff3b5c" stroke-width="2"/>
  <text x="64" y="96.5" text-anchor="middle" fill="#ffd166" font-family="Arial Black, sans-serif" font-size="11.5" font-weight="900" letter-spacing="1.5">RED</text>
</svg>`;

fs.writeFileSync('public/assets/red-wolf-emblem.svg', wolfSvg, 'utf8');

const cssBlock = `<style id="rb-red-wolf-v13-css">
  .rb-wolf-badge {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 4px 10px 4px 4px;
    border-radius: 999px;
    background: linear-gradient(135deg, rgba(200, 16, 46, 0.25), rgba(7, 11, 20, 0.92));
    border: 1px solid rgba(255, 209, 102, 0.7);
    box-shadow: 0 0 18px rgba(255, 59, 92, 0.32);
    vertical-align: middle;
  }
  .rb-wolf-badge img {
    width: 34px;
    height: 34px;
    border-radius: 50%;
    flex: 0 0 auto;
    filter: drop-shadow(0 0 8px rgba(255, 59, 92, 0.55));
  }
  .rb-wolf-badge span {
    font-family: 'Russo One', 'Arial Black', sans-serif;
    font-size: 11px;
    letter-spacing: 0.1em;
    color: #ffd166;
    text-transform: uppercase;
  }
</style>`;

const clientCode = `(function () {
  if (window.__rbRedWolfV13Ready) return;
  window.__rbRedWolfV13Ready = true;

  function injectWolfBadge() {
    var brand = document.querySelector("header .brand") || document.querySelector("header");
    if (!brand || document.getElementById("rbWolfBadge")) return;

    var badge = document.createElement("div");
    badge.id = "rbWolfBadge";
    badge.className = "rb-wolf-badge";
    badge.innerHTML = '<img src="/assets/red-wolf-emblem.svg" alt="RED Wolf"><span>RED WOLF</span>';
    brand.prepend(badge);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", injectWolfBadge);
  else injectWolfBadge();
  setTimeout(injectWolfBadge, 350);
})();`;

const jsBlock = `<script id="rb-red-wolf-v13-js">\n${clientCode}\n</script>`;

for (const file of files) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(file, path.join('backups', 'red-wolf-v13', `${path.basename(file)}-${stamp}.html`));
  let html = fs.readFileSync(file, 'utf8');
  html = html.replace(/<style[^>]*id=["']rb-red-wolf-v13-css["'][^>]*>[\s\S]*?<\/style>\s*/gi, '');
  html = html.replace(/<script[^>]*id=["']rb-red-wolf-v13-js["'][^>]*>[\s\S]*?<\/script>\s*/gi, '');
  html = html.includes('</head>') ? html.replace('</head>', `${cssBlock}\n</head>`) : `${cssBlock}\n${html}`;
  html = html.includes('</body>') ? html.replace('</body>', `${jsBlock}\n</body>`) : `${html}\n${jsBlock}`;
  fs.writeFileSync(file, html, 'utf8');
  console.log('Injected RED wolf emblem in', file);
}
