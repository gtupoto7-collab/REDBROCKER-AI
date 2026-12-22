const fs = require('fs');
const p = 'public/podkrepa.html';

const html = `<!doctype html>
<html lang="bg">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Подкрепа Red Broker — Дарения и 3D Екосистема</title>
  <link rel="stylesheet" href="/styles.css" />
  <style id="rb-podkrepa-3d-css">
    body {
      background: radial-gradient(circle at 12% 10%, rgba(245, 158, 11, 0.24), transparent 38%),
                  radial-gradient(circle at 88% 16%, rgba(239, 68, 68, 0.22), transparent 42%),
                  radial-gradient(circle at 52% 95%, rgba(56, 189, 248, 0.20), transparent 45%),
                  #07090f !important;
      color: #f8fafc !important;
      font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
    }
    .rb-topbar, .rb-topbar a, .rb-topbar button { color: #f8fafc !important; }
    .rb-topbar {
      background: linear-gradient(180deg, rgba(17, 24, 39, 0.96), rgba(9, 13, 22, 0.98)) !important;
      border-bottom: 1px solid rgba(251, 191, 36, 0.35) !important;
    }
    .rb-p-wrap { max-width: 1140px; margin: 22px auto; padding: 0 14px 48px; perspective: 1200px; }
    .rb-p-panel {
      background: linear-gradient(160deg, rgba(20, 27, 45, 0.95), rgba(9, 13, 22, 0.98));
      border: 1px solid rgba(251, 191, 36, 0.35);
      border-radius: 20px;
      padding: 20px;
      margin-top: 16px;
      box-shadow: 0 22px 54px rgba(0, 0, 0, 0.62), inset 0 1px 0 rgba(255, 255, 255, 0.14);
      transform-style: preserve-3d;
      transition: transform 0.2s ease, border-color 0.2s ease;
    }
    .rb-p-panel:hover { border-color: #fbbf24; }
    .rb-p-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 14px; }
    .rb-p-card {
      background: linear-gradient(155deg, rgba(30, 41, 59, 0.94), rgba(15, 23, 42, 0.98));
      border: 1px solid rgba(56, 189, 248, 0.35);
      border-radius: 16px;
      padding: 16px;
      box-shadow: 0 14px 32px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.12);
      transform-style: preserve-3d;
      transition: transform 0.18s ease, box-shadow 0.18s ease;
    }
    .rb-p-card:hover { box-shadow: 0 24px 48px rgba(56, 189, 248, 0.22); }
    .rb-p-btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 6px;
      padding: 10px 16px; border-radius: 12px; font-weight: 700; font-size: 13px;
      color: #fff; background: linear-gradient(180deg, #f59e0b, #b45309);
      border: 1px solid #fef08a; cursor: pointer; text-decoration: none;
      box-shadow: 0 5px 0 #451a03, 0 12px 24px rgba(245, 158, 11, 0.32);
      transform: translateY(0); transition: transform 0.12s ease, box-shadow 0.12s ease;
    }
    .rb-p-btn:hover { transform: translateY(-2px); }
    .rb-p-btn:active { transform: translateY(3px); box-shadow: 0 2px 0 #451a03; }
    .rb-p-btn-pp {
      background: linear-gradient(180deg, #0ea5e9, #0369a1);
      border-color: #bae6fd;
      box-shadow: 0 5px 0 #082f49, 0 14px 26px rgba(14, 165, 233, 0.42);
      width: 100%;
    }
    .rb-p-input {
      background: rgba(7, 11, 20, 0.92); color: #f8fafc;
      border: 1px solid rgba(148, 163, 184, 0.45); border-radius: 11px; padding: 10px 12px;
      width: 100%; box-sizing: border-box;
    }
    .rb-badge-3d {
      display: inline-block; padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: 800;
      background: linear-gradient(90deg, #fbbf24, #ef4444, #38bdf8); color: #090d16;
    }
  </style>
</head>
<body>
  <div id="rbMultiNav"></div>
  <main class="rb-p-wrap">
    <section class="rb-p-panel">
      <span class="rb-badge-3d">3D ЕКОСИСТЕМА // REDBROCKER-AI</span>
      <h1 style="margin:10px 0 6px;color:#fef08a;">Подкрепа за Red Broker и независими приложения</h1>
      <p style="margin:0;color:#e2e8f0;line-height:1.6;">
        Вашата подкрепа финансира сървъри, бази данни, карти, мониторинг за имоти и разработването на още полезни приложения —
        от безплатни инструменти за частни лица до AI асистенти за брокери, агенции и малки бизнеси.
      </p>
      <p style="margin:10px 0 0;color:#93c5fd;font-size:13px;">
        Hosted бутон PayPal: <strong>MF7QQZCLSA94A</strong>
      </p>
    </section>

    <section class="rb-p-panel">
      <h2 style="margin:0 0 10px;color:#fbbf24;">Дарение със сума по избор на клиента</h2>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
        <button type="button" class="rb-p-btn" onclick="rbSetDonateAmount(5)">5 EUR</button>
        <button type="button" class="rb-p-btn" onclick="rbSetDonateAmount(10)">10 EUR</button>
        <button type="button" class="rb-p-btn" onclick="rbSetDonateAmount(25)">25 EUR</button>
        <button type="button" class="rb-p-btn" onclick="rbSetDonateAmount(50)">50 EUR</button>
      </div>

      <form id="rbPodkrepaPayPalForm" action="https://www.paypal.com/donate" method="post" target="_blank" style="display:grid;gap:12px;max-width:560px;">
        <input type="hidden" name="business" value="gtupoto7@gmail.com" />
        <input type="hidden" name="hosted_button_id" value="MF7QQZCLSA94A" />
        <input type="hidden" name="currency_code" value="EUR" />
        <input type="hidden" name="item_name" value="REDBROCKER-AI Подкрепа и нови приложения" />

        <label style="display:grid;gap:6px;font-size:13px;font-weight:700;color:#fde68a;">
          Сума (EUR)
          <input id="rbDonateAmount" name="amount" type="number" min="1" step="0.01" value="10" required class="rb-p-input" />
        </label>

        <label style="display:grid;gap:6px;font-size:13px;font-weight:700;color:#fde68a;">
          Бележка / пожелание (по избор)
          <input id="rbDonateNote" name="custom" type="text" placeholder="Напр. за сървъри, нови приложения или имотно инфо" class="rb-p-input" />
        </label>

        <button type="submit" class="rb-p-btn rb-p-btn-pp" style="padding:13px 18px;font-size:15px;">
          Дари <span id="rbDonateBtnSum">10</span> EUR през PayPal
        </button>
      </form>
    </section>

    <section class="rb-p-panel">
      <h2 style="margin:0 0 8px;color:#7dd3fc;">Защо създаваме още такива приложения</h2>
      <p style="margin:0 0 14px;color:#cbd5e1;line-height:1.6;">
        Целта ни е да има повече бързи, достъпни и независими приложения без излишни посредници — с реални карти,
        Telegram сигнали, офлайн/локален AI и прозрачни квоти.
      </p>
      <div class="rb-p-grid">
        <article class="rb-p-card">
          <h3 style="margin:0 0 6px;color:#fef08a;">REDBROCKER-AI</h3>
          <p style="margin:0 0 10px;color:#cbd5e1;font-size:13px;">Платформа за продажби, наеми, VIP промоции и карти на имоти.</p>
          <a class="rb-p-btn" href="/obyavi">Отвори обяви</a>
        </article>
        <article class="rb-p-card">
          <h3 style="margin:0 0 6px;color:#fef08a;">MARAUDER-AI</h3>
          <p style="margin:0 0 10px;color:#cbd5e1;font-size:13px;">Локален и уеб AI асистент за автоматизация, код и бързи отговори.</p>
          <a class="rb-p-btn" href="https://marauder-ai-redsoft.onrender.com/" target="_blank" rel="noopener noreferrer">Отвори AI</a>
        </article>
        <article class="rb-p-card">
          <h3 style="margin:0 0 6px;color:#fef08a;">REDDEFENDER &amp; Bots</h3>
          <p style="margin:0 0 10px;color:#cbd5e1;font-size:13px;">Мониторинг, Telegram известяване и инструменти за сигурност.</p>
          <a class="rb-p-btn" href="https://t.me/REDBORKER_AI_BOT" target="_blank" rel="noopener noreferrer">Telegram бот</a>
        </article>
      </div>
    </section>
  </main>

  <script src="/rb-pages.js"></script>
  <script>
    (function () {
      const inp = document.getElementById('rbDonateAmount');
      const sumLbl = document.getElementById('rbDonateBtnSum');
      function sync() {
        const val = Math.max(1, Number(inp.value || 1));
        sumLbl.textContent = String(val);
      }
      window.rbSetDonateAmount = function (v) {
        inp.value = String(v);
        sync();
      };
      inp.addEventListener('input', sync);
      sync();

      document.querySelectorAll('.rb-p-card').forEach((card) => {
        card.addEventListener('mousemove', (e) => {
          const r = card.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width - 0.5;
          const py = (e.clientY - r.top) / r.height - 0.5;
          card.style.transform = 'translateY(-5px) rotateX(' + (-py * 7).toFixed(2) + 'deg) rotateY(' + (px * 7).toFixed(2) + 'deg)';
        });
        card.addEventListener('mouseleave', () => { card.style.transform = ''; });
      });
    })();
  </script>
</body>
</html>`;

fs.writeFileSync(p, html, 'utf8');
console.log('OK: Upgraded public/podkrepa.html with Bulgarian support text, apps ecosystem and 3D UI');
