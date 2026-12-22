(function () {
  const host = document.getElementById('rbMultiNav');
  if (!host) return;

  if (!document.getElementById('rb-dd-css')) {
    const st = document.createElement('style');
    st.id = 'rb-dd-css';
    st.textContent = `
      .rb-dd { position: relative; display: inline-block; }
      .rb-dd-menu {
        display: none; position: absolute; top: calc(100% + 6px); left: 0;
        min-width: 280px; max-height: 75vh; overflow: auto;
        background: #fff; border: 1px solid #cbd5e1; border-radius: 10px;
        box-shadow: 0 12px 30px rgba(15, 23, 42, 0.16); padding: 6px; z-index: 2000;
      }
      .rb-dd.open .rb-dd-menu { display: grid; gap: 2px; }
      .rb-dd-menu a {
        padding: 8px 10px; border-radius: 7px; color: #0f172a; text-decoration: none;
        font-size: 13px; font-weight: 500;
      }
      .rb-dd-menu a:hover { background: #f1f5f9; }
      .rb-dd-sep { height: 1px; background: #e2e8f0; margin: 4px 6px; }
    `;
    document.head.appendChild(st);
  }

  const path = window.location.pathname || '/';
  const items = [
    { href: '/', label: 'Nachalo' },
    { href: '/obyavi', label: 'Obyavi' },
    { href: '/registraciya', label: 'Registraciya / Brokeri' },
    { href: '/abonamenti', label: 'Donate / Abonamenti' },
    { href: '/podkrepa', label: 'Podkrepa Red Broker' },
    { href: '/promociq-bonus', label: 'Promociq - Bonus' }
  ];

  const linksHtml = items.map((it) => {
    const active = path === it.href ? ' rb-btn-primary' : '';
    return `<a class="rb-btn${active}" href="${it.href}">${it.label}</a>`;
  }).join('');

  host.innerHTML = `
    <header class="rb-topbar" id="rbSingleNav">
      <div class="rb-brand-wrap">
        <a class="rb-brand-title" href="/" style="text-decoration:none;">Red Broker</a>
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
        <a class="rb-brand-suite" href="/promociq-bonus" title="RED-SOFTWARE-TEAM-LTD — Cyber Sherlock App Icon"><img src="/icon-sherlock-dog.svg" alt="Cyber Sherlock Dog" /><span>RED-SOFTWARE-TEAM-LTD</span></a>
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
})();
