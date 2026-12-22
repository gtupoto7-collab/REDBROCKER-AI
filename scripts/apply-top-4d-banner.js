const fs = require('fs');
const path = require('path');

const idxPath = path.join('public', 'index.html');
if (!fs.existsSync(idxPath)) {
  console.error('Lipsva public/index.html');
  process.exit(1);
}

const stamp = new Date().toISOString().replace(/[:.]/g, '-');
fs.copyFileSync(idxPath, path.join('backups', 'top-4d', `index-${stamp}.html`));

let html = fs.readFileSync(idxPath, 'utf8');

const block = `
<style id="rb-top-4d-layer-css">
  #rbTop4dStage {
    position: relative;
    max-width: 1536px;
    margin: 8px auto 0;
    padding: 0 14px;
    perspective: 1200px;
  }
  #rbTop4dOverlay {
    position: relative;
    width: 100%;
    min-height: 158px;
    max-height: 235px;
    aspect-ratio: 800 / 247;
    border-radius: 20px;
    overflow: hidden;
    pointer-events: none;
    z-index: 25;
    transform-style: preserve-3d;
    will-change: transform;
    transition: transform 0.28s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.3s ease;
    border: 1px solid rgba(255, 23, 56, 0.55);
    box-shadow: 0 18px 46px rgba(0, 0, 0, 0.72), 0 0 32px rgba(255, 23, 56, 0.26);
    background:
      linear-gradient(180deg, rgba(6, 7, 12, 0.14) 0%, rgba(6, 7, 12, 0.65) 100%),
      url('/assets/5.png') center/cover no-repeat,
      url('/assets/5.jpg') center/cover no-repeat;
  }
  #rbTop4dOverlay::after {
    content: '';
    position: absolute;
    inset: -20%;
    background: radial-gradient(circle at var(--mx, 50%) var(--my, 35%), rgba(255, 211, 107, 0.22), rgba(255, 23, 56, 0.14) 38%, transparent 70%);
    mix-blend-mode: screen;
  }
  @media (prefers-reduced-motion: reduce) {
    #rbTop4dOverlay { transform: none !important; transition: none !important; }
  }
</style>

<script id="rb-top-4d-layer-js">
(function () {
  function mount4dTopLayer() {
    if (document.getElementById('rbTop4dStage')) return;
    const stage = document.createElement('div');
    stage.id = 'rbTop4dStage';
    stage.setAttribute('aria-hidden', 'true');
    stage.innerHTML = '<div id="rbTop4dOverlay"></div>';

    const main = document.querySelector('main');
    if (main) main.prepend(stage);
    else document.body.prepend(stage);

    const overlay = document.getElementById('rbTop4dOverlay');
    if (!overlay || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let rafId = 0;
    let targetX = 0, targetY = 0, mx = 50, my = 35;

    function render() {
      overlay.style.transform =
        'translate3d(' + (targetX * 6).toFixed(2) + 'px,' + (targetY * 4).toFixed(2) + 'px,18px)' +
        ' rotateY(' + (targetX * 3.2).toFixed(2) + 'deg)' +
        ' rotateX(' + (-targetY * 2.6).toFixed(2) + 'deg)';
      overlay.style.setProperty('--mx', mx.toFixed(1) + '%');
      overlay.style.setProperty('--my', my.toFixed(1) + '%');
      rafId = 0;
    }

    window.addEventListener('pointermove', (e) => {
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      targetX = (e.clientX / w - 0.5) * 2;
      targetY = Math.max(-1, Math.min(1, (e.clientY / h - 0.25) * 2));
      mx = (e.clientX / w) * 100;
      my = (e.clientY / h) * 100;
      if (!rafId) rafId = requestAnimationFrame(render);
    }, { passive: true });

    window.addEventListener('scroll', () => {
      const y = Math.min(60, window.scrollY * 0.14);
      overlay.style.boxShadow =
        '0 ' + (18 + y * 0.4).toFixed(0) + 'px 46px rgba(0,0,0,0.78), 0 0 34px rgba(255,23,56,0.32)';
    }, { passive: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount4dTopLayer);
  } else {
    mount4dTopLayer();
  }
})();
</script>
`;

if (!html.includes('rb-top-4d-layer-css') && html.includes('</body>')) {
  html = html.replace('</body>', block + '\n</body>');
  fs.writeFileSync(idxPath, html, 'utf8');
  console.log('OK: Added 4D top layer using /assets/5.png');
}
