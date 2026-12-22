const fs = require('fs');
const path = require('path');

const files = ['index.html', 'public/index.html'].filter((f) => fs.existsSync(f));
if (!files.length) {
  console.error('No index.html found');
  process.exit(1);
}

const fontLink = `<link id="rb-brutal-fonts-v17" rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Rubik+Glitch&family=Russo+One&family=Syne:wght@700;800&family=Unbounded:wght@700;900&display=swap">`;

const cssBlock = `<style id="rb-brutal-intl-v17-css">
  html body .rb-intl-strip-v17 {
    display: flex !important;
    flex-wrap: wrap !important;
    align-items: center !important;
    justify-content: space-between !important;
    gap: 12px !important;
    margin: 14px 0 18px !important;
    padding: 14px 18px !important;
    border-radius: 16px !important;
    background: linear-gradient(95deg, #24083b 0%, #7a0c2e 42%, #083b5c 78%, #090d16 100%) !important;
    border: 2px solid #ffd166 !important;
    box-shadow: 0 14px 36px rgba(0, 0, 0, 0.8), 0 0 28px rgba(255, 42, 85, 0.35) !important;
  }
  html body .rb-intl-title-v17 {
    font-family: 'Rubik Glitch', 'Unbounded', 'Russo One', sans-serif !important;
    font-size: clamp(18px, 2.4vw, 28px) !important;
    line-height: 1.15 !important;
    letter-spacing: 0.06em !important;
    color: #ffd166 !important;
    text-shadow: 0 0 18px rgba(255, 59, 92, 0.85), 3px 3px 0 #05070e !important;
    text-transform: uppercase !important;
  }
  html body .rb-intl-pills-v17 {
    display: flex !important;
    flex-wrap: wrap !important;
    gap: 8px !important;
  }
  html body .rb-intl-pill-v17 {
    font-family: 'Unbounded', 'Russo One', sans-serif !important;
    font-weight: 900 !important;
    font-size: 12px !important;
    padding: 6px 12px !important;
    border-radius: 999px !important;
    background: #ffd166 !important;
    color: #05070e !important;
    border: 1px solid #fff8dc !important;
  }
  html body .rb-intl-pill-v17:nth-child(2) { background: #22d3ee !important; }
  html body .rb-intl-pill-v17:nth-child(3) { background: #ff2a55 !important; color: #fff !important; }
  html body .rb-intl-pill-v17:nth-child(4) { background: #c084fc !important; color: #05070e !important; }

  html body [data-rb-card-v17="1"],
  html body #listingsGrid > div,
  html body .listings-grid > div,
  html body .grid > article,
  html body .cards > article {
    border-radius: 18px !important;
    background:
      radial-gradient(circle at 90% 10%, rgba(34, 211, 238, 0.18), transparent 45%),
      linear-gradient(165deg, #121933 0%, #070a14 100%) !important;
    border: 2px solid rgba(255, 209, 102, 0.72) !important;
    box-shadow: 0 14px 34px rgba(0, 0, 0, 0.78) !important;
  }

  html body [data-rb-card-v17="1"] h1,
  html body [data-rb-card-v17="1"] h2,
  html body [data-rb-card-v17="1"] h3,
  html body [data-rb-card-v17="1"] h4,
  html body .modal h1,
  html body .modal h2,
  html body .modal h3,
  html body [role="dialog"] h1,
  html body [role="dialog"] h2,
  html body [role="dialog"] h3 {
    font-family: 'Unbounded', 'Russo One', sans-serif !important;
    font-weight: 900 !important;
    font-size: clamp(17px, 1.7vw, 25px) !important;
    line-height: 1.18 !important;
    color: #ffd166 !important;
    text-shadow: 0 0 16px rgba(255, 209, 102, 0.35), 2px 2px 0 #05070e !important;
  }

  html body .rb-price-v17 {
    font-family: 'Syne', 'Unbounded', sans-serif !important;
    font-weight: 800 !important;
    font-size: 16px !important;
    color: #34d399 !important;
    text-shadow: 0 0 12px rgba(52, 211, 153, 0.35) !important;
  }

  html body [data-rb-card-v17="1"] button,
  html body [data-rb-card-v17="1"] a[role="button"],
  html body [data-rb-card-v17="1"] .btn {
    font-family: 'Russo One', 'Unbounded', sans-serif !important;
    font-weight: 900 !important;
    font-size: 13px !important;
    letter-spacing: 0.07em !important;
    text-transform: uppercase !important;
    border-radius: 12px !important;
    border: 2px solid #ffd166 !important;
    background: linear-gradient(135deg, #ff2a55 0%, #9f1239 55%, #f59e0b 100%) !important;
    color: #ffffff !important;
    text-shadow: 0 2px 6px rgba(0, 0, 0, 0.9) !important;
    box-shadow: 0 8px 22px rgba(255, 42, 85, 0.4) !important;
  }

  html body [data-rb-card-v17="1"] button:hover,
  html body [data-rb-card-v17="1"] a[role="button"]:hover,
  html body [data-rb-card-v17="1"] .btn:hover {
    background: linear-gradient(135deg, #22d3ee 0%, #ffd166 100%) !important;
    color: #05070e !important;
    text-shadow: none !important;
    transform: translateY(-2px) !important;
  }
</style>`;

const clientCode = `(function () {
  if (window.__rbBrutalIntlV17Ready) return;
  window.__rbBrutalIntlV17Ready = true;

  function findListingsContainer() {
    var candidates = Array.prototype.slice.call(document.querySelectorAll("section, div, main"));
    return candidates.find(function (el) {
      if (el.closest(".modal, [role='dialog'], header, nav")) return false;
      var txt = el.textContent || "";
      var btns = el.querySelectorAll("button, a").length;
      return btns >= 4 && (txt.indexOf("Отвори в прозорец") >= 0 || txt.indexOf("€") >= 0) && el.children.length >= 3;
    }) || document.querySelector("#listingsGrid, .listings-grid");
  }

  function paintCards() {
    var container = findListingsContainer();
    if (container && container.parentNode && !document.getElementById("rbIntlStripV17")) {
      var strip = document.createElement("div");
      strip.id = "rbIntlStripV17";
      strip.className = "rb-intl-strip-v17";
      strip.innerHTML =
        '<div class="rb-intl-title-v17">REDBROCKER GLOBAL • EU / BG / MENA</div>' +
        '<div class="rb-intl-pills-v17">' +
          '<span class="rb-intl-pill-v17">BG • SOFIA</span>' +
          '<span class="rb-intl-pill-v17">EUR • PAYPAL</span>' +
          '<span class="rb-intl-pill-v17">TON • KEEPER</span>' +
          '<span class="rb-intl-pill-v17">VIP • 4K</span>' +
        '</div>';
      container.parentNode.insertBefore(strip, container);
    }

    var root = container || document;
    Array.prototype.slice.call(root.children || []).forEach(function (card) {
      if (card.id === "rbIntlStripV17") return;
      if (card.querySelector("button, a")) {
        card.setAttribute("data-rb-card-v17", "1");
      }
    });

    document.querySelectorAll("[data-rb-card-v17='1'], .modal, [role='dialog']").forEach(function (box) {
      box.querySelectorAll("p, div, span, strong, li").forEach(function (n) {
        if (n.children.length === 0 && /(€|EUR|м²|m²)/i.test(n.textContent || "")) {
          n.classList.add("rb-price-v17");
        }
      });
    });
  }

  var obs = new MutationObserver(paintCards);
  if (document.documentElement) obs.observe(document.documentElement, { childList: true, subtree: true });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", paintCards);
  else paintCards();
  setTimeout(paintCards, 400);
  setTimeout(paintCards, 1400);
})();`;

const jsBlock = `<script id="rb-brutal-intl-v17-js">\n${clientCode}\n</script>`;

for (const file of files) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(file, path.join('backups', 'brutal-intl-v17', `${path.basename(file)}-${stamp}.html`));
  let html = fs.readFileSync(file, 'utf8');
  html = html.replace(/<link[^>]*id=["']rb-brutal-fonts-v17["'][^>]*>\s*/gi, '');
  html = html.replace(/<style[^>]*id=["']rb-brutal-intl-v17-css["'][^>]*>[\s\S]*?<\/style>\s*/gi, '');
  html = html.replace(/<script[^>]*id=["']rb-brutal-intl-v17-js["'][^>]*>[\s\S]*?<\/script>\s*/gi, '');
  const headInject = `${fontLink}\n${cssBlock}`;
  html = html.includes('</head>') ? html.replace('</head>', `${headInject}\n</head>`) : `${headInject}\n${html}`;
  html = html.includes('</body>') ? html.replace('</body>', `${jsBlock}\n</body>`) : `${html}\n${jsBlock}`;
  fs.writeFileSync(file, html, 'utf8');
  console.log('Injected brutal intl v17 in', file);
}
