const fs = require('fs');
const path = require('path');

const files = ['index.html', 'public/index.html'].filter((f) => fs.existsSync(f));
if (!files.length) {
  console.error('No index.html found');
  process.exit(1);
}

const cssBlock = `<style id="rb-hero-rotator-v18-css">
  .rb-hero-stage-v18 {
    position: relative;
    overflow: hidden;
    border-radius: 18px;
    border: 1.5px solid rgba(255, 209, 102, 0.55);
    box-shadow: 0 18px 44px rgba(0, 0, 0, 0.72);
  }
  .rb-hero-layer-v18 {
    position: absolute;
    inset: 0;
    background-size: cover;
    background-position: center;
    opacity: 0;
    transform: scale(1.04);
    transition: opacity 1.1s ease, transform 7s ease;
    pointer-events: none;
    z-index: 0;
  }
  .rb-hero-layer-v18.is-active {
    opacity: 0.92;
    transform: scale(1);
  }
  .rb-hero-hud-v18 {
    position: absolute;
    right: 14px;
    bottom: 14px;
    z-index: 4;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 6px 10px;
    border-radius: 999px;
    background: rgba(6, 10, 19, 0.86);
    border: 1px solid rgba(255, 209, 102, 0.65);
    color: #ffd166;
    font-family: 'Unbounded', 'Russo One', sans-serif;
    font-size: 11px;
    font-weight: 800;
  }
  .rb-hero-hud-v18 button {
    border: 1px solid rgba(255, 255, 255, 0.25);
    background: rgba(255, 42, 85, 0.9);
    color: #fff;
    border-radius: 999px;
    padding: 3px 9px;
    font-size: 10px;
    font-weight: 800;
    cursor: pointer;
  }
</style>`;

const clientCode = `(function () {
  if (window.__rbHeroRotatorV18Ready) return;
  window.__rbHeroRotatorV18Ready = true;

  var ROTATE_MS = 120000; // 2 minuti
  var SCENES = [
    { tag: "01/10 • VILLA NOIR", c1: "#1b0b2e", c2: "#7a0c2e", c3: "#ffd166" },
    { tag: "02/10 • CYBER PENTHOUSE", c1: "#071a2f", c2: "#0e7490", c3: "#22d3ee" },
    { tag: "03/10 • RED WOLF CITADEL", c1: "#26050c", c2: "#9f1239", c3: "#fb7185" },
    { tag: "04/10 • ALPINE CHALET", c1: "#0f172a", c2: "#1d4ed8", c3: "#93c5fd" },
    { tag: "05/10 • DUBAI SKYLINE", c1: "#1c1206", c2: "#b45309", c3: "#fde68a" },
    { tag: "06/10 • NEON MARINA", c1: "#081f24", c2: "#047857", c3: "#34d399" },
    { tag: "07/10 • OBSIDIAN LOFT", c1: "#141024", c2: "#6d28d9", c3: "#ddd6fe" },
    { tag: "08/10 • SOLAR ESTATE", c1: "#2a0c06", c2: "#ea580c", c3: "#fed7aa" },
    { tag: "09/10 • ARCTIC GLASS", c1: "#09192b", c2: "#0284c7", c3: "#bae6fd" },
    { tag: "10/10 • GLOBAL HQ", c1: "#12071d", c2: "#be185d", c3: "#f9a8d4" }
  ];

  function makeSceneSvg(s, idx) {
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 680">' +
      '<defs><linearGradient id="g' + idx + '" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="' + s.c1 + '"/>' +
      '<stop offset="55%" stop-color="' + s.c2 + '"/>' +
      '<stop offset="100%" stop-color="#050811"/>' +
      '</linearGradient></defs>' +
      '<rect width="1600" height="680" fill="url(#g' + idx + ')"/>' +
      '<circle cx="1260" cy="170" r="240" fill="' + s.c3 + '" opacity="0.14"/>' +
      '<polygon points="0,680 420,270 860,520 1320,210 1600,410 1600,680" fill="#050811" opacity="0.58"/>' +
      '<rect x="1120" y="150" width="260" height="390" rx="14" fill="#070d19" stroke="' + s.c3 + '" stroke-opacity="0.45" stroke-width="3"/>' +
      '<line x1="110" y1="560" x2="1490" y2="560" stroke="' + s.c3 + '" stroke-opacity="0.35" stroke-width="2"/>' +
      '</svg>';
    return "url(\"data:image/svg+xml;utf8," + encodeURIComponent(svg) + "\")";
  }

  function findHero() {
    var nodes = Array.prototype.slice.call(document.querySelectorAll("section, header + div, .hero, [class*='hero']"));
    return nodes.find(function (el) {
      if (el.closest("nav") || el.querySelectorAll("article").length > 3) return false;
      var h = el.getBoundingClientRect().height;
      return h >= 220 && h <= 760;
    });
  }

  function initRotator() {
    var hero = findHero();
    if (!hero || hero.getAttribute("data-rb-hero-v18")) return;
    hero.setAttribute("data-rb-hero-v18", "1");
    hero.classList.add("rb-hero-stage-v18");

    var layers = SCENES.map(function (scene, idx) {
      var layer = document.createElement("div");
      layer.className = "rb-hero-layer-v18" + (idx === 0 ? " is-active" : "");
      layer.style.backgroundImage = makeSceneSvg(scene, idx);
      hero.prepend(layer);
      return layer;
    });

    var hud = document.createElement("div");
    hud.className = "rb-hero-hud-v18";
    hud.innerHTML = '<span id="rbHeroSceneLabel">' + SCENES[0].tag + '</span><button type="button" id="rbHeroNextBtn">NEXT</button>';
    hero.appendChild(hud);

    var current = 0;
    function show(nextIdx) {
      current = (nextIdx + layers.length) % layers.length;
      layers.forEach(function (l, i) { l.classList.toggle("is-active", i === current); });
      var lbl = document.getElementById("rbHeroSceneLabel");
      if (lbl) lbl.textContent = SCENES[current].tag;
    }

    document.getElementById("rbHeroNextBtn").addEventListener("click", function (e) {
      e.stopPropagation();
      show(current + 1);
    });

    setInterval(function () { show(current + 1); }, ROTATE_MS);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initRotator);
  else initRotator();
  setTimeout(initRotator, 500);
})();`;

const jsBlock = `<script id="rb-hero-rotator-v18-js">\n${clientCode}\n</script>`;

for (const file of files) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(file, path.join('backups', 'hero-rotator-v18', `${path.basename(file)}-${stamp}.html`));
  let html = fs.readFileSync(file, 'utf8');
  html = html.replace(/<style[^>]*id=["']rb-hero-rotator-v18-css["'][^>]*>[\s\S]*?<\/style>\s*/gi, '');
  html = html.replace(/<script[^>]*id=["']rb-hero-rotator-v18-js["'][^>]*>[\s\S]*?<\/script>\s*/gi, '');
  html = html.includes('</head>') ? html.replace('</head>', `${cssBlock}\n</head>`) : `${cssBlock}\n${html}`;
  html = html.includes('</body>') ? html.replace('</body>', `${jsBlock}\n</body>`) : `${html}\n${jsBlock}`;
  fs.writeFileSync(file, html, 'utf8');
  console.log('Injected 10-scene hero rotator v18 in', file);
}
