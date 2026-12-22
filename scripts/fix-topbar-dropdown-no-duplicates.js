const fs = require('fs');
const path = require('path');

const navPath = path.join('public', 'rb-pages.js');
if (!fs.existsSync(navPath)) {
  console.error('Missing public/rb-pages.js');
  process.exit(1);
}

const cleanCode = `(function () {
  const host = document.getElementById('rbMultiNav');
  if (!host) return;
  if (window.__RB_TOPBAR_MOUNTED__) return;
  window.__RB_TOPBAR_MOUNTED__ = true;

  const I18N = {
    bg: {
      brand: 'Red Broker',
      navHome: 'Nachalo',
      navHomeSub: 'VIP start i tursene',
      navListings: 'Obyavi',
      navListingsSub: 'Prodajbi, naemi i video',
      navAuth: 'Registraciya / Brokeri',
      navAuthSub: 'Vhod, profil i Vault',
      navSubs: 'Dareniya / Abonamenti',
      navSubsSub: '3€ / 6€ / 8€ i PayPal',
      navSupport: 'Podkrepa Red Broker',
      navSupportSub: 'Ekosistema i dareniya',
      navPromo: 'Promociya - Bonus',
      navPromoSub: 'Paketi za firmi',
      langLabel: 'Ezik'
    },
    en: {
      brand: 'Red Broker',
      navHome: 'Home',
      navHomeSub: 'VIP start & search',
      navListings: 'Listings',
      navListingsSub: 'Sales, rentals & video',
      navAuth: 'Register / Brokers',
      navAuthSub: 'Login, account & Vault',
      navSubs: 'Donate / Plans',
      navSubsSub: '3€ / 6€ / 8€ & PayPal',
      navSupport: 'Support Red Broker',
      navSupportSub: 'Ecosystem & donations',
      navPromo: 'Promo - Bonus',
      navPromoSub: 'Business packages',
      langLabel: 'Language'
    },
    de: {
      brand: 'Red Broker',
      navHome: 'Start',
      navHomeSub: 'VIP-Start & Suche',
      navListings: 'Angebote',
      navListingsSub: 'Kauf, Miete & Video',
      navAuth: 'Registrierung / Makler',
      navAuthSub: 'Login, Konto & Vault',
      navSubs: 'Spenden / Abos',
      navSubsSub: '3€ / 6€ / 8€ & PayPal',
      navSupport: 'Red Broker unterstutzen',
      navSupportSub: 'Okosystem & Spenden',
      navPromo: 'Aktion - Bonus',
      navPromoSub: 'Pakete fur Firmen',
      langLabel: 'Sprache'
    },
    ru: {
      brand: 'Red Broker',
      navHome: 'Glavnaya',
      navHomeSub: 'VIP-start i poisk',
      navListings: 'Obyavleniya',
      navListingsSub: 'Prodazha, arenda i video',
      navAuth: 'Registraciya / Brokeri',
      navAuthSub: 'Vhod, kabinet i Vault',
      navSubs: 'Donaty / Podpiski',
      navSubsSub: '3€ / 6€ / 8€ i PayPal',
      navSupport: 'Podderzhat Red Broker',
      navSupportSub: 'Ekosistema i donaty',
      navPromo: 'Akciya - Bonus',
      navPromoSub: 'Pakety dlya biznesa',
      langLabel: 'Yazyk'
    }
  };

  function getSavedLang() {
    try {
      const v = localStorage.getItem('rb_lang');
      if (v && I18N[v]) return v;
    } catch (_) {}
    const m = document.cookie.match(/(?:^|;\\s*)rb_lang=(bg|en|de|ru)/);
    return m ? m[1] : 'bg';
  }

  function applyLang(lang) {
    const code = I18N[lang] ? lang : 'bg';
    const dict = I18N[code];
    document.documentElement.lang = code;
    try { localStorage.setItem('rb_lang', code); } catch (_) {}
    document.cookie = 'rb_lang=' + code + '; path=/; max-age=31536000; SameSite=Lax';
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const k = el.getAttribute('data-i18n');
      if (dict[k]) el.textContent = dict[k];
    });
    window.dispatchEvent(new CustomEvent('rb:langchange', { detail: { lang: code, dict } }));
  }

  if (!document.getElementById('rb-clean-topbar-css')) {
    const st = document.createElement('style');
    st.id = 'rb-clean-topbar-css';
    st.textContent = \`
      html, body {
        background: radial-gradient(circle at 12% 10%, rgba(245, 158, 11, 0.20), transparent 40%),
                    radial-gradient(circle at 88% 16%, rgba(239, 68, 68, 0.18), transparent 42%),
                    radial-gradient(circle at 50% 95%, rgba(56, 189, 248, 0.16), transparent 48%),
                    #07090f !important;
        color: #f8fafc !important;
        color-scheme: dark !important;
        font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
      }
      #rbSingleNav.rb-topbar {
        display: flex !important;
        align-items: center !important;
        justify-content: space-between !important;
        flex-wrap: wrap !important;
        gap: 10px !important;
        padding: 10px 16px !important;
        background: linear-gradient(180deg, rgba(17, 24, 39, 0.98), rgba(9, 13, 22, 0.99)) !important;
        border-bottom: 1px solid rgba(251, 191, 36, 0.35) !important;
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.65) !important;
        position: sticky;
        top: 0;
        z-index: 2000;
        overflow: visible !important;
      }
      #rbSingleNav .rb-brand-wrap {
        display: inline-flex !important;
        align-items: center !important;
        flex-wrap: wrap !important;
        gap: 8px !important;
      }
      #rbSingleNav .rb-brand-title {
        color: #fef08a !important;
        font-weight: 800;
        font-size: 16px;
        white-space: nowrap;
      }
      #rbSingleNav .rb-brand-tag {
        padding: 3px 8px;
        border-radius: 999px;
        font-size: 10px;
        font-weight: 800;
        background: rgba(239, 68, 68, 0.22);
        border: 1px solid rgba(251, 191, 36, 0.45);
        color: #fde68a;
        white-space: nowrap;
      }
      #rbNavTgDd.rb-dd {
        position: relative !important;
        display: inline-block !important;
        flex-shrink: 0 !important;
      }
      #rbNavTgDd .rb-dd-menu {
        display: none !important;
        position: absolute !important;
        top: calc(100% + 8px) !important;
        left: 0 !important;
        min-width: 290px !important;
        max-width: min(92vw, 360px) !important;
        max-height: 75vh !important;
        overflow-y: auto !important;
        background: #0f172a !important;
        border: 1px solid rgba(251, 191, 36, 0.55) !important;
        border-radius: 12px !important;
        box-shadow: 0 20px 44px rgba(2, 6, 23, 0.88) !important;
        padding: 6px !important;
        z-index: 4000 !important;
      }
      #rbNavTgDd.open .rb-dd-menu {
        display: flex !important;
        flex-direction: column !important;
        gap: 2px !important;
      }
      #rbNavTgDd .rb-dd-menu a {
        display: block !important;
        padding: 8px 10px !important;
        border-radius: 8px !important;
        color: #f8fafc !important;
        text-decoration: none !important;
        font-size: 13px !important;
        white-space: nowrap !important;
      }
      #rbNavTgDd .rb-dd-menu a:hover {
        background: rgba(251, 191, 36, 0.16) !important;
        color: #fef08a !important;
      }
      #rbNavTgDd .rb-dd-sep {
        height: 1px !important;
        background: rgba(148, 163, 184, 0.25) !important;
        margin: 4px 6px !important;
      }
      .rb-brand-suite {
        display: inline-flex; align-items: center; gap: 7px; padding: 6px 11px; border-radius: 11px;
        background: linear-gradient(135deg, #0f172a, #1e1b4b);
        border: 1px solid rgba(251, 191, 36, 0.55);
        box-shadow: 0 4px 0 #050811;
        text-decoration: none; color: #fef08a !important; font-weight: 800; font-size: 11px;
        white-space: nowrap; flex-shrink: 0;
      }
      .rb-brand-suite img { width: 20px; height: 20px; border-radius: 5px; display: block; }
      .rb-lang-wrap { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; color: #fef08a; flex-shrink: 0; }
      .rb-lang-select {
        padding: 6px 10px; border-radius: 10px; font-size: 12px; font-weight: 700;
        background: linear-gradient(180deg, #1e293b, #0f172a); color: #fef08a;
        border: 1px solid rgba(251, 191, 36, 0.55); cursor: pointer;
      }
      .rb-hub-tiles {
        max-width: 1180px; margin: 14px auto 6px; padding: 0 14px;
        display: grid; grid-template-columns: repeat(auto-fit, minmax(175px, 1fr)); gap: 10px;
      }
      .rb-hub-tile {
        display: flex; flex-direction: column; justify-content: space-between; gap: 4px;
        padding: 13px 14px; border-radius: 15px; text-decoration: none; color: #f8fafc !important;
        background: linear-gradient(155deg, rgba(30, 41, 59, 0.96), rgba(15, 23, 42, 0.99));
        border: 1px solid rgba(251, 191, 36, 0.36);
        box-shadow: 0 6px 0 #050811, 0 14px 28px rgba(0, 0, 0, 0.52);
        transition: transform 0.14s ease, border-color 0.14s ease;
      }
      .rb-hub-tile:hover { transform: translateY(-3px); border-color: #fbbf24; }
      .rb-hub-tile.active { background: linear-gradient(160deg, #991b1b, #450a0a); border-color: #fef08a; }
      .rb-hub-title { font-size: 14px; font-weight: 800; color: #fef08a; line-height: 1.2; }
      .rb-hub-sub { font-size: 11px; color: #cbd5e1; line-height: 1.25; }
    \`;
    document.head.appendChild(st);
  }

  const currentLang = getSavedLang();
  const pathName = window.location.pathname || '/';
  const tiles = [
    { href: '/', titleKey: 'navHome', subKey: 'navHomeSub', title: 'Nachalo', sub: 'VIP start i tursene' },
    { href: '/obyavi', titleKey: 'navListings', subKey: 'navListingsSub', title: 'Obyavi', sub: 'Prodajbi, naemi i video' },
    { href: '/registraciya', titleKey: 'navAuth', subKey: 'navAuthSub', title: 'Registraciya / Brokeri', sub: 'Vhod, profil i Vault' },
    { href: '/abonamenti', titleKey: 'navSubs', subKey: 'navSubsSub', title: 'Dareniya / Abonamenti', sub: '3€ / 6€ / 8€ i PayPal' },
    { href: '/podkrepa', titleKey: 'navSupport', subKey: 'navSupportSub', title: 'Podkrepa Red Broker', sub: 'Ekosistema i dareniya' },
    { href: '/promociq-bonus', titleKey: 'navPromo', subKey: 'navPromoSub', title: 'Promociya - Bonus', sub: 'Paketi za firmi' }
  ];

  const tilesHtml = tiles.map((t) => {
    const active = pathName === t.href ? ' active' : '';
    return \`<a class="rb-hub-tile\${active}" href="\${t.href}">
      <span class="rb-hub-title" data-i18n="\${t.titleKey}">\${t.title}</span>
      <span class="rb-hub-sub" data-i18n="\${t.subKey}">\${t.sub}</span>
    </a>\`;
  }).join('');

  host.innerHTML = \`
    <header class="rb-topbar" id="rbSingleNav">
      <div class="rb-brand-wrap">
        <a class="rb-brand-title" href="/" style="text-decoration:none;" data-i18n="brand">Red Broker</a>
        <span class="rb-brand-tag">REDBROCKER-AI</span>
        <div class="rb-dd" id="rbNavTgDd">
          <button type="button" class="rb-select-sm" id="rbNavTgBtn" aria-expanded="false">Telegram ▾</button>
          <div class="rb-dd-menu" role="menu">
            <a href="/promociq-bonus?from=menu&item=promo-bonus"><strong>Promociya - Bonus (Vsichki uslugi)</strong></a>
            <a href="/promociq-bonus?from=menu&item=site-50">Sait — 50 EUR</a>
            <a href="/promociq-bonus?from=menu&item=app-50">Prilojenie — 50 EUR</a>
            <a href="/promociq-bonus?from=menu&item=seo-30">SEO — 30 EUR</a>
            <a href="/promociq-bonus?from=menu&item=bot-30">Bot — 30 EUR</a>
            <a href="/abonamenti?plan=standard">Abonament Standard — 3 EUR</a>
            <a href="/abonamenti?plan=monitoring">Abonament Monitoring — 6 EUR</a>
            <a href="/abonamenti?plan=vip">Abonament VIP — 8 EUR</a>
            <a href="/podkrepa">Podkrepa / Dareniya (PayPal)</a>
            <div class="rb-dd-sep"></div>
            <a href="https://t.me/REDBORKER_AI_BOT" target="_blank" rel="noopener noreferrer">Telegram Bot (REDBORKER_AI_BOT)</a>
            <a href="https://t.me/+PIbtSzbjBylkNjE0" target="_blank" rel="noopener noreferrer">Telegram Kanal (+PIbtSzbjBylkNjE0)</a>
            <a href="https://t.me/REDBROCKER" target="_blank" rel="noopener noreferrer">Telegram Chat / Grupa (REDBROCKER)</a>
            <a href="https://t.me/REDBROCKER_APP_BOT" target="_blank" rel="noopener noreferrer">Telegram Prilojenie (REDBROCKER_APP_BOT)</a>
            <div class="rb-dd-sep"></div>
            <a href="https://www.facebook.com/" target="_blank" rel="noopener noreferrer">Facebook</a>
            <a href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer">Instagram</a>
            <a href="https://www.tiktok.com/" target="_blank" rel="noopener noreferrer">TikTok</a>
            <a href="https://www.linkedin.com/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <div class="rb-dd-sep"></div>
            <a href="https://redsoftwareteam-ltd.onrender.com/" target="_blank" rel="noopener noreferrer">RED-SOFTWARE-TEAM-LTD</a>
            <a href="https://marauder-ai-redsoft.onrender.com/" target="_blank" rel="noopener noreferrer">MARAUDER-AI</a>
            <a href="tel:+359879101752">Obadi se: 0879101752</a>
            <a href="viber://chat?number=%2B359879813928">Viber: +359 879813928</a>
            <a href="https://t.me/+359879813928" target="_blank" rel="noopener noreferrer">Telegram: +359 879813928</a>
          </div>
        </div>
        <a class="rb-brand-suite" href="/promociq-bonus?from=badge" title="RED-SOFTWARE-TEAM-LTD">
          <img src="/icon-sherlock-dog.svg" alt="Cyber Sherlock Dog" />
          <span>RED-SOFTWARE-TEAM-LTD</span>
        </a>
      </div>
      <div class="rb-lang-wrap">
        <span data-i18n="langLabel">Ezik</span>
        <select id="rbTopLangSelect" class="rb-lang-select" aria-label="Language switcher">
          <option value="bg">BG</option>
          <option value="en">EN</option>
          <option value="de">DE</option>
          <option value="ru">RU</option>
        </select>
      </div>
    </header>
    <nav class="rb-hub-tiles" aria-label="Osnovni sekcii">
      \${tilesHtml}
    </nav>
  \`;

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
`;

fs.writeFileSync(navPath, cleanCode, 'utf8');
console.log('OK: Rebuilt public/rb-pages.js cleanly without duplicated dropdown links');
