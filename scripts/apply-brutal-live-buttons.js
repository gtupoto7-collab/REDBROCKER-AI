const fs = require('fs');
const path = require('path');

const targets = [
  'public/index.html',
  'public/index-pro.html',
  'public/obyavi.html'
];

const block = `
<style id="rb-brutal-live-buttons-css">
  @keyframes rbPulseGlow {
    0%, 100% {
      box-shadow: 0 0 14px rgba(255, 23, 56, 0.35), 0 8px 22px rgba(0, 0, 0, 0.65);
    }
    50% {
      box-shadow: 0 0 24px rgba(255, 23, 56, 0.62), 0 0 12px rgba(255, 211, 107, 0.25), 0 10px 26px rgba(0, 0, 0, 0.75);
    }
  }

  .rb-free-bg-host button,
  .rb-free-bg-host .btn,
  .rb-free-bg-host input[type="file"]::file-selector-button,
  .rb-brutal-btn {
    position: relative;
    overflow: hidden;
    border-radius: 12px !important;
    font-weight: 800 !important;
    letter-spacing: 0.02em;
    cursor: pointer;
    transform-style: preserve-3d;
    transition: transform 0.16s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.2s ease, border-color 0.2s ease !important;
  }

  .rb-free-bg-host button,
  .rb-free-bg-host input[type="file"]::file-selector-button {
    color: #fff !important;
    border: 1px solid rgba(255, 23, 56, 0.72) !important;
    background: linear-gradient(135deg, #b80d28 0%, #ff1738 55%, #6e0819 100%) !important;
    animation: rbPulseGlow 3.2s ease-in-out infinite;
  }

  .rb-free-bg-host button:nth-of-type(2),
  .rb-free-bg-host a[href*="obyavi"].btn {
    border-color: rgba(255, 211, 107, 0.72) !important;
    background: linear-gradient(135deg, #1b2236 0%, #2c1320 55%, #111624 100%) !important;
  }

  .rb-free-bg-host button::after,
  .rb-brutal-btn::after {
    content: '';
    position: absolute;
    inset: 0;
    pointer-events: none;
    background: linear-gradient(115deg, transparent 30%, rgba(255, 255, 255, 0.28) 50%, transparent 70%);
    transform: translateX(-140%);
    transition: transform 0.55s ease;
  }

  .rb-free-bg-host button:hover,
  .rb-free-bg-host input[type="file"]::file-selector-button:hover,
  .rb-brutal-btn:hover {
    transform: translateY(-2px) scale(1.03);
    border-color: #ffd36b !important;
    box-shadow: 0 0 26px rgba(255, 23, 56, 0.78), 0 0 14px rgba(255, 211, 107, 0.42) !important;
  }

  .rb-free-bg-host button:hover::after,
  .rb-brutal-btn:hover::after {
    transform: translateX(140%);
  }

  .rb-free-bg-host button:active,
  .rb-brutal-btn:active {
    transform: translateY(1px) scale(0.98) !important;
  }

  @media (prefers-reduced-motion: reduce) {
    .rb-free-bg-host button,
    .rb-brutal-btn {
      animation: none !important;
      transition: none !important;
    }
    .rb-free-bg-host button::after,
    .rb-brutal-btn::after {
      display: none !important;
    }
  }
</style>

<script id="rb-brutal-live-buttons-js">
(function () {
  function wireBrutalButtons() {
    const host = document.querySelector('.rb-free-bg-host') || document.body;
    const buttons = host.querySelectorAll('button');
    buttons.forEach((btn) => {
      if (btn.dataset.rbTiltWired) return;
      btn.dataset.rbTiltWired = '1';
      btn.classList.add('rb-brutal-btn');

      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        if (!r.width || !r.height) return;
        const dx = (e.clientX - r.left) / r.width - 0.5;
        const dy = (e.clientY - r.top) / r.height - 0.5;
        btn.style.transform =
          'perspective(500px) rotateX(' + (-dy * 12).toFixed(1) + 'deg) rotateY(' + (dx * 14).toFixed(1) + 'deg) translateY(-2px)';
      });

      btn.addEventListener('pointerleave', () => {
        btn.style.transform = '';
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', wireBrutalButtons);
  } else {
    wireBrutalButtons();
  }
})();
</script>
`;

for (const rel of targets) {
  if (!fs.existsSync(rel)) continue;
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(rel, path.join('backups', 'brutal-buttons', `${path.basename(rel)}-${stamp}.html`));

  let html = fs.readFileSync(rel, 'utf8');
  html = html
    .replace(/<style id="rb-brutal-live-buttons-css">[\s\S]*?<\/style>\s*/gi, '')
    .replace(/<script id="rb-brutal-live-buttons-js">[\s\S]*?<\/script>\s*/gi, '');

  if (html.includes('</body>')) {
    html = html.replace('</body>', block + '\n</body>');
  } else {
    html += block;
  }
  fs.writeFileSync(rel, html, 'utf8');
  console.log('Applied brutal live buttons:', rel);
}
