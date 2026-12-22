(function () {
  const host = document.getElementById('rbMultiNav');
  if (!host) return;

  const I18N = {
    bg: {
      brand: 'Red Broker',
      navHome: 'Начало',
      navListings: 'Обяви',
      navAuth: 'Регистрация / Брокери',
      navSubs: 'Дарения / Абонаменти',
      navSupport: 'Подкрепа Red Broker',
      navPromo: 'Промоция - Бонус',
      suiteTitle: 'RED-SOFTWARE-TEAM-LTD — Cyber Sherlock App Icon',
      langLabel: 'Език'
    },
    en: {
      brand: 'Red Broker',
      navHome: 'Home',
      navListings: 'Listings',
      navAuth: 'Register / Brokers',
      navSubs: 'Donate / Plans',
      navSupport: 'Support Red Broker',
      navPromo: 'Promo - Bonus',
      suiteTitle: 'RED-SOFTWARE-TEAM-LTD — Cyber Sherlock App Icon',
      langLabel: 'Language'
    },
    de: {
      brand: 'Red Broker',
      navHome: 'Start',
      navListings: 'Angebote',
      navAuth: 'Registrierung / Makler',
      navSubs: 'Spenden / Abos',
      navSupport: 'Red Broker unterstützen',
      navPromo: 'Aktion - Bonus',
      suiteTitle: 'RED-SOFTWARE-TEAM-LTD — Cyber Sherlock App Icon',
      langLabel: 'Sprache'
    },
    ru: {
      brand: 'Red Broker',
      navHome: 'Главная',
      navListings: 'Объявления',
      navAuth: 'Регистрация / Брокеры',
      navSubs: 'Донаты / Подписки',
      navSupport: 'Поддержать Red Broker',
      navPromo: 'Акция - Бонус',
      suiteTitle: 'RED-SOFTWARE-TEAM-LTD — Cyber Sherlock App Icon',
      langLabel: 'Язык'
    }
  };

  function getSavedLang() {
    try {
      const fromLs = localStorage.getItem('rb_lang');
      if (fromLs && I18N[fromLs]) return fromLs;
    } catch (_) {}
    const m = document.cookie.match(/(?:^|;\s*)rb_lang=(bg|en|de|ru)/);
    return m ? m[1] : 'bg';
  }

  function applyLang(lang) {
    const codeLang = I18N[lang] ? lang : 'bg';
    const dict = I18N[codeLang];
    document.documentElement.lang = codeLang;
    try { localStorage.setItem('rb_lang', codeLang); } catch (_) {}
    document.cookie = 'rb_lang=' + codeLang + '; path=/; max-age=31536000; SameSite=Lax';

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (dict[key]) el.textContent = dict[key];
    });
    window.dispatchEvent(new CustomEvent('rb:langchange', { detail: { lang: codeLang, dict } }));
  }

  if (!document.getElementById('rb-dd-css')) {
    const st = document.createElement('style');
    st.id = 'rb-dd-css';
    st.textContent = `

      #rbSingleNav.rb-topbar {
        display: flex !important;
        align-items: center !important;
        justify-content: space-between !important;
        flex-wrap: nowrap !important;
        gap: 10px !important;
        padding: 8px 14px !important;
        overflow-x: auto !important;
        overflow-y: visible !important;
        scrollbar-width: thin !important;
      }
      #rbSingleNav .rb-brand-wrap {
        display: inline-flex !important;
        align-items: center !important;
        flex-wrap: nowrap !important;
        flex-shrink: 0 !important;
        gap: 8px !important;
      }
      #rbSingleNav .rb-nav-wrap {
        display: inline-flex !important;
        align-items: center !important;
        flex-wrap: nowrap !important;
        flex-shrink: 0 !important;
        gap: 6px !important;
      }
      #rbSingleNav .rb-nav-wrap .rb-btn,
      #rbSingleNav .rb-brand-wrap .rb-btn,
      #rbSingleNav .rb-brand-wrap .rb-select-sm,
      #rbSingleNav .rb-brand-suite,
      #rbSingleNav .rb-lang-select {
        white-space: nowrap !important;
        flex-shrink: 0 !important;
        padding: 6px 10px !important;
        font-size: 12px !important;
        line-height: 1.2 !important;
      }
      #rbSingleNav .rb-brand-title {
        white-space: nowrap !important;
        flex-shrink: 0 !important;
        font-size: 15px !important;
      }
      #rbSingleNav .rb-brand-tag {
        white-space: nowrap !important;
        flex-shrink: 0 !important;
        font-size: 10px !important;
      }
      @media (max-width: 900px) {
        #rbSingleNav.rb-topbar {
          padding: 7px 10px !important;
          gap: 6px !important;
        }
      }

      .rb-dd { position: relative; display: inline-block; }
      .rb-dd-menu {
        display: none; position: absolute; top: calc(100% + 6px); left: 0;
        min-width: 280px; max-height: 75vh; overflow: auto;
        background: #0f172a; border: 1px solid rgba(251, 191, 36, 0.45); border-radius: 12px;
        box-shadow: 0 16px 36px rgba(2, 6, 23, 0.65); padding: 6px; z-index: 2000;
      }
      .rb-dd.open .rb-dd-menu { display: grid; gap: 2px; }
      .rb-dd-menu a {
        padding: 8px 10px; border-radius: 8px; color: #f8fafc; text-decoration: none;
        font-size: 13px; font-weight: 500;
      }
      .rb-dd-menu a:hover { background: rgba(251, 191, 36, 0.16); color: #fef08a; }
      .rb-dd-sep { height: 1px; background: rgba(148, 163, 184, 0.25); margin: 4px 6px; }
      .rb-brand-suite {
        display: inline-flex; align-items: center; gap: 7px; padding: 4px 10px; border-radius: 11px;
        background: linear-gradient(135deg, #0f172a, #1e1b4b);
        border: 1px solid rgba(251, 191, 36, 0.55);
        box-shadow: 0 4px 0 #050811, 0 8px 18px rgba(239, 68, 68, 0.22);
        text-decoration: none; color: #fef08a !important; font-weight: 800; font-size: 11px; letter-spacing: 0.04em;
      }
      .rb-brand-suite img { width: 22px; height: 22px; border-radius: 6px; display: block; }
      .rb-lang-select {
        padding: 6px 10px; border-radius: 10px; font-size: 12px; font-weight: 700;
        background: linear-gradient(180deg, #1e293b, #0f172a); color: #fef08a;
        border: 1px solid rgba(251, 191, 36, 0.55); cursor: pointer;
        box-shadow: 0 3px 0 #050811;
      }
    `;
    document.head.appendChild(st);
  }

  const currentLang = getSavedLang();
  const pathName = window.location.pathname || '/';
  const items = [
    { href: '/', key: 'navHome', label: 'Начало' },
    { href: '/obyavi', key: 'navListings', label: 'Обяви' },
    { href: '/registraciya', key: 'navAuth', label: 'Регистрация / Брокери' },
    { href: '/abonamenti', key: 'navSubs', label: 'Дарения / Абонаменти' },
    { href: '/podkrepa', key: 'navSupport', label: 'Подкрепа Red Broker' },
    { href: '/promociq-bonus', key: 'navPromo', label: 'Промоция - Бонус' }
  ];

  const linksHtml = items.map((it) => {
    const active = pathName === it.href ? ' rb-btn-primary' : '';
    return `<a class="rb-btn${active}" href="${it.href}" data-i18n="${it.key}">${it.label}</a>`;
  }).join('');

  host.innerHTML = `
    <header class="rb-topbar" id="rbSingleNav">
      <div class="rb-brand-wrap">
        <a class="rb-brand-title" href="/" style="text-decoration:none;" data-i18n="brand">Red Broker</a>
        <span class="rb-brand-tag">REDBROCKER-AI</span>
        <div class="rb-dd" id="rbNavTgDd">
          <button type="button" class="rb-select-sm" id="rbNavTgBtn" aria-expanded="false">Telegram ▾</button>
          <div class="rb-dd-menu" role="menu">
            <a href="https://t.me/REDBORKER_AI_BOT" target="_blank" rel="noopener noreferrer">Bot (REDBORKER_AI_BOT)</a>
            <a href="https://t.me/+PIbtSzbjBylkNjE0" target="_blank" rel="noopener noreferrer">Kanal (+PIbtSzbjBylkNjE0)</a>
            <a href="https://t.me/REDBROCKER" target="_blank" rel="noopener noreferrer">Chat / Grupa (REDBROCKER)</a>
            <a href="https://t.me/REDBROCKER_APP_BOT" target="_blank" rel="noopener noreferrer">Prilojenie (REDBROCKER_APP_BOT)</a>
            <div class="rb-dd-sep"></div>
            <a href="https://www.facebook.com/" target="_blank" rel="noopener noreferrer">Facebook</a>
            <a href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer">Instagram</a>
            <a href="https://www.tiktok.com/" target="_blank" rel="noopener noreferrer">TikTok</a>
            <a href="https://www.linkedin.com/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <div class="rb-dd-sep"></div>
            <a href="https://redsoftwareteam-ltd.onrender.com/" target="_blank" rel="noopener noreferrer">REDSOFTWARETEAM-LTD</a>
            <a href="https://marauder-ai-redsoft.onrender.com/" target="_blank" rel="noopener noreferrer">MARAUDER-AI</a>
            <a href="tel:+359879101752">Obadi se: 0879101752</a>
            <a href="viber://chat?number=%2B359879813928">Viber: +359 879813928</a>
            <a href="https://t.me/+359879813928" target="_blank" rel="noopener noreferrer">Telegram: +359 879813928</a>
          </div>
        </div>
        <a class="rb-brand-suite" href="/promociq-bonus" data-i18n-title="suiteTitle" title="RED-SOFTWARE-TEAM-LTD — Cyber Sherlock App Icon">
          <img src="/icon-sherlock-dog.svg" alt="Cyber Sherlock Dog" />
          <span>RED-SOFTWARE-TEAM-LTD</span>
        </a>
        <label style="display:inline-flex;align-items:center;gap:5px;font-size:12px;color:#fef08a;">
          <span data-i18n="langLabel">Език</span>
          <select id="rbTopLangSelect" class="rb-lang-select" aria-label="Language switcher">
            <option value="bg">🇧🇬 BG</option>
            <option value="en">🇬🇧 EN</option>
            <option value="de">🇩🇪 DE</option>
            <option value="ru">🇷🇺 RU</option>
          </select>
        </label>
      </div>
      <nav class="rb-nav-wrap" aria-label="Main navigation">
        ${linksHtml}
      </nav>
    </header>
  `;

  const dd = document.getElementById('rbNavTgDd');
  const btn = document.getElementById('rbNavTgBtn');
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

  const sel = document.getElementById('rbTopLangSelect');
  if (sel) {
    sel.value = currentLang;
    sel.addEventListener('change', () => applyLang(sel.value));
  }
  applyLang(currentLang);
  window.rbSetLang = applyLang;
})();
