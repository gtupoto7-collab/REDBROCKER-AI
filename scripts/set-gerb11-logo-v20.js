const fs = require('fs');
const path = require('path');

const files = ['index.html', 'public/index.html'].filter((f) => fs.existsSync(f));
if (!files.length) {
  console.error('No index.html found');
  process.exit(1);
}

const assetCandidates = ['png', 'jpg', 'jpeg', 'webp', 'svg']
  .map((ext) => `assets/gerb11-logo.${ext}`)
  .filter((rel) => fs.existsSync(path.join('public', rel)));

const logoSrc = assetCandidates[0] ? `/${assetCandidates[0]}` : '/assets/red-wolf-emblem.svg';

const cssBlock = `<style id="rb-gerb11-logo-v20-css">
  .rb-gerb11-logo-wrap {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    margin-right: 10px;
    vertical-align: middle;
  }
  .rb-gerb11-logo-img {
    height: 46px;
    width: auto;
    max-width: 92px;
    object-fit: contain;
    border-radius: 10px;
    border: 1.5px solid rgba(255, 209, 102, 0.8);
    background: rgba(7, 11, 20, 0.9);
    padding: 3px;
    box-shadow: 0 0 18px rgba(255, 42, 85, 0.45);
  }
</style>`;

const clientCode = `(function () {
  if (window.__rbGerb11LogoV20Ready) return;
  window.__rbGerb11LogoV20Ready = true;

  var LOGO_SRC = ${JSON.stringify(logoSrc)};
  var FALLBACK_SRC = "/assets/red-wolf-emblem.svg";

  function applyGerb11Logo() {
    var header = document.querySelector("header");
    if (!header) return;

    var brand = header.querySelector(".brand, .logo, [class*='brand']") || header;
    var existing = document.getElementById("rbGerb11LogoWrap");
    if (!existing) {
      existing = document.createElement("span");
      existing.id = "rbGerb11LogoWrap";
      existing.className = "rb-gerb11-logo-wrap";
      var img = document.createElement("img");
      img.id = "rbGerb11LogoImg";
      img.className = "rb-gerb11-logo-img";
      img.alt = "GERB11 Logo";
      img.src = LOGO_SRC + "?v=20";
      img.onerror = function () {
        if (img.src.indexOf(FALLBACK_SRC) === -1) img.src = FALLBACK_SRC;
      };
      existing.appendChild(img);
      brand.prepend(existing);
    }

    // Ако вече има лого/иконка в хедъра, обновяваме и него
    header.querySelectorAll("img").forEach(function (el) {
      if (el.id === "rbGerb11LogoImg") return;
      if (el.closest(".rb-wolf-badge") || (el.alt && /logo|brand|red/i.test(el.alt))) {
        el.src = LOGO_SRC + "?v=20";
      }
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", applyGerb11Logo);
  else applyGerb11Logo();
  setTimeout(applyGerb11Logo, 350);
  setTimeout(applyGerb11Logo, 1200);
})();`;

const jsBlock = `<script id="rb-gerb11-logo-v20-js">\n${clientCode}\n</script>`;

for (const file of files) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(file, path.join('backups', 'gerb11-logo-v20', `${path.basename(file)}-${stamp}.html`));
  let html = fs.readFileSync(file, 'utf8');
  html = html.replace(/<style[^>]*id=["']rb-gerb11-logo-v20-css["'][^>]*>[\s\S]*?<\/style>\s*/gi, '');
  html = html.replace(/<script[^>]*id=["']rb-gerb11-logo-v20-js["'][^>]*>[\s\S]*?<\/script>\s*/gi, '');
  html = html.includes('</head>') ? html.replace('</head>', `${cssBlock}\n</head>`) : `${cssBlock}\n${html}`;
  html = html.includes('</body>') ? html.replace('</body>', `${jsBlock}\n</body>`) : `${html}\n${jsBlock}`;
  fs.writeFileSync(file, html, 'utf8');
  console.log('Injected GERB11 logo in', file, 'using', logoSrc);
}
