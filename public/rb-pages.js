(function () {
  const host = document.getElementById('rbMultiNav');
  if (!host) return;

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
      </div>
      <nav class="rb-nav-wrap" aria-label="Main navigation">
        ${linksHtml}
      </nav>
    </header>
  `;
})();
