(function () {
  const LINKS = {
    channel: 'https://t.me/+PIbtSzbjBylkNjE0',
    bot: 'https://t.me/REDBORKER_AI_BOT',
    chat: 'https://t.me/REDBROCKER',
    appBot: 'https://t.me/REDBROCKER_APP_BOT',
    redsoft: 'https://redsoftwareteam-ltd.onrender.com/',
    hosting: 'https://redsoftwareteam-hosting-monitoring.onrender.com/',
    marauder: 'https://marauder-ai-redsoft.onrender.com/',
    facebook: 'https://www.facebook.com/profile.php?id=61596111536282',
    youtube: 'https://www.youtube.com/@RED-SOFTWARE-TEAM-BULGARIA',
    tiktok: 'https://www.tiktok.com/@redostwareteam',
    linkedin: 'https://www.linkedin.com/in/daniel-danailo-621267456/',
    instagram: 'https://www.instagram.com/redsoftwareteam/',
    phone: 'tel:+359879813928',
    viber: 'viber://chat?number=%2B359879813928',
    telegramPhone: 'https://t.me/+359879813928',
    promo: '/promociq-bonus'
  };

  const PAGES = [
    { href: '/', label: 'Nachalo' },
    { href: '/obyavi', label: 'Obyavi' },
    { href: '/registraciya', label: 'Registraciya / Brokeri' },
    { href: '/abonamenti', label: 'Donate / Abonamenti' },
    { href: '/podkrepa', label: 'Podkrepa Red Broker' },
    { href: '/promociq-bonus', label: 'Promociq - Bonus' }
  ];

  function ensureStyles() {
    if (document.getElementById('rbMultipageFallbackCss')) return;
    const style = document.createElement('style');
    style.id = 'rbMultipageFallbackCss';
    style.textContent = `
      .rb-topbar{position:sticky;top:0;z-index:999;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;padding:10px 16px;background:#fff;border-bottom:1px solid #cbd5e1;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
      .rb-brand-wrap,.rb-nav-wrap{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
      .rb-brand-title{font-weight:800;font-size:16px;color:#0f172a}
      .rb-brand-tag{font-size:11px;padding:2px 8px;border-radius:999px;background:#fee2e2;color:#991b1b;font-weight:700}
      .rb-btn{padding:6px 11px;border-radius:7px;border:1px solid #cbd5e1;background:#fff;color:#0f172a;font-size:12px;font-weight:600;text-decoration:none;cursor:pointer;display:inline-flex;align-items:center;gap:6px}
      .rb-btn-primary{background:#b91c1c;border-color:#b91c1c;color:#fff}
      .rb-select-sm{padding:6px 9px;border-radius:7px;border:1px solid #cbd5e1;background:#f8fafc;color:#0f172a;font-size:12px;font-weight:600;cursor:pointer}
      .rb-dropdown{position:relative;display:inline-block}
      .rb-dropdown-menu{display:none;position:absolute;top:110%;left:0;min-width:220px;background:#fff;border:1px solid #cbd5e1;border-radius:8px;box-shadow:0 10px 25px rgba(15,23,42,.12);padding:6px;z-index:1000}
      .rb-dropdown.open .rb-dropdown-menu{display:flex;flex-direction:column;gap:4px}
      .rb-dropdown-menu a{padding:8px 10px;border-radius:6px;color:#0f172a;text-decoration:none;font-size:12px;font-weight:600}
      .rb-dropdown-menu a:hover{background:#fef2f2;color:#991b1b}
    `;
    document.head.appendChild(style);
  }

  function renderNav() {
    ensureStyles();
    const host = document.getElementById('rbMultiNav');
    if (!host) return;
    const current = window.location.pathname.replace(/\/+$/, '') || '/';

    host.innerHTML = `
      <header class="rb-topbar">
        <div class="rb-brand-wrap">
          <a class="rb-brand-title" href="/" style="text-decoration:none;">Red Broker</a>
          <span class="rb-brand-tag">REDBROCKER-AI</span>
          <div class="rb-dropdown" id="rbTgDropdown">
            <button type="button" class="rb-select-sm" id="rbTgDropdownBtn">Telegram ▾</button>
            <div class="rb-dropdown-menu" role="menu">
              <a href="${LINKS.bot}" target="_blank" rel="noopener noreferrer">Bot (REDBORKER_AI_BOT)</a>
              <a href="${LINKS.channel}" target="_blank" rel="noopener noreferrer">Kanal (+PIbtSzbjBylkNjE0)</a>
              <a href="${LINKS.chat}" target="_blank" rel="noopener noreferrer">Chat / Grupa (REDBROCKER)</a>
              <a href="${LINKS.appBot}" target="_blank" rel="noopener noreferrer">Свали приложението (REDBROCKER_APP_BOT)</a>
              <a href="${LINKS.redsoft}" target="_blank" rel="noopener noreferrer">REDSOFTWARETEAM-LTD</a>
              <a href="${LINKS.hosting}" target="_blank" rel="noopener noreferrer">Hosting &amp; Monitoring</a>
              <a href="${LINKS.marauder}" target="_blank" rel="noopener noreferrer">MARAUDER-AI</a>
              <a href="https://www.facebook.com/profile.php?id=61596111536282" target="_blank" rel="noopener noreferrer">Facebook — RED SOFTWARE TEAM</a>
              <a href="https://www.youtube.com/@RED-SOFTWARE-TEAM-BULGARIA" target="_blank" rel="noopener noreferrer">YouTube — @RED-SOFTWARE-TEAM-BULGARIA</a>
              <a href="https://www.tiktok.com/@redostwareteam" target="_blank" rel="noopener noreferrer">TikTok — @redostwareteam</a>
              <a href="https://www.linkedin.com/in/daniel-danailo-621267456/" target="_blank" rel="noopener noreferrer">LinkedIn — Daniel Danailov</a>
              <a href="https://www.instagram.com/redsoftwareteam/" target="_blank" rel="noopener noreferrer">Instagram — @redsoftwareteam</a>
              <a href="tel:+359879101752">Obadi se: 0879101752</a>
              <a href="viber://chat?number=%2B359879813928">Viber: +359 879813928</a>
          <a href="https://t.me/+359879813928" target="_blank" rel="noopener noreferrer">Telegram (nomer): +359 879813928</a>
            </div>
          </div>
        </div>
        <nav class="rb-nav-wrap">
          ${PAGES.map((p) => `<a class="rb-btn${current === p.href ? ' rb-btn-primary' : ''}" href="${p.href}">${p.label}</a>`).join('')}
        </nav>
      </header>
    `;

    const dd = document.getElementById('rbTgDropdown');
    const btn = document.getElementById('rbTgDropdownBtn');
    if (dd && btn) {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        dd.classList.toggle('open');
      });
      document.addEventListener('click', () => dd.classList.remove('open'));
    }
  }

  document.addEventListener('DOMContentLoaded', renderNav);
})();
