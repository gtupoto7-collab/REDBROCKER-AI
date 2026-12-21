(function () {
  const PAGES = [
    { href: '/', label: 'Nachalo' },
    { href: '/obyavi', label: 'Obyavi' },
    { href: '/registraciya', label: 'Registraciya / Brokeri' },
    { href: '/abonamenti', label: 'Donate / Abonamenti' },
    { href: '/podkrepa', label: 'Podkrepa Red Broker' }
  ];

  function renderNav() {
    const host = document.getElementById('rbMultiNav');
    if (!host) return;
    const path = window.location.pathname.replace(/\/+$/, '') || '/';
    host.innerHTML = [
      '<header class="rb-topbar">',
      '  <div class="rb-brand-wrap"><span class="rb-brand-title">Red Broker</span><span class="rb-brand-tag">REDBROCKER-AI</span></div>',
      '  <nav class="rb-nav-wrap">',
      PAGES.map((p) => {
        const active = path === p.href ? ' rb-btn-primary' : '';
        return `<a class="rb-btn${active}" href="${p.href}">${p.label}</a>`;
      }).join(''),
      '  </nav>',
      '</header>'
    ].join('');
  }

  document.addEventListener('DOMContentLoaded', renderNav);
})();
