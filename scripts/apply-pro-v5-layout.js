const fs = require('fs');
const path = require('path');

const idxPath = path.join('public', 'index.html');
const backupDir = path.join('backups', 'pro-v5-layout');
fs.mkdirSync(backupDir, { recursive: true });

if (!fs.existsSync(idxPath)) {
  console.error('Липсва public/index.html');
  process.exit(1);
}

const stamp = new Date().toISOString().replace(/[:.]/g, '-');
fs.copyFileSync(idxPath, path.join(backupDir, `index-${stamp}.html`));

let html = fs.readFileSync(idxPath, 'utf8');

const styleBlock = `
<style id="rb-pro-v5-layout-css">
  #rbProHeroBanner {
    position: relative;
    max-width: 1450px;
    margin: 14px auto 18px;
    padding: 28px 30px;
    border-radius: 22px;
    overflow: hidden;
    border: 1px solid rgba(255, 23, 56, 0.48);
    box-shadow: 0 18px 48px rgba(0, 0, 0, 0.68), 0 0 28px rgba(255, 23, 56, 0.16);
    background:
      linear-gradient(90deg, rgba(7, 8, 13, 0.94) 0%, rgba(7, 8, 13, 0.62) 55%, rgba(7, 8, 13, 0.92) 100%),
      url('/assets/bg-2.jpg') center/cover no-repeat,
      url('/assets/hero-villa.jpg') center/cover no-repeat;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
    flex-wrap: wrap;
  }
  #rbProHeroBanner h1 {
    margin: 0 0 6px;
    font-size: clamp(28px, 3.6vw, 48px);
    font-weight: 900;
    color: #fff;
  }
  #rbProHeroBanner h1 span { color: #ff1738; text-shadow: 0 0 24px rgba(255, 23, 56, 0.7); }
  #rbProHeroBanner p { margin: 0; color: #cbd5e1; font-size: 16px; }
  .rb-pro-hero-ai {
    display: flex; align-items: center; gap: 14px;
    padding: 14px 18px; border-radius: 16px;
    background: rgba(16, 19, 31, 0.86);
    border: 1px solid rgba(255, 211, 107, 0.48);
  }
  #rbProShowcaseWrap {
    max-width: 1450px;
    margin: 18px auto 26px;
    display: flex;
    flex-direction: column;
    gap: 18px;
  }
  .rb-pro-vip-row {
    display: grid;
    grid-template-columns: 240px 1fr;
    gap: 16px;
  }
  .rb-pro-crown-box {
    border-radius: 20px;
    padding: 22px;
    display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px;
    text-align: center;
    background: radial-gradient(circle at top, rgba(255, 211, 107, 0.22), rgba(16, 19, 31, 0.96) 72%);
    border: 1.5px solid rgba(255, 211, 107, 0.65);
  }
  .rb-pro-vip-cards {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 14px;
  }
  .rb-pro-vip-tile {
    border-radius: 18px; overflow: hidden;
    background: linear-gradient(160deg, #171d2d, #090d17);
    border: 1px solid rgba(255, 211, 107, 0.5);
    transition: transform 0.25s ease, box-shadow 0.25s ease;
  }
  .rb-pro-vip-tile:hover { transform: translateY(-5px); box-shadow: 0 14px 32px rgba(255, 211, 107, 0.24); }
  .rb-pro-vip-tile img { width: 100%; height: 148px; object-fit: cover; display: block; }
  .rb-pro-vip-tile .body { padding: 12px 14px; }
  .rb-pro-stats-grid {
    display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px;
  }
  .rb-pro-stat-card {
    padding: 16px 18px; border-radius: 16px;
    background: linear-gradient(160deg, #141928, #090d17);
    border: 1px solid rgba(255, 23, 56, 0.35);
  }
  .rb-pro-stat-card strong { display: block; font-size: 24px; color: #ffd36b; margin-top: 4px; }
  .rb-pro-plans-grid {
    display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px;
  }
  .rb-pro-plan-card {
    padding: 20px; border-radius: 18px;
    background: linear-gradient(160deg, #141928, #090d17);
  }
  .rb-pro-plan-card.blue { border: 1.5px solid #38bdf8; box-shadow: 0 0 22px rgba(56, 189, 248, 0.22); }
  .rb-pro-plan-card.purple { border: 1.5px solid #c084fc; box-shadow: 0 0 22px rgba(192, 132, 252, 0.22); }
  .rb-pro-plan-card.gold { border: 1.5px solid #ffd36b; box-shadow: 0 0 24px rgba(255, 211, 107, 0.25); }
  @media (max-width: 1050px) {
    .rb-pro-vip-row { grid-template-columns: 1fr; }
    .rb-pro-vip-cards, .rb-pro-stats-grid, .rb-pro-plans-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @media (max-width: 640px) {
    .rb-pro-vip-cards, .rb-pro-stats-grid, .rb-pro-plans-grid { grid-template-columns: 1fr; }
  }
</style>
`;

const markupBlock = `
<section id="rbProHeroBanner" aria-label="REDBROCKER-AI PRO Hero">
  <div>
    <h1>Намери <span>своя имот</span></h1>
    <p>Продажба, наем и инвестиции в цяла България • Реални обяви и проверени брокери</p>
  </div>
  <div class="rb-pro-hero-ai">
    <div>
      <div style="font-weight:900;color:#ffd36b;">REDBROCKER-AI</div>
      <div style="font-size:12px;color:#cbd5e1;">Твоят AI асистент за имоти</div>
    </div>
    <a class="rb-btn rb-btn-primary" href="#chatBox">Попитай AI &gt;</a>
  </div>
</section>

<section id="rbProShowcaseWrap" aria-label="VIP обяви, статистики и планове">
  <div class="rb-pro-vip-row">
    <aside class="rb-pro-crown-box">
      <div style="font-size:38px;">👑</div>
      <div style="font-weight:900;font-size:20px;color:#ffd36b;">VIP ОБЯВИ</div>
      <div style="font-size:13px;color:#cbd5e1;">Премиум имоти от брокери и агенции</div>
      <a class="rb-btn" href="/obyavi?vip=1">Виж всички VIP &gt;</a>
    </aside>
    <div class="rb-pro-vip-cards" id="rbProVipShowcaseCards">
      <article class="rb-pro-vip-tile">
        <img src="/assets/vip-villa.jpg" alt="Луксозна къща — Бояна" loading="lazy">
        <div class="body"><strong>Луксозна къща — Бояна</strong><div style="color:#aab1c2;font-size:13px;">София • 320 кв.м</div><div style="color:#ffd36b;font-weight:900;">760 000 €</div></div>
      </article>
      <article class="rb-pro-vip-tile">
        <img src="/assets/vip-apartment.jpg" alt="Премиум апартамент — Лозенец" loading="lazy">
        <div class="body"><strong>Премиум апартамент</strong><div style="color:#aab1c2;font-size:13px;">София • 180 кв.м</div><div style="color:#ffd36b;font-weight:900;">420 000 €</div></div>
      </article>
      <article class="rb-pro-vip-tile">
        <img src="/assets/bg-1.jpg" alt="Ново строителство — Младост" loading="lazy">
        <div class="body"><strong>Ново строителство</strong><div style="color:#aab1c2;font-size:13px;">София • 98 кв.м</div><div style="color:#ffd36b;font-weight:900;">210 000 €</div></div>
      </article>
      <article class="rb-pro-vip-tile">
        <img src="/assets/vip-office.jpg" alt="Инвестиционен имот" loading="lazy">
        <div class="body"><strong>Инвестиционен имот</strong><div style="color:#aab1c2;font-size:13px;">София • 450 кв.м</div><div style="color:#ffd36b;font-weight:900;">1 250 000 €</div></div>
      </article>
    </div>
  </div>

  <div class="rb-pro-stats-grid">
    <div class="rb-pro-stat-card"><span>Активни обяви</span><strong id="rbV5StatListings">—</strong></div>
    <div class="rb-pro-stat-card"><span>FREE промо места</span><strong id="rbV5StatFree">— / 1000</strong></div>
    <div class="rb-pro-stat-card"><span>План на сесията</span><strong id="rbV5StatPlan">GUEST</strong></div>
    <div class="rb-pro-stat-card"><span>Плащания</span><strong>PayPal</strong></div>
  </div>

  <div class="rb-pro-plans-grid">
    <article class="rb-pro-plan-card blue">
      <div style="color:#38bdf8;font-weight:900;">STANDARD</div>
      <div style="font-size:26px;font-weight:900;">3 € <span style="font-size:13px;color:#cbd5e1;">/ месец</span></div>
      <div style="color:#cbd5e1;font-size:13px;margin:6px 0 12px;">До 50 обяви • Базова видимост</div>
      <a class="rb-btn" href="/abonamenti?plan=standard">Избери Standard</a>
    </article>
    <article class="rb-pro-plan-card purple">
      <div style="color:#c084fc;font-weight:900;">MONITORING</div>
      <div style="font-size:26px;font-weight:900;">6 € <span style="font-size:13px;color:#cbd5e1;">/ месец</span></div>
      <div style="color:#cbd5e1;font-size:13px;margin:6px 0 12px;">До 250 обяви • Сигнали в реално време</div>
      <a class="rb-btn" href="/abonamenti?plan=monitoring">Избери Monitoring</a>
    </article>
    <article class="rb-pro-plan-card gold">
      <div style="color:#ffd36b;font-weight:900;">VIP TOP 100</div>
      <div style="font-size:26px;font-weight:900;">8 € <span style="font-size:13px;color:#cbd5e1;">/ месец</span></div>
      <div style="color:#cbd5e1;font-size:13px;margin:6px 0 12px;">До 100 VIP обяви • Приоритет на начална страница</div>
      <a class="rb-btn rb-btn-primary" href="/abonamenti?plan=vip">Избери VIP TOP 100</a>
    </article>
  </div>
</section>

<script id="rb-pro-v5-live-stats">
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
      const elFree = document.getElementById('rbV5StatFree');
      const elPlan = document.getElementById('rbV5StatPlan');
      if (elFree) elFree.textContent = used + ' / ' + (used + rem);
      if (elPlan && q.quota && q.quota.plan) elPlan.textContent = String(q.quota.plan).toUpperCase();
    }
    if (lRes.ok) {
      const d = await lRes.json();
      const count = Array.isArray(d.internal) ? d.internal.length : 0;
      const elList = document.getElementById('rbV5StatListings');
      if (elList) elList.textContent = String(count);
    }
  } catch (_) {}
})();
</script>
`;

if (!html.includes('rb-pro-v5-layout-css') && html.includes('</head>')) {
  html = html.replace('</head>', styleBlock + '\n</head>');
}
if (!html.includes('rbProHeroBanner') && html.includes('</body>')) {
  html = html.replace('</body>', markupBlock + '\n</body>');
}

fs.writeFileSync(idxPath, html, 'utf8');
console.log('OK: Applied PRO V5 hero, VIP showcase, live stats and plan cards to public/index.html');
