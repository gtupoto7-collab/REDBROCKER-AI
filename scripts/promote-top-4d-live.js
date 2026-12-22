const fs = require('fs');
const path = require('path');

const idxPath = path.join('public', 'index.html');
if (!fs.existsSync(idxPath)) {
  console.error('Lipsva public/index.html');
  process.exit(1);
}

const stamp = new Date().toISOString().replace(/[:.]/g, '-');
fs.copyFileSync(idxPath, path.join('backups', 'top-4d-live', `index-${stamp}.html`));

let html = fs.readFileSync(idxPath, 'utf8');

// Mahame stariq 4D blok, za da ne dublira dolu
html = html.replace(/<style id="rb-top-4d-layer-css">[\s\S]*?<\/style>\s*/gi, '');
html = html.replace(/<script id="rb-top-4d-layer-js">[\s\S]*?<\/script>\s*/gi, '');

const block = `
<style id="rb-top-4d-live-css">
  #rbTop4dStage {
    position: relative;
    width: 100%;
    max-width: 1536px;
    margin: 0 auto 8px;
    padding: 8px 12px 0;
    order: -999 !important;
    perspective: 1400px;
    z-index: 30;
  }
  #rbTop4dOverlay {
    position: relative;
    width: 100%;
    height: clamp(135px, 19vw, 240px);
    border-radius: 22px;
    overflow: hidden;
    pointer-events: none;
    transform-style: preserve-3d;
    will-change: transform;
    border: 1px solid rgba(255, 23, 56, 0.65);
    box-shadow:
      0 20px 52px rgba(0, 0, 0, 0.78),
      0 0 36px rgba(255, 23, 56, 0.30);
    background:
      linear-gradient(180deg, rgba(6, 7, 12, 0.12) 0%, rgba(6, 7, 12, 0.58) 100%),
      url('/assets/5.png') center/cover no-repeat,
      url('/assets/5.jpg') center/cover no-repeat;
  }
  #rbTop4dOverlay::before {
    content: '';
    position: absolute;
    inset: -18%;
    background: radial-gradient(
      circle at var(--mx, 50%) var(--my, 35%),
      rgba(255, 211, 107, 0.28),
      rgba(255, 23, 56, 0.18) 36%,
      transparent 72%
    );
    mix-blend-mode: screen;
  }
  #rbTop4dOverlay::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(110deg, transparent 32%, rgba(255, 255, 255, 0.14) 50%, transparent 68%);
    transform: translateX(var(--sheen, -65%));
  }
  @media (prefers-reduced-motion: reduce) {
    #rbTop4dOverlay { transform: none !important; }
    #rbTop4dOverlay::after { display: none; }
  }
</style>

<script id="rb-top-4d-live-js">
(function () {
  function mountTop4d() {
    const old = document.getElementById('rbTop4dStage');
    if (old) old.remove();

    const stage = document.createElement('div');
    stage.id = 'rbTop4dStage';
    stage.setAttribute('aria-hidden', 'true');
    stage.innerHTML = '<div id="rbTop4dOverlay"></div>';

    // Vinagi nay-gore v body (nad header i main)
    document.body.prepend(stage);

    const overlay = document.getElementById('rbTop4dOverlay');
    if (!overlay || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let raf = 0;
    let tx = 0, ty = 0, cx = 0, cy = 0, t = 0;

    function tick() {
      t += 0.018;
      const idleX = Math.sin(t) * 0.18;
      const idleY = Math.cos(t * 0.8) * 0.14;

      cx += (tx + idleX - cx) * 0.09;
      cy += (ty + idleY - cy) * 0.09;

      const scrollShift = Math.min(28, window.scrollY * 0.08);
      overlay.style.transform =
        'translate3d(' + (cx * 8).toFixed(2) + 'px,' + (cy * 5 - scrollShift * 0.35).toFixed(2) + 'px,22px)' +
        ' rotateY(' + (cx * 3.6).toFixed(2) + 'deg)' +
        ' rotateX(' + (-cy * 2.8).toFixed(2) + 'deg) scale(1.015)';

      const mx = 50 + cx * 28;
      const my = 40 + cy * 24;
      const sheen = -85 + ((t * 28) % 210);
      overlay.style.setProperty('--mx', mx.toFixed(1) + '%');
      overlay.style.setProperty('--my', my.toFixed(1) + '%');
      overlay.style.setProperty('--sheen', sheen.toFixed(1) + '%');

      raf = requestAnimationFrame(tick);
    }

    window.addEventListener('pointermove', (e) => {
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      tx = (e.clientX / w - 0.5) * 2;
      ty = Math.max(-1, Math.min(1, (e.clientY / h - 0.2) * 2));
    }, { passive: true });

    raf = requestAnimationFrame(tick);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountTop4d);
  } else {
    mountTop4d();
  }
})();
</script>
`;

if (html.includes('</body>')) {
  html = html.replace('</body>', block + '\n</body>');
} else {
  html += block;
}

fs.writeFileSync(idxPath, html, 'utf8');
console.log('OK: Promoted 5.png to top 4D live banner');
