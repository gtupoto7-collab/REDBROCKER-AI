const fs = require('fs');
const p = 'public/obyavi.html';
if (!fs.existsSync(p)) process.exit(0);

let html = fs.readFileSync(p, 'utf8');

const style3d = `
<style id="rb-3d-rentals-css">
  .rb-3d-shell {
    max-width: 1120px;
    margin: 18px auto;
    padding: 20px;
    border-radius: 20px;
    background: radial-gradient(circle at 15% 15%, rgba(251, 191, 36, 0.22), transparent 45%),
                radial-gradient(circle at 85% 20%, rgba(56, 189, 248, 0.22), transparent 45%),
                linear-gradient(145deg, #0b1120 0%, #111827 55%, #1e1b4b 100%);
    color: #f8fafc;
    border: 1px solid rgba(251, 191, 36, 0.35);
    box-shadow: 0 24px 60px rgba(2, 6, 23, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.16);
    perspective: 1200px;
  }
  .rb-3d-shell h2, .rb-3d-shell h3 { color: #fef08a; margin-top: 0; }
  .rb-3d-shell input, .rb-3d-shell select {
    background: rgba(15, 23, 42, 0.85);
    color: #f8fafc;
    border: 1px solid rgba(148, 163, 184, 0.45);
    border-radius: 10px;
    padding: 9px 12px;
  }
  .rb-3d-card {
    transform-style: preserve-3d;
    transition: transform 0.22s ease, box-shadow 0.22s ease, border-color 0.22s ease;
    border-radius: 16px;
    padding: 14px;
    background: linear-gradient(160deg, rgba(30, 41, 59, 0.92), rgba(15, 23, 42, 0.96));
    border: 1px solid rgba(251, 191, 36, 0.32);
    box-shadow: 0 14px 32px rgba(2, 6, 23, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.14);
  }
  .rb-3d-card:hover {
    transform: translateY(-6px) rotateX(2.5deg) rotateY(-2.5deg);
    border-color: #fbbf24;
    box-shadow: 0 24px 48px rgba(251, 191, 36, 0.18), 0 16px 34px rgba(2, 6, 23, 0.65);
  }
  .rb-badge-mode {
    display: inline-block;
    padding: 3px 9px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.04em;
    background: linear-gradient(90deg, #f59e0b, #ec4899, #38bdf8);
    color: #090d16;
  }
</style>`;

if (!html.includes('id="rb-3d-rentals-css"')) {
  html = html.includes('</head>') ? html.replace('</head>', style3d + '\n</head>') : style3d + html;
}

// Dobavqme "otdavane_naem" i "vzimane_naem" kum select-a v #rbObyaviForm
html = html.replace(
  '<select name="type"><option value="prodajba">prodajba</option><option value="naem">naem</option></select>',
  '<select name="type">' +
    '<option value="prodajba">prodajba</option>' +
    '<option value="naem">naem</option>' +
    '<option value="otdavane_naem">otdavane pod naem</option>' +
    '<option value="vzimane_naem">vzimane pod naem</option>' +
  '</select>'
);

// Cveten 3D stil kum upload box-a i dolnata media sekciya
html = html.replace('id="rbObyaviUploadBox" style="', 'id="rbObyaviUploadBox" class="rb-3d-shell" style="');
html = html.replace('id="rbBottomMediaListings" style="', 'id="rbBottomMediaListings" class="rb-3d-shell" style="');

// Interaktiven 3D tilt na kartite v #rbBottomMediaGrid
const tiltJs = `
<script id="rb-3d-tilt-js">
(function () {
  function applyTilt() {
    document.querySelectorAll('#rbBottomMediaGrid article').forEach((card) => {
      card.classList.add('rb-3d-card');
      if (card.dataset.tiltBound) return;
      card.dataset.tiltBound = '1';
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = 'translateY(-6px) rotateX(' + (-py * 8).toFixed(2) + 'deg) rotateY(' + (px * 8).toFixed(2) + 'deg)';
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }
  const obs = new MutationObserver(applyTilt);
  obs.observe(document.body, { childList: true, subtree: true });
  applyTilt();
})();
</script>`;

if (!html.includes('id="rb-3d-tilt-js"')) {
  html = html.includes('</body>') ? html.replace('</body>', tiltJs + '\n</body>') : html + tiltJs;
}

fs.writeFileSync(p, html, 'utf8');
console.log('OK: Added otdavane/vzimane pod naem and 3D colorful styling to public/obyavi.html');
