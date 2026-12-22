const fs = require('fs');
const p = 'public/promociq-bonus.html';

const html = `<!doctype html>
<html lang="bg">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Промоция - Бонус — Партньорски пакети (3D)</title>
  <link rel="stylesheet" href="/styles.css" />
  <style id="rb-promo-3d-css">
    body {
      background: radial-gradient(circle at 15% 10%, rgba(251, 191, 36, 0.24), transparent 40%),
                  radial-gradient(circle at 86% 18%, rgba(236, 72, 153, 0.22), transparent 44%),
                  radial-gradient(circle at 50% 95%, rgba(56, 189, 248, 0.20), transparent 45%),
                  #07090f !important;
      color: #f8fafc !important;
      font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
    }
    .rb-topbar, .rb-topbar a, .rb-topbar button { color: #f8fafc !important; }
    .rb-topbar {
      background: linear-gradient(180deg, rgba(17, 24, 39, 0.96), rgba(9, 13, 22, 0.98)) !important;
      border-bottom: 1px solid rgba(251, 191, 36, 0.35) !important;
    }
    .rb-pr-wrap { max-width: 1160px; margin: 22px auto; padding: 0 14px 52px; perspective: 1200px; }
    .rb-pr-panel {
      background: linear-gradient(160deg, rgba(20, 27, 45, 0.95), rgba(9, 13, 22, 0.98));
      border: 1px solid rgba(251, 191, 36, 0.35);
      border-radius: 20px;
      padding: 20px;
      margin-top: 16px;
      box-shadow: 0 22px 54px rgba(0, 0, 0, 0.62), inset 0 1px 0 rgba(255, 255, 255, 0.14);
    }
    .rb-pr-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(245px, 1fr)); gap: 14px; }
    .rb-pr-card {
      background: linear-gradient(155deg, rgba(30, 41, 59, 0.95), rgba(15, 23, 42, 0.98));
      border: 1px solid rgba(251, 191, 36, 0.35);
      border-radius: 16px;
      padding: 16px;
      box-shadow: 0 14px 32px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.12);
      transform-style: preserve-3d;
      transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;
    }
    .rb-pr-card:hover { border-color: #fbbf24; box-shadow: 0 24px 50px rgba(251, 191, 36, 0.22); }
    .rb-emblem-row {
      display: flex; flex-wrap: wrap; gap: 6px; margin-top: 12px; padding-top: 10px;
      border-top: 1px dashed rgba(148, 163, 184, 0.32);
    }
    .rb-emblem-chip {
      display: inline-flex; align-items: center; gap: 5px;
      padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: 700;
      background: linear-gradient(135deg, rgba(245, 158, 11, 0.22), rgba(56, 189, 248, 0.22));
      border: 1px solid rgba(251, 191, 36, 0.5); color: #fef08a;
      box-shadow: 0 3px 0 rgba(2, 6, 23, 0.75);
    }
    .rb-pr-btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 6px;
      margin-top: 12px; padding: 9px 14px; border-radius: 11px; font-weight: 700; font-size: 13px;
      color: #fff; background: linear-gradient(180deg, #ef4444, #991b1b);
      border: 1px solid #fbbf24; text-decoration: none; cursor: pointer;
      box-shadow: 0 5px 0 #450a0a, 0 12px 22px rgba(220, 38, 38, 0.35);
      transition: transform 0.12s ease;
    }
    .rb-pr-btn:hover { transform: translateY(-2px); }
    .rb-pr-btn:active { transform: translateY(3px); }
  </style>
</head>
<body>
  <div id="rbMultiNav"></div>
  <main class="rb-pr-wrap">
    <section class="rb-pr-panel">
      <h1 style="margin:0 0 6px;color:#fef08a;">Промоция - Бонус — Оферта за разработка в партньорство с бизнес и синдикати</h1>
      <p style="margin:0;color:#cbd5e1;">Партньорски пакети за синдикати, асоциации и фирми — уеб, мобилни приложения, ботове, AI агенти и инфраструктура.</p>

      <div class="rb-pr-grid" style="margin-top:16px;">
        <article class="rb-pr-card">
          <h2 style="margin:0 0 6px;color:#fbbf24;">Сайт — 50 EUR</h2>
          <p style="margin:0;color:#e2e8f0;font-size:13px;">Стартов бизнес сайт с адаптивен дизайн и базова SEO структура.</p>
          <div class="rb-emblem-row">
            <span class="rb-emblem-chip">🌐 Уеб визия</span>
            <span class="rb-emblem-chip">⚡ Бързо зареждане</span>
            <span class="rb-emblem-chip">🛡️ SSL защита</span>
          </div>
          <a class="rb-pr-btn" href="/abonamenti">Заяви пакет</a>
        </article>

        <article class="rb-pr-card">
          <h2 style="margin:0 0 6px;color:#fbbf24;">Приложение — 50 EUR</h2>
          <p style="margin:0;color:#e2e8f0;font-size:13px;">Мобилно / уеб приложение (Android / PWA / iOS подход) по зададена логика.</p>
          <div class="rb-emblem-row">
            <span class="rb-emblem-chip">📱 Мобилен 3D UI</span>
            <span class="rb-emblem-chip">🔔 Push сигнали</span>
            <span class="rb-emblem-chip">💾 Офлайн кеш</span>
          </div>
          <a class="rb-pr-btn" href="/abonamenti">Заяви пакет</a>
        </article>

        <article class="rb-pr-card">
          <h2 style="margin:0 0 6px;color:#fbbf24;">SEO — 30 EUR</h2>
          <p style="margin:0;color:#e2e8f0;font-size:13px;">Техническа оптимизация, индексиране и локално позициониране.</p>
          <div class="rb-emblem-row">
            <span class="rb-emblem-chip">🚀 Топ позиции</span>
            <span class="rb-emblem-chip">🗺️ Локален SEO</span>
            <span class="rb-emblem-chip">📈 Трафик</span>
          </div>
          <a class="rb-pr-btn" href="/abonamenti">Заяви пакет</a>
        </article>

        <article class="rb-pr-card">
          <h2 style="margin:0 0 6px;color:#fbbf24;">Бот — 30 EUR</h2>
          <p style="margin:0;color:#e2e8f0;font-size:13px;">Автоматизиран бот за обслужване, поръчки и продажби.</p>
          <div class="rb-emblem-row">
            <span class="rb-emblem-chip">🤖 24/7 Автомат</span>
            <span class="rb-emblem-chip">💬 Telegram / API</span>
            <span class="rb-emblem-chip">🎯 Лийдове</span>
          </div>
          <a class="rb-pr-btn" href="/abonamenti">Заяви пакет</a>
        </article>
      </div>
    </section>

    <section class="rb-pr-panel">
      <h2 style="margin:0 0 8px;color:#7dd3fc;">Софтуер, AI и платформи по бизнеса</h2>
      <ul style="margin:0;padding-left:18px;color:#e2e8f0;line-height:1.7;">
        <li>Персонализиран софтуер и AI интелекти според процесите на фирмата или синдиката.</li>
        <li>Платформи и модули с лицензиране и спазване на местните законови изисквания.</li>
        <li>Защитени уеб услуги, приложения и криптирани канали (включително REDSECRETCHAT).</li>
        <li>MARAUDER-AI — асистент и локални/хибридни интеграции.</li>
      </ul>
      <div class="rb-emblem-row">
        <span class="rb-emblem-chip">🧠 AI Агенти</span>
        <span class="rb-emblem-chip">🔐 Сигурност</span>
        <span class="rb-emblem-chip">⚙️ Автоматизация</span>
      </div>
    </section>

    <section class="rb-pr-panel">
      <h2 style="margin:0 0 8px;color:#fbbf24;">RedБотове, хостинг и мониторинг</h2>
      <p style="margin:0;color:#cbd5e1;line-height:1.6;">
        Денонощен надзор на сървъри, бази данни, резервни копия и незабавни известия при аномалии.
      </p>
      <div class="rb-emblem-row">
        <span class="rb-emblem-chip">📡 Мониторинг 24/7</span>
        <span class="rb-emblem-chip">🗄️ PostgreSQL / Бекъп</span>
        <span class="rb-emblem-chip">💎 VIP Поддръжка</span>
      </div>
    </section>
  </main>

  <script src="/rb-pages.js"></script>
  <script>
    (function () {
      document.querySelectorAll('.rb-pr-card').forEach((card) => {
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
console.log('OK: Upgraded public/promociq-bonus.html to Cyrillic with 3D cards and emblem chips');
