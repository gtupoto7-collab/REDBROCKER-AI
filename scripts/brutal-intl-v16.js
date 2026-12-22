const fs = require('fs');
const path = require('path');

const files = ['index.html', 'public/index.html'].filter((f) => fs.existsSync(f));
if (!files.length) {
  console.error('No index.html found');
  process.exit(1);
}

const fontLink = `<link id="rb-brutal-fonts-v16" rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Rubik+Glitch&family=Russo+One&family=Syne:wght@700;800&family=Unbounded:wght@700;900&display=swap">`;

const cssBlock = `<style id="rb-brutal-intl-v16-css">
  .rb-intl-strip {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    margin: 12px 0 16px;
    padding: 12px 16px;
    border-radius: 14px;
    background: linear-gradient(90deg, #1b0b2e 0%, #5a0b24 38%, #0c2d48 75%, #111827 100%);
    border: 1px solid rgba(255, 209, 102, 0.75);
    box-shadow: 0 10px 28px rgba(0, 0, 0, 0.65), 0 0 24px rgba(255, 59, 92, 0.25);
  }
  .rb-intl-title {
    font-family: 'Rubik Glitch', 'Unbounded', 'Russo One', sans-serif;
    font-size: clamp(16px, 2.2vw, 24px);
    letter-spacing: 0.05em;
    background: linear-gradient(90deg, #ff3b5c, #ffd166, #22d3ee, #a855f7);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
    text-transform: uppercase;
  }
  .rb-intl-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .rb-intl-tag {
    font-family: 'Syne', 'Russo One', sans-serif;
    font-weight: 800;
    font-size: 11px;
    padding: 4px 10px;
    border-radius: 999px;
    color: #060911;
    background: #ffd166;
    text-transform: uppercase;
  }
  .rb-intl-tag:nth-child(2) { background: #22d3ee; }
  .rb-intl-tag:nth-child(3) { background: #ff4d6d; color: #fff; }
  .rb-intl-tag:nth-child(4) { background: #c084fc; }

  #listingsGrid .card,
  #listingsGrid .listing-card,
  .listings-grid .card,
  .listings-grid .listing-card,
  .rb-listing-card,
  .listing-item {
    border-radius: 16px !important;
    background:
      radial-gradient(circle at top right, rgba(34, 211, 238, 0.14), transparent 45%),
      linear-gradient(165deg, rgba(14, 19, 36, 0.98), rgba(6, 9, 18, 0.99)) !important;
    border: 1.5px solid rgba(255, 209, 102, 0.55) !important;
    box-shadow: 0 12px 30px rgba(0, 0, 0, 0.72) !important;
  }

  #listingsGrid .card h3,
  #listingsGrid .listing-card h3,
  .listings-grid .card h3,
  .listings-grid .listing-card h3,
  .rb-listing-title,
  .modal h2,
  .modal h3,
  [role="dialog"] h2,
  [role="dialog"] h3 {
    font-family: 'Unbounded', 'Russo One', sans-serif !important;
    font-weight: 900 !important;
    font-size: clamp(16px, 1.5vw, 22px) !important;
    line-height: 1.2 !important;
    letter-spacing: 0.02em !important;
    background: linear-gradient(90deg, #fff8dc 0%, #ffd166 48%, #38bdf8 100%);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent !important;
    text-shadow: 0 6px 22px rgba(0, 0, 0, 0.65);
  }

  .rb-price-pop {
    font-family: 'Syne', 'Unbounded', sans-serif !important;
    font-weight: 800 !important;
    font-size: 16px !important;
    color: #34d399 !important;
    letter-spacing: 0.03em;
  }

  #listingsGrid .card button,
  #listingsGrid .card a.btn,
  .listings-grid .card button,
  .listings-grid .listing-card button,
  .rb-listing-card button,
  .listing-item button {
    font-family: 'Russo One', 'Unbounded', sans-serif !important;
    font-size: 13px !important;
    letter-spacing: 0.06em !important;
    text-transform: uppercase !important;
    border-radius: 11px !important;
    border: 1.5px solid #ffd166 !important;
    background: linear-gradient(135deg, #ff2a55 0%, #b91c1c 45%, #f59e0b 100%) !important;
    color: #ffffff !important;
    text-shadow: 0 2px 6px rgba(0, 0, 0, 0.85);
    box-shadow: 0 8px 20px rgba(255, 42, 85, 0.35) !important;
  }

  #listingsGrid .card button:hover,
  .listings-grid .card button:hover,
  .rb-listing-card button:hover {
    transform: translateY(-2px) scale(1.01);
    background: linear-gradient(135deg, #22d3ee 0%, #ffd166 100%) !important;
    color: #060911 !important;
    text-shadow: none;
  }
</style>`;

const clientCode = `(function () {
  if (window.__rbBrutalIntlV16Ready) return;
  window.__rbBrutalIntlV16Ready = true;

  function mountIntlBanner() {
    var grid = document.querySelector("#listingsGrid, .listings-grid");
    if (!grid || !grid.parentNode || document.getElementById("rbIntlStripV16")) return;
    var strip = document.createElement("div");
    strip.id = "rbIntlStripV16";
    strip.className = "rb-intl-strip";
    strip.innerHTML =
      '<div class="rb-intl-title">REDBROCKER GLOBAL • EU / BG / MENA</div>' +
      '<div class="rb-intl-tags">' +
        '<span class="rb-intl-tag">BG • SOFIA</span>' +
        '<span class="rb-intl-tag">EUR • PAYPAL</span>' +
        '<span class="rb-intl-tag">TON • KEEPER</span>' +
        '<span class="rb-intl-tag">VIP • 4K</span>' +
      '</div>';
    grid.parentNode.insertBefore(strip, grid);
  }

  function highlightPrices() {
    var cards = document.querySelectorAll("#listingsGrid .card, .listings-grid .card, .listing-card, .modal, [role='dialog']");
    cards.forEach(function (el) {
      el.querySelectorAll("p, div, span, strong").forEach(function (node) {
        if (node.children.length === 0 && /€|EUR|m²|м²/i.test(node.textContent || "")) {
          node.classList.add("rb-price-pop");
        }
      });
    });
  }

  function run() {
    mountIntlBanner();
    highlightPrices();
  }

  var obs = new MutationObserver(run);
  if (document.documentElement) obs.observe(document.documentElement, { childList: true, subtree: true });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
  setTimeout(run, 400);
})();`;

const jsBlock = `<script id="rb-brutal-intl-v16-js">\n${clientCode}\n</script>`;

for (const file of files) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(file, path.join('backups', 'brutal-intl-v16', `${path.basename(file)}-${stamp}.html`));
  let html = fs.readFileSync(file, 'utf8');
  html = html.replace(/<link[^>]*id=["']rb-brutal-fonts-v16["'][^>]*>\s*/gi, '');
  html = html.replace(/<style[^>]*id=["']rb-brutal-intl-v16-css["'][^>]*>[\s\S]*?<\/style>\s*/gi, '');
  html = html.replace(/<script[^>]*id=["']rb-brutal-intl-v16-js["'][^>]*>[\s\S]*?<\/script>\s*/gi, '');
  const headInject = `${fontLink}\n${cssBlock}`;
  html = html.includes('</head>') ? html.replace('</head>', `${headInject}\n</head>`) : `${headInject}\n${html}`;
  html = html.includes('</body>') ? html.replace('</body>', `${jsBlock}\n</body>`) : `${html}\n${jsBlock}`;
  fs.writeFileSync(file, html, 'utf8');
  console.log('Injected brutal intl v16 in', file);
}
