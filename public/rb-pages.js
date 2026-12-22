(function () {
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

  host.innerHTML = `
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
        <div class="rb-pro-subnav-inner">${tabsHtml}</div>
      </nav>
    </header>
  `;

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
