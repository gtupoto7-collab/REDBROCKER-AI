const fs = require('fs');
const path = require('path');

const htmlFiles = [
  'public/index.html',
  'public/index-pro.html',
  'public/obyavi.html'
];

const block = `
<style id="rb-xmas-decor-css">
  #rbXmasGarland {
    position: sticky;
    top: 0;
    z-index: 999;
    width: 100%;
    height: 22px;
    pointer-events: none;
    background:
      repeating-linear-gradient(
        90deg,
        transparent 0 26px,
        rgba(255, 255, 255, 0.16) 26px 28px,
        transparent 28px 56px
      );
    display: flex;
    justify-content: space-around;
    align-items: flex-start;
    padding-top: 2px;
    overflow: hidden;
  }

  .rb-xmas-bulb {
    width: 10px;
    height: 14px;
    border-radius: 50% 50% 45% 45%;
    animation: rbBulbBlink 1.8s infinite alternate ease-in-out;
    box-shadow: 0 0 10px currentColor;
  }
  .rb-xmas-bulb:nth-child(4n+1) { color: #ff2a4b; background: #ff2a4b; animation-delay: 0s; }
  .rb-xmas-bulb:nth-child(4n+2) { color: #ffd36b; background: #ffd36b; animation-delay: 0.35s; }
  .rb-xmas-bulb:nth-child(4n+3) { color: #2be4a7; background: #2be4a7; animation-delay: 0.7s; }
  .rb-xmas-bulb:nth-child(4n)   { color: #38c6ff; background: #38c6ff; animation-delay: 1.05s; }

  @keyframes rbBulbBlink {
    0%   { opacity: 0.38; transform: translateY(0) scale(0.92); }
    100% { opacity: 1;    transform: translateY(2px) scale(1.08); }
  }

  .rb-santa-hat-wrap {
    position: relative;
    display: inline-flex;
    align-items: center;
  }
  .rb-santa-hat-svg {
    position: absolute;
    top: -16px;
    left: -10px;
    width: 34px;
    height: 26px;
    pointer-events: none;
    transform: rotate(-14deg);
    filter: drop-shadow(0 2px 4px rgba(0,0,0,0.55));
    z-index: 5;
  }

  .rb-snow-cap {
    position: relative !important;
  }
  .rb-snow-cap::before {
    content: "";
    position: absolute;
    top: -2px;
    right: 12px;
    width: 84px;
    height: 14px;
    pointer-events: none;
    border-radius: 0 0 10px 10px;
    background:
      radial-gradient(circle at 14% 0%, #fff 9px, transparent 10px),
      radial-gradient(circle at 42% 0%, #f1f7ff 12px, transparent 13px),
      radial-gradient(circle at 72% 0%, #fff 10px, transparent 11px),
      linear-gradient(180deg, #ffffff 0%, #dcebff 100%);
    box-shadow: 0 2px 6px rgba(130, 195, 255, 0.35);
    z-index: 4;
  }

  #rbSnowCanvas {
    position: fixed;
    inset: 0;
    width: 100vw;
    height: 100vh;
    pointer-events: none;
    z-index: 998;
  }

  @media (prefers-reduced-motion: reduce) {
    #rbSnowCanvas, .rb-xmas-bulb { animation: none !important; display: none !important; }
  }
</style>

<script id="rb-xmas-decor-js">
(function () {
  function mountGarland() {
    if (document.getElementById('rbXmasGarland')) return;
    const bar = document.createElement('div');
    bar.id = 'rbXmasGarland';
    bar.setAttribute('aria-hidden', 'true');
    const count = Math.max(12, Math.min(36, Math.floor(window.innerWidth / 46)));
    for (let i = 0; i < count; i++) {
      const b = document.createElement('span');
      b.className = 'rb-xmas-bulb';
      bar.appendChild(b);
    }
    document.body.prepend(bar);
  }

  function mountSantaHat() {
    const brand =
      document.querySelector('.brand-logo, .logo-icon, [class*="brand" i] img, [class*="logo" i] svg') ||
      Array.from(document.querySelectorAll('header a, header div, #rbUnifiedTopBar a')).find((el) =>
        /REDBROCKER-AI/i.test((el.textContent || '').trim())
      );
    if (!brand || brand.querySelector('.rb-santa-hat-svg')) return;

    const hat = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    hat.setAttribute('viewBox', '0 0 64 48');
    hat.setAttribute('class', 'rb-santa-hat-svg');
    hat.setAttribute('aria-hidden', 'true');
    hat.innerHTML = [
      '<path d="M8 36 C14 12, 36 6, 54 22 L46 36 Z" fill="#e11d48"/>',
      '<path d="M48 20 Q58 18 60 27" fill="none" stroke="#f8fafc" stroke-width="4" stroke-linecap="round"/>',
      '<circle cx="60" cy="28" r="5" fill="#ffffff"/>',
      '<rect x="6" y="33" width="46" height="10" rx="5" fill="#ffffff"/>'
    ].join('');

    const host = brand.tagName === 'IMG' || brand.tagName === 'SVG' ? brand.parentElement : brand;
    if (host) {
      host.classList.add('rb-santa-hat-wrap');
      host.appendChild(hat);
    }
  }

  function mountSnowCaps() {
    const targets = Array.from(document.querySelectorAll('.card, .listing-card, .vip-card, .search-box, form'))
      .filter((el) => el.offsetWidth > 180 && el.offsetHeight > 70)
      .slice(0, 9);
    targets.forEach((el) => el.classList.add('rb-snow-cap'));
  }

  function mountSnowCanvas() {
    if (document.getElementById('rbSnowCanvas')) return;
    const canvas = document.createElement('canvas');
    canvas.id = 'rbSnowCanvas';
    document.body.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);
    window.addEventListener('resize', () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    });

    const isMobile = w < 768;
    const flakes = Array.from({ length: isMobile ? 26 : 56 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 1.2 + Math.random() * 2.6,
      vy: 0.55 + Math.random() * 1.15,
      vx: -0.35 + Math.random() * 0.7,
      a: 0.35 + Math.random() * 0.55
    }));

    function tick() {
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.y += f.vy;
        f.x += f.vx + Math.sin(f.y * 0.015) * 0.25;
        if (f.y > h) { f.y = -8; f.x = Math.random() * w; }
        if (f.x < -8) f.x = w + 8;
        if (f.x > w + 8) f.x = -8;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(235, 246, 255,' + f.a.toFixed(2) + ')';
        ctx.fill();
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function init() {
    mountGarland();
    mountSantaHat();
    mountSnowCaps();
    mountSnowCanvas();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
</script>
`;

for (const rel of htmlFiles) {
  if (!fs.existsSync(rel)) continue;
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(rel, path.join('backups', 'xmas-decor', `${path.basename(rel)}-${stamp}.html`));

  let html = fs.readFileSync(rel, 'utf8');
  html = html
    .replace(/<style id="rb-xmas-decor-css">[\s\S]*?<\/style>\s*/gi, '')
    .replace(/<script id="rb-xmas-decor-js">[\s\S]*?<\/script>\s*/gi, '');

  html = html.includes('</body>') ? html.replace('</body>', block + '\n</body>') : html + block;
  fs.writeFileSync(rel, html, 'utf8');
  console.log('Added Christmas decorations to:', rel);
}
