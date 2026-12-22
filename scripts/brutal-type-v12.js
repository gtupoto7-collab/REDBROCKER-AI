const fs = require('fs');
const path = require('path');

const files = ['index.html', 'public/index.html'].filter((f) => fs.existsSync(f));
if (!files.length) {
  console.error('No index.html found');
  process.exit(1);
}

const fontLink = `<link id="rb-brutal-fonts-v12" rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Russo+One&family=Unbounded:wght@700;900&family=Montserrat:wght@600;800&display=swap">`;

const cssBlock = `<style id="rb-brutal-type-v12-css">
  .hero-content {
    max-width: 1080px !important;
  }

  .rb-broker-hero-tag,
  .rb-4k-pill {
    font-family: 'Montserrat', 'Arial Black', sans-serif !important;
    font-weight: 800 !important;
    letter-spacing: 0.14em !important;
    text-transform: uppercase !important;
    background: rgba(5, 8, 17, 0.88) !important;
    border-color: rgba(255, 209, 102, 0.85) !important;
    box-shadow: 0 6px 24px rgba(0, 0, 0, 0.75) !important;
  }

  .hero-content h1,
  .hero h1 {
    font-family: 'Russo One', 'Unbounded', 'Impact', 'Arial Black', sans-serif !important;
    font-size: clamp(2.35rem, 5.4vw, 4.9rem) !important;
    line-height: 0.96 !important;
    letter-spacing: 0.02em !important;
    text-transform: uppercase !important;
    max-width: 18ch !important;
    margin: 0.18em 0 0.22em !important;
    background: linear-gradient(180deg, #fff8dc 0%, #ffd166 48%, #e59819 100%);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent !important;
    -webkit-text-stroke: 1.5px rgba(5, 8, 17, 0.92);
    filter: drop-shadow(0 10px 28px rgba(0, 0, 0, 0.95)) drop-shadow(0 0 26px rgba(255, 190, 55, 0.35));
  }

  .hero-content p,
  .hero-content .hero-sub,
  .hero-content .lead {
    font-family: 'Montserrat', sans-serif !important;
    font-weight: 700 !important;
    font-size: clamp(0.95rem, 1.5vw, 1.2rem) !important;
    color: #f8fafc !important;
    text-shadow: 0 4px 18px rgba(0, 0, 0, 0.95) !important;
    max-width: 58ch !important;
  }

  header .brand,
  header nav a,
  .rb-v9-bar .btn {
    font-family: 'Montserrat', 'Arial Black', sans-serif !important;
    font-weight: 800 !important;
  }

  .rb-hero-stamp-row {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-top: 14px;
  }

  .rb-hero-stamp {
    padding: 7px 14px;
    border-radius: 6px;
    background: linear-gradient(135deg, rgba(255, 59, 92, 0.92), rgba(15, 23, 42, 0.92));
    border: 1px solid rgba(255, 209, 102, 0.75);
    color: #fff8dc;
    font-family: 'Russo One', 'Arial Black', sans-serif;
    font-size: 12px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.65);
  }
</style>`;

const clientCode = String.raw`(function () {
  if (window.__rbBrutalTypeV12Ready) return;
  window.__rbBrutalTypeV12Ready = true;

  function addHeroStamps() {
    const content = document.querySelector(".hero-content");
    if (!content || document.getElementById("rbHeroStampRow")) return;
    const row = document.createElement("div");
    row.id = "rbHeroStampRow";
    row.className = "rb-hero-stamp-row";
    [
      "BULGARIA & WORLD",
      "VIP & FREE LISTINGS",
      "INSTANT MAP & VIDEO"
    ].forEach((t) => {
      const s = document.createElement("span");
      s.className = "rb-hero-stamp";
      s.textContent = t;
      row.appendChild(s);
    });
    content.appendChild(row);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", addHeroStamps);
  else addHeroStamps();
  setTimeout(addHeroStamps, 400);
})();`;

const jsBlock = `<script id="rb-brutal-type-v12-js">\n${clientCode}\n</script>`;

for (const file of files) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(file, path.join('backups', 'brutal-type-v12', `${path.basename(file)}-${stamp}.html`));
  let html = fs.readFileSync(file, 'utf8');
  html = html.replace(/<link[^>]*id=["']rb-brutal-fonts-v12["'][^>]*>\s*/gi, '');
  html = html.replace(/<style[^>]*id=["']rb-brutal-type-v12-css["'][^>]*>[\s\S]*?<\/style>\s*/gi, '');
  html = html.replace(/<script[^>]*id=["']rb-brutal-type-v12-js["'][^>]*>[\s\S]*?<\/script>\s*/gi, '');
  html = html.includes('</head>') ? html.replace('</head>', `${fontLink}\n${cssBlock}\n</head>`) : `${fontLink}\n${cssBlock}\n${html}`;
  html = html.includes('</body>') ? html.replace('</body>', `${jsBlock}\n</body>`) : `${html}\n${jsBlock}`;
  fs.writeFileSync(file, html, 'utf8');
  console.log('Applied brutal typography v12 to', file);
}
