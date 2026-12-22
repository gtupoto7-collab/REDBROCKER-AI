const fs = require('fs');
const path = require('path');

fs.mkdirSync('public', { recursive: true });

const css = `/* RB_PRO_VISION_2026 */
:root {
  --rb-bg: #07080d;
  --rb-panel: #10131c;
  --rb-panel-2: #171b28;
  --rb-red: #e11d2e;
  --rb-gold: #f5b82e;
  --rb-text: #f8fafc;
  --rb-muted: #cbd5e1;
}

html, body {
  margin: 0;
  background:
    radial-gradient(ellipse 70% 45% at 50% 0%, rgba(225, 29, 46, 0.24), transparent 65%),
    radial-gradient(ellipse 45% 35% at 88% 18%, rgba(245, 184, 46, 0.14), transparent 60%),
    var(--rb-bg) !important;
  color: var(--rb-text) !important;
  color-scheme: dark !important;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
}

/* Двуредов топбар като на референцията */
.rb-pro-header {
  position: sticky;
  top: 0;
  z-index: 2500;
  background: linear-gradient(180deg, rgba(16, 18, 27, 0.98), rgba(8, 10, 15, 0.99));
  border-bottom: 1px solid rgba(245, 184, 46, 0.28);
  box-shadow: 0 14px 36px rgba(0, 0, 0, 0.72);
}

.rb-pro-top {
  max-width: 1380px;
  margin: 0 auto;
  padding: 10px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.rb-pro-brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
}

.rb-pro-brand-title {
  font-size: 20px;
  font-weight: 900;
  letter-spacing: 0.03em;
  color: #fff;
}
.rb-pro-brand-title span { color: #ff3b4e; }
.rb-pro-brand-sub {
  font-size: 10px;
  letter-spacing: 0.16em;
  color: #cbd5e1;
  text-transform: uppercase;
}

.rb-pro-team {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(245, 184, 46, 0.35);
  color: #f8fafc;
  text-decoration: none;
  font-size: 11px;
  font-weight: 800;
}
.rb-pro-team img { width: 22px; height: 22px; border-radius: 6px; }

.rb-pro-actions {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.rb-pro-dd { position: relative; }
.rb-pro-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 13px;
  border-radius: 10px;
  font-size: 13px;
  font-weight: 700;
  color: #f8fafc;
  text-decoration: none;
  cursor: pointer;
  background: linear-gradient(180deg, #23293a, #131722);
  border: 1px solid rgba(148, 163, 184, 0.35);
}
.rb-pro-btn:hover { border-color: var(--rb-gold); }
.rb-pro-btn-red {
  background: linear-gradient(180deg, #ef2d3d, #99121e);
  border-color: rgba(255, 120, 132, 0.55);
}

.rb-pro-menu {
  display: none;
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  min-width: 290px;
  max-height: 75vh;
  overflow-y: auto;
  padding: 6px;
  border-radius: 12px;
  background: #0d111a;
  border: 1px solid rgba(245, 184, 46, 0.5);
  box-shadow: 0 22px 48px rgba(0, 0, 0, 0.88);
  z-index: 4000;
}
.rb-pro-dd.open .rb-pro-menu { display: flex; flex-direction: column; gap: 2px; }
.rb-pro-menu a {
  padding: 8px 10px;
  border-radius: 8px;
  color: #f8fafc;
  text-decoration: none;
  font-size: 13px;
}
.rb-pro-menu a:hover { background: rgba(245, 184, 46, 0.16); color: #fde68a; }
.rb-pro-sep { height: 1px; background: rgba(148, 163, 184, 0.25); margin: 4px 6px; }

.rb-pro-lang {
  padding: 8px 10px;
  border-radius: 10px;
  font-size: 13px;
  font-weight: 800;
  background: #121722;
  color: #f8fafc;
  border: 1px solid rgba(148, 163, 184, 0.35);
}

.rb-pro-subnav {
  border-top: 1px solid rgba(255, 255, 255, 0.07);
  background: rgba(11, 13, 20, 0.96);
}
.rb-pro-subnav-inner {
  max-width: 1380px;
  margin: 0 auto;
  padding: 0 16px;
  display: flex;
  align-items: center;
  gap: 6px;
  overflow-x: auto;
}
.rb-pro-tab {
  padding: 11px 14px;
  font-size: 13px;
  font-weight: 700;
  color: #cbd5e1;
  text-decoration: none;
  white-space: nowrap;
  border-bottom: 2px solid transparent;
}
.rb-pro-tab:hover, .rb-pro-tab.active {
  color: #fff;
  border-bottom-color: #ff3b4e;
}

/* Тъмни контейнери и филтри за всички страници */
main section, main .card, .rb-zone, .rb-card, .rb-panel, .rb-box {
  background: linear-gradient(165deg, rgba(22, 26, 39, 0.96), rgba(11, 14, 22, 0.99)) !important;
  color: var(--rb-text) !important;
  border-color: rgba(245, 184, 46, 0.28) !important;
}
main input, main select, main textarea {
  background: rgba(8, 11, 18, 0.95) !important;
  color: var(--rb-text) !important;
  border: 1px solid rgba(148, 163, 184, 0.38) !important;
}
`;

fs.writeFileSync(path.join('public', 'rb-pro-theme.css'), css, 'utf8');

const rbPages = `(function () {
  const host = document.getElementById('rbMultiNav');
  if (!host || window.__RB_PRO_NAV_MOUNTED__) return;
  window.__RB_PRO_NAV_MOUNTED__ = true;

  if (!document.getElementById('rbProThemeLink')) {
    const link = document.createElement('link');
    link.id = 'rbProThemeLink';
    link.rel = 'stylesheet';
    link.href = '/rb-pro-theme.css';
    document.head.appendChild(link);
  }

  const pathName = window.location.pathname || '/';
  const tabs = [
    { href: '/', label: 'Начало' },
    { href: '/obyavi', label: 'Обяви' },
    { href: '/registraciya', label: 'Регистрация / Брокери' },
    { href: '/abonamenti', label: 'Абонаменти' },
    { href: '/promociq-bonus', label: 'AI Асистент & Промоции' },
    { href: '/podkrepa', label: 'Подкрепа' }
  ];

  const tabsHtml = tabs.map((t) => {
    const cls = pathName === t.href ? 'rb-pro-tab active' : 'rb-pro-tab';
    return '<a class="' + cls + '" href="' + t.href + '">' + t.label + '</a>';
  }).join('');

  const savedLang = (() => {
    try { return localStorage.getItem('rb_lang') || 'bg'; } catch (_) { return 'bg'; }
  })();

  host.innerHTML = \`
    <header class="rb-pro-header">
      <div class="rb-pro-top">
        <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
          <a class="rb-pro-brand" href="/">
            <img src="/icon-sherlock-dog.svg" alt="REDBROCKER-AI" style="width:36px;height:36px;border-radius:10px;" />
            <div>
              <div class="rb-pro-brand-title">REDBROCKER-AI <span>PRO</span></div>
              <div class="rb-pro-brand-sub">Имоти • Брокери • Агенции • AI</div>
            </div>
          </a>
          <a class="rb-pro-team" href="/promociq-bonus">
            <img src="/icon-sherlock-dog.svg" alt="RED SOFTWARE TEAM LTD" />
            <span>RED SOFTWARE TEAM LTD</span>
          </a>
        </div>

        <div class="rb-pro-actions">
          <div class="rb-pro-dd" id="rbProTgDd">
            <button type="button" class="rb-pro-btn" id="rbProTgBtn" aria-expanded="false">✈ Telegram ▾</button>
            <div class="rb-pro-menu" role="menu">
              <a href="/promociq-bonus?from=menu&item=promo-bonus"><strong>Промоция - Бонус (Всички услуги)</strong></a>
              <a href="/promociq-bonus?from=menu&item=site-50">Сайт — 50 EUR</a>
              <a href="/promociq-bonus?from=menu&item=app-50">Приложение — 50 EUR</a>
              <a href="/promociq-bonus?from=menu&item=seo-30">SEO — 30 EUR</a>
              <a href="/promociq-bonus?from=menu&item=bot-30">Бот — 30 EUR</a>
              <div class="rb-pro-sep"></div>
              <a href="https://t.me/REDBORKER_AI_BOT" target="_blank" rel="noopener noreferrer">Telegram бот (REDBORKER_AI_BOT)</a>
              <a href="https://t.me/+PIbtSzbjBylkNjE0" target="_blank" rel="noopener noreferrer">Telegram канал (+PIbtSzbjBylkNjE0)</a>
              <a href="https://t.me/REDBROCKER" target="_blank" rel="noopener noreferrer">Telegram чат / група</a>
              <a href="https://t.me/REDBROCKER_APP_BOT" target="_blank" rel="noopener noreferrer">Telegram приложение</a>
              <div class="rb-pro-sep"></div>
              <a href="https://www.facebook.com/" target="_blank" rel="noopener noreferrer">Facebook</a>
              <a href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer">Instagram</a>
              <a href="https://www.tiktok.com/" target="_blank" rel="noopener noreferrer">TikTok</a>
              <a href="https://www.linkedin.com/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
              <div class="rb-pro-sep"></div>
              <a href="https://redsoftwareteam-ltd.onrender.com/" target="_blank" rel="noopener noreferrer">RED-SOFTWARE-TEAM-LTD</a>
              <a href="https://marauder-ai-redsoft.onrender.com/" target="_blank" rel="noopener noreferrer">MARAUDER-AI</a>
              <a href="tel:+359879101752">Обади се: 0879101752</a>
              <a href="viber://chat?number=%2B359879813928">Viber: +359 879813928</a>
            </div>
          </div>

          <a class="rb-pro-btn" href="/abonamenti" title="Абонаменти и сигнали">🔔</a>

          <select id="rbProLang" class="rb-pro-lang" aria-label="Език">
            <option value="bg">BG</option>
            <option value="en">EN</option>
            <option value="de">DE</option>
            <option value="ru">RU</option>
          </select>

          <a class="rb-pro-btn rb-pro-btn-red" href="/registraciya">👤 Вход / Регистрация</a>
        </div>
      </div>
      <nav class="rb-pro-subnav" aria-label="Основна навигация">
        <div class="rb-pro-subnav-inner">\${tabsHtml}</div>
      </nav>
    </header>
  \`;

  const dd = document.getElementById('rbProTgDd');
  const btn = document.getElementById('rbProTgBtn');
  if (dd && btn) {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = dd.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('click', (e) => {
      if (!dd.contains(e.target)) {
        dd.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  const sel = document.getElementById('rbProLang');
  if (sel) {
    sel.value = savedLang;
    sel.addEventListener('change', () => {
      document.documentElement.lang = sel.value;
      try { localStorage.setItem('rb_lang', sel.value); } catch (_) {}
      document.cookie = 'rb_lang=' + sel.value + '; path=/; max-age=31536000; SameSite=Lax';
      window.dispatchEvent(new CustomEvent('rb:langchange', { detail: { lang: sel.value } }));
    });
  }
})();
`;

fs.writeFileSync(path.join('public', 'rb-pages.js'), rbPages, 'utf8');
console.log('OK: Applied REDBROCKER-AI PRO header & dark theme');
