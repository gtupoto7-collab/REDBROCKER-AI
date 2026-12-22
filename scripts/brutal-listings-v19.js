const fs = require('fs');
const path = require('path');

const files = ['index.html', 'public/index.html'].filter((f) => fs.existsSync(f));
if (!files.length) {
  console.error('No index.html found');
  process.exit(1);
}

const fontLink = `<link id="rb-v19-fonts" rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@700&family=Rubik+Glitch&family=Russo+One&family=Unbounded:wght@800;900&display=swap">`;

const cssBlock = `<style id="rb-v19-css">
  /* Цялата секция обикновени обяви — червен неон + брутални цифри */
  [data-rb-v19-section="1"] {
    position: relative;
    padding: 18px !important;
    border-radius: 20px !important;
    background:
      radial-gradient(circle at 12% 0%, rgba(255, 23, 68, 0.22), transparent 45%),
      radial-gradient(circle at 88% 100%, rgba(255, 61, 0, 0.16), transparent 48%),
      linear-gradient(180deg, rgba(14, 7, 13, 0.96), rgba(6, 7, 14, 0.99)) !important;
    border: 1.5px solid rgba(255, 23, 68, 0.55) !important;
    box-shadow: 0 18px 48px rgba(0, 0, 0, 0.78), inset 0 0 28px rgba(255, 23, 68, 0.12) !important;
  }

  /* Чиповете с номера (#1, #2, #3...) */
  [data-rb-v19-chip="1"] {
    font-family: 'Chakra Petch', 'Russo One', sans-serif !important;
    font-weight: 700 !important;
    font-size: 13px !important;
    color: #ff9eb0 !important;
    background: rgba(52, 8, 18, 0.92) !important;
    border: 1px solid rgba(255, 42, 85, 0.65) !important;
    box-shadow: 0 0 12px rgba(255, 23, 68, 0.28) !important;
    transition: transform 0.14s ease, box-shadow 0.14s ease, color 0.14s ease !important;
  }
  [data-rb-v19-chip="1"]:hover,
  [data-rb-v19-chip="1"].active,
  [data-rb-v19-chip="1"][aria-pressed="true"] {
    color: #ffffff !important;
    background: linear-gradient(135deg, #ff1744, #b71c1c) !important;
    border-color: #ffd166 !important;
    box-shadow: 0 0 20px rgba(255, 23, 68, 0.85) !important;
    transform: translateY(-2px) scale(1.06) !important;
  }

  /* Картите на обикновените обяви */
  [data-rb-v19-card="1"] {
    border-radius: 16px !important;
    background: linear-gradient(160deg, #1b0b14 0%, #0d0f1a 58%, #080a12 100%) !important;
    border: 1.5px solid rgba(255, 42, 85, 0.5) !important;
    box-shadow: 0 14px 32px rgba(0, 0, 0, 0.72) !important;
    transition: transform 0.16s ease, border-color 0.16s ease, box-shadow 0.16s ease !important;
  }
  [data-rb-v19-card="1"]:hover {
    transform: translateY(-4px) !important;
    border-color: #ff1744 !important;
    box-shadow: 0 18px 38px rgba(0, 0, 0, 0.88), 0 0 24px rgba(255, 23, 68, 0.35) !important;
  }

  /* Брутални номера (#1, #2, #3...) */
  .rb-v19-num {
    font-family: 'Rubik Glitch', 'Unbounded', sans-serif !important;
    font-size: clamp(20px, 2.1vw, 28px) !important;
    line-height: 1 !important;
    color: #ff2a55 !important;
    text-shadow: 0 0 16px rgba(255, 23, 68, 0.9), 0 0 34px rgba(255, 23, 68, 0.45), 2px 2px 0 #050509 !important;
    margin-right: 6px;
  }

  /* Заглавие на обявата */
  [data-rb-v19-card="1"] h1,
  [data-rb-v19-card="1"] h2,
  [data-rb-v19-card="1"] h3,
  [data-rb-v19-card="1"] h4 {
    font-family: 'Unbounded', 'Russo One', sans-serif !important;
    font-weight: 900 !important;
    color: #fff5f7 !important;
    letter-spacing: 0.01em !important;
  }

  /* Цифри за цена и площ */
  .rb-v19-metric {
    font-family: 'Chakra Petch', 'Unbounded', sans-serif !important;
    font-weight: 700 !important;
    font-size: 16px !important;
    color: #ff4d6d !important;
    text-shadow: 0 0 14px rgba(255, 42, 85, 0.65) !important;
    letter-spacing: 0.03em;
  }

  /* Бутон "Отвори в прозорец" — махаме скучното бяло */
  [data-rb-v19-btn="1"] {
    font-family: 'Russo One', 'Unbounded', sans-serif !important;
    font-size: 13px !important;
    letter-spacing: 0.06em !important;
    text-transform: uppercase !important;
    color: #ffd166 !important;
    background: linear-gradient(135deg, #3a0914 0%, #8e0e24 55%, #ff1744 100%) !important;
    border: 1.5px solid #ff4d6d !important;
    border-radius: 11px !important;
    box-shadow: 0 8px 22px rgba(255, 23, 68, 0.35) !important;
    text-shadow: 0 2px 6px rgba(0, 0, 0, 0.9) !important;
  }
  [data-rb-v19-btn="1"]:hover {
    color: #070910 !important;
    background: linear-gradient(135deg, #ff1744 0%, #ffd166 100%) !important;
    border-color: #fff3c4 !important;
    box-shadow: 0 0 24px rgba(255, 23, 68, 0.85) !important;
    text-shadow: none !important;
  }

  /* Модал за детайли на обява — същите червени светещи цифри */
  .modal .rb-v19-num,
  [role="dialog"] .rb-v19-num,
  .modal .rb-v19-metric,
  [role="dialog"] .rb-v19-metric {
    font-size: clamp(19px, 2.2vw, 26px) !important;
  }
</style>`;

const clientCode = `(function () {
  if (window.__rbV19Ready) return;
  window.__rbV19Ready = true;

  function decorateNumbers(root) {
    if (!root) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var targets = [];
    var node;
    while ((node = walker.nextNode())) {
      if (!node.parentElement) continue;
      var p = node.parentElement;
      if (p.closest("script, style, .rb-v19-num, .rb-v19-metric")) continue;
      var txt = node.nodeValue || "";
      if (/#\\d+/.test(txt) || /\\d[\\d\\s.,]*\\s*(€|EUR|м²|m²)/i.test(txt)) {
        targets.push(node);
      }
    }

    targets.slice(0, 180).forEach(function (textNode) {
      var parent = textNode.parentElement;
      if (!parent || parent.getAttribute("data-rb-v19-done")) return;
      var raw = textNode.nodeValue;
      var html = raw
        .replace(/(#\\d+)/g, '<span class="rb-v19-num">$1</span>')
        .replace(/(\\d[\\d\\s.,]*\\s*(?:€|EUR|м²|m²))/gi, '<span class="rb-v19-metric">$1</span>');
      if (html !== raw) {
        var wrap = document.createElement("span");
        wrap.innerHTML = html;
        parent.setAttribute("data-rb-v19-done", "1");
        textNode.replaceWith(wrap);
      }
    });
  }

  function applyV19() {
    var allButtons = Array.prototype.slice.call(document.querySelectorAll("button, a"));

    allButtons.forEach(function (btn) {
      var t = (btn.textContent || "").trim();
      if (/^#\\d+$/.test(t)) {
        btn.setAttribute("data-rb-v19-chip", "1");
      }
      if (/отвори в прозорец/i.test(t) && !btn.closest("header, nav")) {
        btn.setAttribute("data-rb-v19-btn", "1");
        var card = btn.closest("article, .card, .listing-card, .rb-listing-card, [class*='card']") || btn.parentElement;
        if (card && !card.closest(".modal, [role='dialog']")) {
          card.setAttribute("data-rb-v19-card", "1");
          var section = card.parentElement;
          if (section) section.setAttribute("data-rb-v19-section", "1");
        }
      }
    });

    document.querySelectorAll('[data-rb-v19-card="1"], .modal, [role="dialog"]').forEach(decorateNumbers);
  }

  var timer = null;
  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(applyV19, 120);
  }

  var obs = new MutationObserver(schedule);
  if (document.documentElement) {
    obs.observe(document.documentElement, { childList: true, subtree: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", applyV19);
  else applyV19();
  setTimeout(applyV19, 500);
  setTimeout(applyV19, 1600);
})();`;

const jsBlock = `<script id="rb-v19-js">\n${clientCode}\n</script>`;

for (const file of files) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(file, path.join('backups', 'brutal-listings-v19', `${path.basename(file)}-${stamp}.html`));
  let html = fs.readFileSync(file, 'utf8');
  html = html.replace(/<link[^>]*id=["']rb-v19-fonts["'][^>]*>\s*/gi, '');
  html = html.replace(/<style[^>]*id=["']rb-v19-css["'][^>]*>[\s\S]*?<\/style>\s*/gi, '');
  html = html.replace(/<script[^>]*id=["']rb-v19-js["'][^>]*>[\s\S]*?<\/script>\s*/gi, '');
  const headInject = `${fontLink}\n${cssBlock}`;
  html = html.includes('</head>') ? html.replace('</head>', `${headInject}\n</head>`) : `${headInject}\n${html}`;
  html = html.includes('</body>') ? html.replace('</body>', `${jsBlock}\n</body>`) : `${html}\n${jsBlock}`;
  fs.writeFileSync(file, html, 'utf8');
  console.log('Injected brutal listings v19 in', file);
}
