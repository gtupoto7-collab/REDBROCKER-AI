const fs = require('fs');
const path = require('path');

const files = ['index.html', 'public/index.html'].filter((f) => fs.existsSync(f));
if (!files.length) {
  console.error('No index.html found');
  process.exit(1);
}

const cssBlock = `<style id="rb-brutal-ui-v11-css">
  :root {
    --rb-gold: #ffd166;
    --rb-amber: #f59e0b;
    --rb-crimson: #ff3b5c;
    --rb-cyan: #22d3ee;
    --rb-emerald: #10b981;
    --rb-ink: #060911;
  }

  /* Mahane na dolniya / vtorichniya "Nachalo" buton v lentite */
  #rbV9Bar a[href="#home"],
  #rbV9Bar button[data-nav="home"],
  .rb-v9-bar a[href="#home"],
  .rb-v9-bar button[data-nav="home"] {
    display: none !important;
  }

  /* Brutalna, jiva lenta i header */
  header {
    background: linear-gradient(90deg, #050811 0%, #0d1324 50%, #050811 100%) !important;
    border-bottom: 1px solid rgba(255, 209, 102, 0.35) !important;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.65) !important;
  }

  .rb-v9-bar {
    background:
      radial-gradient(circle at 15% 50%, rgba(255, 59, 92, 0.14), transparent 35%),
      radial-gradient(circle at 85% 50%, rgba(34, 211, 238, 0.14), transparent 35%),
      rgba(6, 10, 19, 0.96) !important;
    border-bottom: 1px solid rgba(255, 209, 102, 0.45) !important;
    box-shadow: 0 10px 28px rgba(0, 0, 0, 0.6) !important;
  }

  /* Jivi butoni s gloss, border glow i otzyv na hover/active */
  .rb-v9-bar .btn,
  header nav a,
  .btn {
    position: relative;
    overflow: hidden;
    border-radius: 10px !important;
    font-weight: 700 !important;
    letter-spacing: 0.3px;
    transition: transform 0.16s ease, box-shadow 0.2s ease, border-color 0.2s ease, filter 0.2s ease !important;
  }

  .rb-v9-bar .btn {
    background: linear-gradient(135deg, #121a2e 0%, #1c2742 100%) !important;
    color: #f8fafc !important;
    border: 1px solid rgba(255, 209, 102, 0.45) !important;
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.12), 0 4px 14px rgba(0, 0, 0, 0.45) !important;
  }

  .rb-v9-bar .btn:hover,
  .btn:hover {
    transform: translateY(-2px) scale(1.02) !important;
    border-color: var(--rb-gold) !important;
    box-shadow: 0 0 18px rgba(255, 209, 102, 0.35), 0 8px 22px rgba(0, 0, 0, 0.55) !important;
  }

  .rb-v9-bar .btn:active,
  .btn:active {
    transform: translateY(0) scale(0.98) !important;
  }

  /* Razlichni akcenti po funkciya za da sa super chetimi */
  .rb-v9-bar .btn.primary,
  .btn.primary {
    background: linear-gradient(135deg, #ffd166 0%, #f59e0b 55%, #fb7185 100%) !important;
    color: #060911 !important;
    border: 1px solid #fff3c4 !important;
    box-shadow: 0 0 22px rgba(245, 158, 11, 0.45) !important;
  }

  .rb-v9-bar .btn[data-rb-role="vip"] {
    background: linear-gradient(135deg, #ff3b5c 0%, #f59e0b 100%) !important;
    color: #ffffff !important;
    border-color: #ffd166 !important;
    box-shadow: 0 0 20px rgba(255, 59, 92, 0.4) !important;
  }

  .rb-v9-bar .btn[data-rb-role="free"] {
    border-color: rgba(34, 211, 238, 0.65) !important;
    box-shadow: 0 0 14px rgba(34, 211, 238, 0.2) !important;
  }

  .rb-v9-bar .btn[data-rb-role="auth"] {
    border-color: rgba(16, 185, 129, 0.7) !important;
    box-shadow: 0 0 14px rgba(16, 185, 129, 0.22) !important;
  }

  /* Hero zaglavie s kontrast, da ne se sliva s dvoreca */
  .hero-content h1,
  .hero h1 {
    text-shadow: 0 6px 28px rgba(0, 0, 0, 0.9), 0 0 36px rgba(255, 209, 102, 0.25) !important;
  }
</style>`;

const clientCode = String.raw`(function () {
  if (window.__rbBrutalUiV11Ready) return;
  window.__rbBrutalUiV11Ready = true;

  function polishButtonsAndRemoveDuplicateNachalo() {
    const bar = document.getElementById("rbV9Bar") || document.querySelector(".rb-v9-bar");
    if (bar) {
      bar.querySelectorAll("a, button").forEach((el) => {
        const txt = (el.textContent || "").trim().toLowerCase();
        if (txt === "начало" || txt === "nachalo") {
          el.remove();
          return;
        }
        if (txt.includes("vip")) el.setAttribute("data-rb-role", "vip");
        else if (txt.includes("free") || txt.includes("home")) el.setAttribute("data-rb-role", "free");
        else if (txt.includes("регистрация") || txt.includes("вход") || txt.includes("изход")) el.setAttribute("data-rb-role", "auth");
      });
    }

    // Ako ima vtorichen jult buton "Nachalo" izvun header-a
    document.querySelectorAll("button, a").forEach((el) => {
      if (el.closest("header") || el.closest("nav")) return;
      const txt = (el.textContent || "").trim().toLowerCase();
      if ((txt === "начало" || txt === "nachalo") && /gold|warn|yellow|primary/i.test(el.className)) {
        el.remove();
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", polishButtonsAndRemoveDuplicateNachalo);
  } else {
    polishButtonsAndRemoveDuplicateNachalo();
  }
  setTimeout(polishButtonsAndRemoveDuplicateNachalo, 400);
})();`;

const jsBlock = `<script id="rb-brutal-ui-v11-js">\n${clientCode}\n</script>`;

for (const file of files) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(file, path.join('backups', 'brutal-ui-v11', `${path.basename(file)}-${stamp}.html`));
  let html = fs.readFileSync(file, 'utf8');
  html = html.replace(/<style[^>]*id=["']rb-brutal-ui-v11-css["'][^>]*>[\s\S]*?<\/style>\s*/gi, '');
  html = html.replace(/<script[^>]*id=["']rb-brutal-ui-v11-js["'][^>]*>[\s\S]*?<\/script>\s*/gi, '');
  html = html.includes('</head>') ? html.replace('</head>', `${cssBlock}\n</head>`) : `${cssBlock}\n${html}`;
  html = html.includes('</body>') ? html.replace('</body>', `${jsBlock}\n</body>`) : `${html}\n${jsBlock}`;
  fs.writeFileSync(file, html, 'utf8');
  console.log('Applied brutal UI v11 to', file);
}
