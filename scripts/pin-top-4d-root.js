const fs = require('fs');
const path = require('path');

const targets = [
  'public/index.html',
  'public/index-pro.html',
  'public/obyavi.html',
  'public/registraciya.html'
];

const block = `
<style id="rb-top-4d-root-css">
  #rbTop4dRoot {
    position: relative;
    width: 100%;
    max-width: 1560px;
    margin: 0 auto;
    padding: 8px 12px 6px;
    z-index: 9999;
    pointer-events: none;
    perspective: 1500px;
    flex: 0 0 auto;
  }
  #rbTop4dBanner {
    position: relative;
    width: 100%;
    height: clamp(120px, 17vw, 220px);
    border-radius: 22px;
    overflow: hidden;
    pointer-events: none;
    transform-style: preserve-3d;
    will-change: transform;
    border: 1px solid rgba(255, 23, 56, 0.72);
    box-shadow:
      0 22px 56px rgba(0, 0, 0, 0.85),
      0 0 38px rgba(255, 23, 56, 0.35);
    background:
      linear-gradient(180deg, rgba(6, 7, 12, 0.08) 0%, rgba(6, 7, 12, 0.52) 100%),
      url('/assets/5.png?v=4d') center/cover no-repeat,
      url('/assets/5.jpg?v=4d') center/cover no-repeat;
  }
  #rbTop4dBanner::before {
    content: '';
    position: absolute;
    inset: -18%;
    background: radial-gradient(
      circle at var(--mx, 50%) var(--my, 35%),
      rgba(255, 211, 107, 0.26),
      rgba(255, 23, 56, 0.18) 36%,
      transparent 72%
    );
    mix-blend-mode: screen;
  }
  #rbTop4dBanner::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(112deg, transparent 34%, rgba(255, 255, 255, 0.15) 50%, transparent 66%);
    transform: translateX(var(--sheen, -65%));
  }
  @media (prefers-reduced-motion: reduce) {
    #rbTop4dBanner { transform: none !important; }
    #rbTop4dBanner::after { display: none; }
  }
</style>

<script id="rb-top-4d-root-js">
(function () {
  function pinBannerAtTop() {
    document.querySelectorAll('#rbTop4dStage, #rbTop4dRoot').forEach((el) => el.remove());

    const root = document.createElement('div');
    root.id = 'rbTop4dRoot';
    root.setAttribute('aria-hidden', 'true');
    root.innerHTML = '<div id="rbTop4dBanner"></div>';

    // Nai-gorno nivo vuv flow-a: predi body (direktno v html) ili nai-purvi v body
    if (document.body) {
      document.body.insertBefore(root, document.body.firstChild);
    }

    const banner = document.getElementById('rbTop4dBanner');
    if (!banner || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let tx = 0, ty = 0, cx = 0, cy = 0, t = 0;

    function tick() {
      t += 0.018;
      const idleX = Math.sin(t) * 0.18;
      const idleY = Math.cos(t * 0.8) * 0.14;
      cx += (tx + idleX - cx) * 0.09;
      cy += (ty + idleY - cy) * 0.09;

      const lift = Math.min(24, window.scrollY * 0.07);
      banner.style.transform =
        'translate3d(' + (cx * 8).toFixed(2) + 'px,' + (cy * 4 - lift * 0.3).toFixed(2) + 'px,24px)' +
        ' rotateY(' + (cx * 3.5).toFixed(2) + 'deg)' +
        ' rotateX(' + (-cy * 2.5).toFixed(2) + 'deg) scale(1.015)';

      banner.style.setProperty('--mx', (50 + cx * 28).toFixed(1) + '%');
      banner.style.setProperty('--my', (40 + cy * 22).toFixed(1) + '%');
      banner.style.setProperty('--sheen', (-85 + ((t * 28) % 210)).toFixed(1) + '%');

      requestAnimationFrame(tick);
    }

    window.addEventListener('pointermove', (e) => {
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      tx = (e.clientX / w - 0.5) * 2;
      ty = Math.max(-1, Math.min(1, (e.clientY / h - 0.2) * 2));
    }, { passive: true });

    requestAnimationFrame(tick);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', pinBannerAtTop);
  } else {
    pinBannerAtTop();
  }
})();
</script>
`;

for (const rel of targets) {
  if (!fs.existsSync(rel)) continue;
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(rel, path.join('backups', 'top-4d-root', `${path.basename(rel)}-${stamp}.html`));

  let html = fs.readFileSync(rel, 'utf8');
  html = html
    .replace(/<style id="rb-top-4d-(?:layer|live|root)-css">[\s\S]*?<\/style>\s*/gi, '')
    .replace(/<script id="rb-top-4d-(?:layer|live|root)-js">[\s\S]*?<\/script>\s*/gi, '');

  if (html.includes('</body>')) {
    html = html.replace('</body>', block + '\n</body>');
  } else {
    html += block;
  }
  fs.writeFileSync(rel, html, 'utf8');
  console.log('Pinned top 4D banner:', rel);
}
