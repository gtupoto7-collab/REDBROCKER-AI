const fs = require('fs');
const path = require('path');

const idxPath = path.join('public', 'index.html');
const backupDir = path.join('backups', 'v5-4png');
fs.mkdirSync(backupDir, { recursive: true });

if (!fs.existsSync(idxPath)) {
  console.error('Missing public/index.html');
  process.exit(1);
}

const stamp = new Date().toISOString().replace(/[:.]/g, '-');
fs.copyFileSync(idxPath, path.join(backupDir, `index-${stamp}.html`));

let html = fs.readFileSync(idxPath, 'utf8');

// Премахваме стар дублиран блок от края на body, ако съществува
html = html.replace(/<section id="rbProHeroBanner"[\s\S]*?<\/script>\s*/g, '');
html = html.replace(/<style id="rb-pro-v5-layout-css">[\s\S]*?<\/style>\s*/g, '');

const css4 = `
<style id="rb-4png-layout-css">
  #rb4Shell {
    max-width: 1536px;
    margin: 12px auto 22px;
    padding: 0 14px;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .rb4-hero {
    position: relative;
    min-height: 230px;
    border-radius: 20px;
    overflow: hidden;
    border: 1px solid rgba(255, 23, 56, 0.55);
    box-shadow: 0 18px 46px rgba(0, 0, 0, 0.72), 0 0 28px rgba(255, 23, 56, 0.2);
    background:
      linear-gradient(90deg, rgba(7, 8, 13, 0.94) 0%, rgba(7, 8, 13, 0.45) 52%, rgba(7, 8, 13, 0.92) 100%),
      url('/assets/bg-2.jpg') center/cover no-repeat,
      url('/assets/hero-villa.jpg') center/cover no-repeat;
    padding: 24px 28px;
    display: grid;
    grid-template-columns: 1.35fr auto 320px;
    align-items: center;
    gap: 18px;
  }
  .rb4-hero h1 {
    margin: 0 0 6px;
    font-size: clamp(28px, 3.4vw, 46px);
    font-weight: 900;
    font-style: italic;
    color: #fff;
  }
  .rb4-hero h1 span { color: #ff1738; text-shadow: 0 0 24px rgba(255, 23, 56, 0.85); }
  .rb4-hero-badges {
    display: flex; flex-wrap: wrap; gap: 14px; margin-top: 12px;
    font-size: 13px; color: #e2e8f0;
  }
  .rb4-map-glow {
    width: 175px; height: 112px; object-fit: contain;
    border-radius: 12px; filter: drop-shadow(0 0 16px rgba(255, 23, 56, 0.65));
  }
  .rb4-ai-card {
    display: flex; align-items: center; justify-content: space-between; gap: 12px;
    padding: 14px 16px; border-radius: 16px;
    background: rgba(14, 17, 29, 0.88);
    border: 1px solid rgba(255, 23, 56, 0.65);
    box-shadow: 0 0 24px rgba(255, 23, 56, 0.25);
  }
  .rb4-ai-card img { width: 70px; height: 70px; border-radius: 12px; object-fit: cover; }
  .rb4-vip-band {
    display: grid; grid-template-columns: 245px 1fr; gap: 14px;
    padding: 14px; border-radius: 20px;
    background: linear-gradient(180deg, rgba(22, 18, 20, 0.96), rgba(9, 11, 18, 0.98));
    border: 1px solid rgba(255, 211, 107, 0.42);
  }
  .rb4-vip-crest {
    border-radius: 16px; padding: 18px; text-align: center;
    display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px;
    background: radial-gradient(circle at top, rgba(255, 211, 107, 0.22), rgba(16, 19, 31, 0.95) 75%);
    border: 1px solid rgba(255, 211, 107, 0.58);
  }
  .rb4-vip-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
  .rb4-vip-card {
    position: relative; border-radius: 16px; overflow: hidden;
    background: #101522; border: 1px solid rgba(255, 211, 107, 0.45);
    transition: transform 0.25s ease, box-shadow 0.25s ease;
  }
  .rb4-vip-card:hover { transform: translateY(-5px); box-shadow: 0 14px 32px rgba(255, 211, 107, 0.24); }
  .rb4-vip-tag {
    position: absolute; top: 8px; left: 8px; padding: 3px 9px; border-radius: 8px;
    background: linear-gradient(135deg, #ffe69a, #b98728); color: #1b1204;
    font-weight: 900; font-size: 11px;
  }
  .rb4-vip-card img { width: 100%; height: 138px; object-fit: cover; display: block; }
  .rb4-vip-body { padding: 10px 12px; font-size: 13px; }
  .rb4-stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
  .rb4-stat {
    padding: 14px 16px; border-radius: 15px;
    background: linear-gradient(160deg, #161b2b, #0a0d17);
    border: 1px solid rgba(255, 23, 56, 0.36);
    display: flex; align-items: center; gap: 12px;
  }
  .rb4-plans-bar {
    display: grid; grid-template-columns: 1.15fr repeat(3, 1fr); gap: 12px;
    padding: 14px; border-radius: 20px;
    background: linear-gradient(90deg, rgba(25, 16, 20, 0.96), rgba(11, 14, 24, 0.98));
    border: 1px solid rgba(255, 211, 107, 0.45);
  }
  .rb4-plan { padding: 14px 16px; border-radius: 16px; background: #101524; }
  .rb4-plan.std { border: 1.5px solid #38bdf8; box-shadow: 0 0 22px rgba(56, 189, 248, 0.22); }
  .rb4-plan.mon { border: 1.5px solid #c084fc; box-shadow: 0 0 22px rgba(192, 132, 252, 0.22); }
  .rb4-plan.vip { border: 1.5px solid #ffd36b; box-shadow: 0 0 24px rgba(255, 211, 107, 0.26); }
  @media (max-width: 1120px) {
    .rb4-hero, .rb4-vip-band, .rb4-plans-bar { grid-template-columns: 1fr; }
    .rb4-vip-grid, .rb4-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .rb4-map-glow { display: none; }
  }
  @media (max-width: 640px) {
    .rb4-vip-grid, .rb4-stats { grid-template-columns: 1fr; }
  }
</style>
`;

const markup4 = `
<section id="rb4Shell" aria-label="REDBROCKER-AI PRO 4.png layout">
  <div class="rb4-hero">
    <div>
      <h1>Намери <span>своя имот</span></h1>
      <div style="color:#cbd5e1;font-size:16px;">Продажба, наем и инвестиции в цяла България</div>
      <div class="rb4-hero-badges">
        <span>✓ Реални обяви</span>
        <span>✓ Проверени брокери</span>
        <span>✓ Сигурни плащания</span>
        <span>✓ AI търсене</span>
      </div>
    </div>
    <img class="rb4-map-glow" src="/assets/bulgaria-map.svg" alt="Карта на България" onerror="this.style.display='none'">
    <div class="rb4-ai-card">
      <div>
        <div style="font-weight:900;color:#ffd36b;">REDBROCKER-AI</div>
        <div style="font-size:12px;color:#cbd5e1;margin-bottom:8px;">Твоят AI асистент за имоти</div>
        <a class="rb-btn rb-btn-primary" href="#chatBox" style="padding:7px 12px;font-size:12px;">Попитай AI &gt;</a>
      </div>
      <img src="/assets/ai-agent.svg" alt="REDBROCKER-AI" onerror="this.style.display='none'">
    </div>
  </div>

  <div class="rb4-vip-band">
    <aside class="rb4-vip-crest">
      <div style="font-size:34px;">👑</div>
      <div style="font-weight:900;font-size:19px;color:#ffd36b;">VIP ОБЯВИ</div>
      <div style="font-size:12px;color:#cbd5e1;">Премиум имоти от наши брокери и агенции</div>
      <a class="rb-btn" href="/obyavi?vip=1" style="border-color:#ffd36b;color:#ffd36b;">Виж всички VIP &gt;</a>
    </aside>
    <div class="rb4-vip-grid" id="rb4VipCards">
      <article class="rb4-vip-card">
        <span class="rb4-vip-tag">VIP</span>
        <img src="/assets/vip-villa.jpg" alt="Луксозна къща — Бояна">
        <div class="rb4-vip-body"><strong>Луксозна къща — Бояна</strong><div style="color:#aab1c2;">София, Бояна • 320 кв.м</div><div style="color:#ffd36b;font-weight:900;">760 000 €</div></div>
      </article>
      <article class="rb4-vip-card">
        <span class="rb4-vip-tag">VIP</span>
        <img src="/assets/vip-apartment.jpg" alt="Премиум апартамент">
        <div class="rb4-vip-body"><strong>Премиум апартамент</strong><div style="color:#aab1c2;">София, Лозенец • 180 кв.м</div><div style="color:#ffd36b;font-weight:900;">420 000 €</div></div>
      </article>
      <article class="rb4-vip-card">
        <span class="rb4-vip-tag">VIP</span>
        <img src="/assets/bg-1.jpg" alt="Ново строителство">
        <div class="rb4-vip-body"><strong>Ново строителство</strong><div style="color:#aab1c2;">София, Младост 4 • 98 кв.м</div><div style="color:#ffd36b;font-weight:900;">210 000 €</div></div>
      </article>
      <article class="rb4-vip-card">
        <span class="rb4-vip-tag">VIP</span>
        <img src="/assets/vip-office.jpg" alt="Инвестиционен имот">
        <div class="rb4-vip-body"><strong>Инвестиционен имот</strong><div style="color:#aab1c2;">София, Център • 450 кв.м</div><div style="color:#ffd36b;font-weight:900;">1 250 000 €</div></div>
      </article>
    </div>
  </div>

  <div class="rb4-stats">
    <div class="rb4-stat"><span>👥</span><div><strong id="rb4StatUsers">—</strong><div style="font-size:12px;color:#aab1c2;">Регистрирани потребители</div></div></div>
    <div class="rb4-stat"><span>🏠</span><div><strong id="rb4StatListings">—</strong><div style="font-size:12px;color:#aab1c2;">Активни обяви</div></div></div>
    <div class="rb4-stat"><span>👑</span><div><strong id="rb4StatFree">— / 1000</strong><div style="font-size:12px;color:#aab1c2;">FREE промо места</div></div></div>
    <div class="rb4-stat"><span>🛡️</span><div><strong>PayPal</strong><div style="font-size:12px;color:#aab1c2;">Сигурни плащания</div></div></div>
  </div>

  <div class="rb4-plans-bar">
    <div style="display:flex;flex-direction:column;justify-content:center;padding:6px 10px;">
      <div style="font-size:20px;font-weight:900;color:#ffd36b;">👑 Избери своя абонаментен план</div>
      <div style="font-size:13px;color:#cbd5e1;">Повече видимост, повече обяви и приоритет</div>
    </div>
    <a class="rb4-plan std" href="/abonamenti?plan=standard" style="text-decoration:none;color:#fff;">
      <div style="color:#38bdf8;font-weight:900;">STANDARD</div>
      <div style="font-size:24px;font-weight:900;">3 € <span style="font-size:12px;color:#cbd5e1;">/месец</span></div>
      <div style="font-size:12px;color:#cbd5e1;">✓ до 50 обяви</div>
    </a>
    <a class="rb4-plan mon" href="/abonamenti?plan=monitoring" style="text-decoration:none;color:#fff;">
      <div style="color:#c084fc;font-weight:900;">MONITORING</div>
      <div style="font-size:24px;font-weight:900;">6 € <span style="font-size:12px;color:#cbd5e1;">/месец</span></div>
      <div style="font-size:12px;color:#cbd5e1;">✓ до 250 обяви + мониторинг</div>
    </a>
    <a class="rb4-plan vip" href="/abonamenti?plan=vip" style="text-decoration:none;color:#fff;">
      <div style="color:#ffd36b;font-weight:900;">VIP TOP 100</div>
      <div style="font-size:24px;font-weight:900;">8 € <span style="font-size:12px;color:#cbd5e1;">/месец</span></div>
      <div style="font-size:12px;color:#cbd5e1;">✓ до 100 обяви + приоритет</div>
    </a>
  </div>
</section>

<script id="rb-4png-live-hydrate">
(async function () {
  try {
    const [qRes, lRes] = await Promise.all([
      fetch('/api/subscriptions/quota'),
      fetch('/api/listings')
    ]);
    if (qRes.ok) {
      const q = await qRes.json();
      const used = Number(q.totalPromoCount ?? 0);
      const rem = Number(q.promoRemaining ?? 1000);
      const elFree = document.getElementById('rb4StatFree');
      if (elFree) elFree.textContent = used + ' / ' + (used + rem);
    }
    if (lRes.ok) {
      const d = await lRes.json();
      const items = Array.isArray(d.internal) ? d.internal : [];
      const elList = document.getElementById('rb4StatListings');
      const elUsers = document.getElementById('rb4StatUsers');
      if (elList) elList.textContent = String(items.length);
      if (elUsers) elUsers.textContent = 'LIVE';
    }
  } catch (_) {}
})();
</script>
`;

if (!html.includes('rb-4png-layout-css') && html.includes('</head>')) {
  html = html.replace('</head>', css4 + '\n</head>');
}
if (!html.includes('id="rb4Shell"')) {
  if (/<main[^>]*>/i.test(html)) {
    html = html.replace(/<main([^>]*)>/i, '<main$1>\n' + markup4);
  } else if (html.includes('</body>')) {
    html = html.replace('</body>', markup4 + '\n</body>');
  }
}

fs.writeFileSync(idxPath, html, 'utf8');
console.log('OK: Synced public/index.html with 4.png layout inside main flow');
