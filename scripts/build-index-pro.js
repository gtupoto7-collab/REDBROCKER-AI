const fs = require('fs');
const path = require('path');

const pubDir = path.join('public');
const assetsDir = path.join(pubDir, 'assets', 'pro');
fs.mkdirSync(assetsDir, { recursive: true });

// 1. Стартови SVG асети (за да няма 404 преди да замениш с финалните .webp)
const makeSvg = (label, accent, sub) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#07080D"/>
      <stop offset="55%" stop-color="#141826"/>
      <stop offset="100%" stop-color="${accent}"/>
    </linearGradient>
  </defs>
  <rect width="800" height="500" fill="url(#g)"/>
  <rect x="20" y="20" width="760" height="460" rx="24" fill="none" stroke="rgba(255,211,107,0.45)" stroke-width="2"/>
  <text x="48" y="240" fill="#F8F9FC" font-family="system-ui,sans-serif" font-size="40" font-weight="800">${label}</text>
  <text x="48" y="290" fill="#FFD36B" font-family="system-ui,sans-serif" font-size="22">${sub}</text>
</svg>`;

const assetMap = {
  'hero-villa.svg': ['REDBROCKER-AI PRO', '#850B20', 'Luxury Villa • Pool • Sunset'],
  'ai-agent.svg': ['AI AGENT', '#FF1738', 'Futuristic Core'],
  'bulgaria-map.svg': ['BULGARIA', '#10131F', 'Neon Real Estate Grid'],
  'vip-villa.svg': ['VIP VILLA', '#850B20', 'Boyana • 320 m2'],
  'vip-apartment.svg': ['VIP APARTMENT', '#10131F', 'Lozenets • 180 m2'],
  'vip-building.svg': ['NEW BUILD', '#850B20', 'Mladost 4 • 98 m2'],
  'vip-office.svg': ['BUSINESS HUB', '#10131F', 'Sofia Center • 450 m2']
};

for (const [file, [t, c, s]] of Object.entries(assetMap)) {
  fs.writeFileSync(path.join(assetsDir, file), makeSvg(t, c, s), 'utf8');
}

// 2. public/pro-theme.css
const css = `:root {
  --bg: #07080D;
  --bg-2: #10131F;
  --red: #FF1738;
  --red-dark: #850B20;
  --gold: #FFD36B;
  --text: #F8F9FC;
  --muted: #AAB1C2;
  --radius: 18px;
  --max-w: 1536px;
}

*, *::before, *::after { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
  margin: 0;
  background: var(--bg);
  color: var(--text);
  font-family: Inter, Manrope, system-ui, -apple-system, sans-serif;
  overflow-x: hidden;
}

/* Зона A: Главен хедър */
.pro-header {
  position: sticky; top: 0; z-index: 100;
  min-height: 82px;
  background: rgba(7, 8, 13, 0.84);
  backdrop-filter: blur(14px);
  border-bottom: 1px solid rgba(255, 23, 56, 0.45);
  box-shadow: 0 6px 28px rgba(255, 23, 56, 0.18);
}
.pro-header-inner {
  max-width: var(--max-w); margin: 0 auto; padding: 10px 20px;
  display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap;
}
.pro-brand { display: flex; align-items: center; gap: 12px; text-decoration: none; color: var(--text); }
.pro-logo-box {
  width: 44px; height: 44px; border-radius: 12px; display: grid; place-items: center;
  background: linear-gradient(145deg, var(--red-dark), #19070c);
  border: 1px solid rgba(255, 23, 56, 0.7); box-shadow: 0 0 18px rgba(255, 23, 56, 0.45);
}
.pro-brand-title { font-size: 20px; font-weight: 800; letter-spacing: 0.04em; }
.pro-brand-title span { color: var(--red); text-shadow: 0 0 12px rgba(255, 23, 56, 0.75); }
.pro-brand-sub { font-size: 11px; color: var(--muted); letter-spacing: 0.12em; }

.pro-center-badge {
  display: inline-flex; align-items: center; gap: 10px; padding: 7px 14px; border-radius: 999px;
  background: var(--bg-2); border: 1px solid rgba(255, 211, 107, 0.35);
  font-size: 12px; font-weight: 700; color: var(--gold); text-decoration: none;
}

.pro-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.pro-btn {
  padding: 9px 14px; border-radius: 12px; border: 1px solid rgba(255, 255, 255, 0.14);
  background: var(--bg-2); color: var(--text); font-weight: 600; font-size: 13px;
  cursor: pointer; text-decoration: none; transition: 0.2s ease;
}
.pro-btn:hover { border-color: var(--red); box-shadow: 0 0 16px rgba(255, 23, 56, 0.35); }
.pro-btn-red {
  background: linear-gradient(135deg, var(--red), var(--red-dark));
  border-color: rgba(255, 23, 56, 0.85);
  animation: neonPulse 2.8s infinite ease-in-out;
}
.pro-select {
  padding: 9px 10px; border-radius: 12px; background: var(--bg-2);
  color: var(--text); border: 1px solid rgba(255, 255, 255, 0.16);
}

/* Зона B: Навигация */
.pro-nav {
  max-width: var(--max-w); margin: 14px auto 0; padding: 0 20px;
  display: flex; gap: 8px; flex-wrap: wrap;
}
.pro-nav-btn {
  padding: 10px 16px; border-radius: 12px; border: 1px solid rgba(255, 255, 255, 0.1);
  background: var(--bg-2); color: var(--muted); font-weight: 700; font-size: 13px;
  cursor: pointer; transition: 0.2s ease;
}
.pro-nav-btn.active, .pro-nav-btn:hover {
  color: var(--text); border-color: var(--red);
  background: linear-gradient(135deg, rgba(255, 23, 56, 0.28), rgba(133, 11, 32, 0.35));
  box-shadow: 0 0 18px rgba(255, 23, 56, 0.35);
}

/* Зона C: Cinematic Hero */
.pro-hero {
  position: relative; max-width: var(--max-w); min-height: 230px; margin: 14px auto 0;
  border-radius: 22px; overflow: hidden; border: 1px solid rgba(255, 23, 56, 0.4);
  box-shadow: 0 16px 48px rgba(255, 23, 56, 0.16);
  display: grid; grid-template-columns: 1.3fr auto 1fr; align-items: center; gap: 20px;
  padding: 24px 32px;
}
.pro-hero-bg {
  position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover;
  filter: brightness(0.42) saturate(1.15); z-index: 0;
}
.pro-hero-overlay {
  position: absolute; inset: 0; z-index: 1;
  background: linear-gradient(90deg, rgba(7,8,13,0.92), rgba(7,8,13,0.45) 55%, rgba(7,8,13,0.92));
}
.pro-hero > *:not(.pro-hero-bg):not(.pro-hero-overlay) { position: relative; z-index: 2; }
.pro-hero h1 { margin: 0 0 6px; font-size: clamp(26px, 3.2vw, 40px); }
.pro-hero p { margin: 0; color: var(--muted); }
.pro-hero-map { width: 170px; height: 110px; object-fit: contain; opacity: 0.85; border-radius: 12px; }
.pro-ai-box {
  display: flex; align-items: center; justify-content: flex-end; gap: 14px;
  background: rgba(16, 19, 31, 0.78); backdrop-filter: blur(10px);
  padding: 12px 16px; border-radius: 16px; border: 1px solid rgba(255, 23, 56, 0.5);
}
.pro-ai-box img { width: 68px; height: 68px; border-radius: 14px; object-fit: cover; }

/* Общи секции */
.pro-wrap { max-width: var(--max-w); margin: 22px auto; padding: 0 20px; }
.pro-panel {
  background: rgba(16, 19, 31, 0.86); backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 23, 56, 0.28); border-radius: var(--radius); padding: 20px;
  box-shadow: 0 0 28px rgba(255, 23, 56, 0.1);
}
.pro-tabs { display: flex; gap: 10px; margin-bottom: 16px; flex-wrap: wrap; }
.pro-tab {
  padding: 10px 16px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.12);
  background: var(--bg); color: var(--muted); font-weight: 700; cursor: pointer;
}
.pro-tab.active { color: var(--text); border-color: var(--red); background: rgba(255,23,56,0.18); }

.pro-grid-5 { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 12px; }
.pro-input, .pro-select-field {
  width: 100%; padding: 12px 14px; border-radius: 12px;
  background: var(--bg); color: var(--text); border: 1px solid rgba(255,255,255,0.16);
}

/* VIP секция */
.pro-vip-layout { display: grid; grid-template-columns: 260px 1fr; gap: 18px; align-items: stretch; }
.pro-vip-crown {
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px;
  padding: 24px; border-radius: var(--radius); text-align: center;
  background: radial-gradient(circle at top, rgba(255,211,107,0.22), var(--bg-2) 72%);
  border: 1px solid rgba(255, 211, 107, 0.55);
}
.pro-vip-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 14px; }
.pro-vip-card {
  position: relative; overflow: hidden; border-radius: var(--radius);
  background: var(--bg-2); border: 1px solid rgba(255, 211, 107, 0.45);
  transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
}
.pro-vip-card::after {
  content: ""; position: absolute; inset: 0; transform: translateX(-120%);
  background: linear-gradient(115deg, transparent 35%, rgba(255,211,107,0.22) 50%, transparent 65%);
  transition: transform 0.65s ease; pointer-events: none;
}
.pro-vip-card:hover {
  transform: translateY(-6px); border-color: var(--gold);
  box-shadow: 0 14px 36px rgba(255, 211, 107, 0.25);
}
.pro-vip-card:hover::after { transform: translateX(120%); }
.pro-vip-card img { width: 100%; height: 155px; object-fit: cover; transition: transform 0.35s ease; display: block; }
.pro-vip-card:hover img { transform: scale(1.05); }
.pro-vip-body { padding: 14px; }
.pro-vip-badge {
  position: absolute; top: 10px; left: 10px; padding: 4px 10px; border-radius: 999px;
  background: var(--gold); color: #07080D; font-weight: 800; font-size: 11px;
}

/* Статистики & Абонаменти */
.pro-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 14px; }
.pro-stat {
  padding: 18px; border-radius: var(--radius); background: var(--bg-2);
  border: 1px solid rgba(255, 23, 56, 0.35);
}
.pro-stat strong { display: block; font-size: 28px; color: var(--gold); margin-top: 6px; }

.pro-plans { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px; }
.pro-plan { padding: 22px; border-radius: var(--radius); background: var(--bg-2); border: 1.5px solid; }
.pro-plan-blue { border-color: #38bdf8; box-shadow: 0 0 24px rgba(56, 189, 248, 0.18); }
.pro-plan-purple { border-color: #c084fc; box-shadow: 0 0 24px rgba(192, 132, 252, 0.18); }
.pro-plan-gold { border-color: var(--gold); box-shadow: 0 0 26px rgba(255, 211, 107, 0.22); }

/* Toast */
.pro-toast {
  position: fixed; right: 20px; bottom: 20px; z-index: 300;
  padding: 14px 18px; border-radius: 14px; background: var(--bg-2);
  border: 1px solid var(--gold); color: var(--text); opacity: 0; pointer-events: none; transition: 0.25s;
}
.pro-toast.show { opacity: 1; }

@keyframes neonPulse {
  0%, 100% { box-shadow: 0 0 12px rgba(255, 23, 56, 0.45); }
  50% { box-shadow: 0 0 24px rgba(255, 23, 56, 0.85); }
}

@media (max-width: 900px) {
  .pro-hero { grid-template-columns: 1fr; }
  .pro-vip-layout { grid-template-columns: 1fr; }
  .pro-hero-map { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation: none !important; transition: none !important; }
}
`;
fs.writeFileSync(path.join(pubDir, 'pro-theme.css'), css, 'utf8');

// 3. public/index-pro.html
const html = `<!doctype html>
<html lang="bg">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>REDBROCKER-AI PRO — Cyber Luxury Real Estate</title>
  <link rel="stylesheet" href="/pro-theme.css" />
</head>
<body>
  <!-- Зона A: Главен хедър -->
  <header class="pro-header">
    <div class="pro-header-inner">
      <a class="pro-brand" href="/index-pro.html">
        <span class="pro-logo-box" aria-hidden="true">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#FF1738" stroke-width="2.2">
            <path d="M3 11L12 3l9 8"/><path d="M6 10v10h12V10"/>
          </svg>
        </span>
        <div>
          <div class="pro-brand-title">REDBROCKER-AI <span>PRO</span></div>
          <div class="pro-brand-sub">ИМОТИ • БРОКЕРИ • АГЕНЦИИ • AI</div>
        </div>
      </a>

      <a class="pro-center-badge" href="/promociq-bonus">
        <span>🐉 RED SOFTWARE TEAM LTD</span>
      </a>

      <div class="pro-actions">
        <a class="pro-btn" href="https://t.me/REDBORKER_AI_BOT" target="_blank" rel="noopener">Telegram</a>
        <button class="pro-btn" id="notifyBtn" type="button">🔔 Известия</button>
        <select class="pro-select" id="langSelect" aria-label="Език">
          <option value="bg">BG</option>
          <option value="en">EN</option>
          <option value="de">DE</option>
        </select>
        <a class="pro-btn pro-btn-red" href="/registraciya">Вход / Регистрация</a>
      </div>
    </div>

    <!-- Зона B: Навигация -->
    <nav class="pro-nav" aria-label="Основна навигация">
      <button class="pro-nav-btn active" data-target="top">Начало</button>
      <a class="pro-nav-btn" href="/obyavi">Обяви</a>
      <a class="pro-nav-btn" href="/registraciya">Регистрация / Брокери</a>
      <button class="pro-nav-btn" data-target="plansSection">Абонаменти</button>
      <button class="pro-nav-btn" id="navAiBtn" type="button">AI Асистент</button>
      <button class="pro-nav-btn" data-target="statsSection">Промоции</button>
      <a class="pro-nav-btn" href="/podkrepa">Подкрепа</a>
    </nav>
  </header>

  <!-- Зона C: Cinematic Hero -->
  <section class="pro-hero" id="top">
    <img class="pro-hero-bg" src="/assets/pro/hero-villa.svg" alt="Луксозна вила с басейн" />
    <div class="pro-hero-overlay"></div>
    <div>
      <h1>Намери своя имот</h1>
      <p>Продажба, наем и инвестиции в цяла България</p>
    </div>
    <img class="pro-hero-map" src="/assets/pro/bulgaria-map.svg" alt="Неонова карта на България" />
    <div class="pro-ai-box">
      <div>
        <div style="font-weight:800;color:var(--gold)">REDBROCKER-AI</div>
        <button class="pro-btn pro-btn-red" id="askAiBtn" type="button">Попитай AI</button>
      </div>
      <img src="/assets/pro/ai-agent.svg" alt="REDBROCKER-AI робот" />
    </div>
  </section>

  <!-- Търсене и публикуване -->
  <section class="pro-wrap">
    <div class="pro-panel">
      <div class="pro-tabs" role="tablist">
        <button class="pro-tab active" data-tab="search">Търсене на имоти</button>
        <button class="pro-tab" data-tab="publish">Публикуване на обява</button>
        <button class="pro-tab" data-tab="map">Карта на имотите</button>
      </div>

      <form id="searchForm" class="pro-grid-5">
        <select class="pro-select-field" name="deal">
          <option value="prodajba">Продажба</option>
          <option value="naem">Наем</option>
        </select>
        <input class="pro-input" name="kind" placeholder="Тип имот (апартамент, къща)" />
        <input class="pro-input" name="city" placeholder="Град (София, Варна...)" />
        <input class="pro-input" name="maxPrice" type="number" placeholder="Макс. цена (€)" />
        <input class="pro-input" name="minArea" type="number" placeholder="Мин. площ (кв.м)" />
        <button class="pro-btn pro-btn-red" type="submit">Търси</button>
      </form>

      <form id="publishForm" class="pro-grid-5" style="display:none">
        <input class="pro-input" name="title" placeholder="Заглавие и описание" required />
        <input class="pro-input" name="city" placeholder="Град и квартал" required />
        <input class="pro-input" name="price" type="number" placeholder="Цена (€)" required />
        <input class="pro-input" name="sqm" type="number" placeholder="Площ (кв.м)" required />
        <input class="pro-input" name="phone" placeholder="Телефон за контакт" required />
        <button class="pro-btn pro-btn-red" type="submit">Публикувай</button>
      </form>

      <div id="mapTab" style="display:none;color:var(--muted)">
        Интерактивният слой за карта се зарежда от <a href="/obyavi" style="color:var(--gold)">/obyavi</a> и API резултатите.
      </div>

      <div id="searchResults" style="margin-top:14px;color:var(--muted)"></div>
    </div>
  </section>

  <!-- VIP секция -->
  <section class="pro-wrap" id="vipSection">
    <div class="pro-vip-layout">
      <aside class="pro-vip-crown">
        <div style="font-size:44px">👑</div>
        <div style="font-weight:800;font-size:20px;color:var(--gold)">VIP ОБЯВИ</div>
        <a class="pro-btn" href="/obyavi?vip=1">Виж всички VIP</a>
      </aside>
      <div class="pro-vip-grid" id="vipGrid">
        <article class="pro-vip-card">
          <span class="pro-vip-badge">VIP</span>
          <img src="/assets/pro/vip-villa.svg" alt="Луксозна къща" />
          <div class="pro-vip-body"><strong>Луксозна къща</strong><div>София, Бояна • 320 кв.м</div><div style="color:var(--gold);font-weight:800">760 000 €</div></div>
        </article>
        <article class="pro-vip-card">
          <span class="pro-vip-badge">VIP</span>
          <img src="/assets/pro/vip-apartment.svg" alt="Премиум апартамент" />
          <div class="pro-vip-body"><strong>Премиум апартамент</strong><div>София, Лозенец • 180 кв.м</div><div style="color:var(--gold);font-weight:800">420 000 €</div></div>
        </article>
        <article class="pro-vip-card">
          <span class="pro-vip-badge">VIP</span>
          <img src="/assets/pro/vip-building.svg" alt="Ново строителство" />
          <div class="pro-vip-body"><strong>Ново строителство</strong><div>София, Младост 4 • 98 кв.м</div><div style="color:var(--gold);font-weight:800">210 000 €</div></div>
        </article>
        <article class="pro-vip-card">
          <span class="pro-vip-badge">VIP</span>
          <img src="/assets/pro/vip-office.svg" alt="Бизнес сграда" />
          <div class="pro-vip-body"><strong>Бизнес сграда</strong><div>София, Център • 450 кв.м</div><div style="color:var(--gold);font-weight:800">1 250 000 €</div></div>
        </article>
      </div>
    </div>
  </section>

  <!-- Статистически панели -->
  <section class="pro-wrap" id="statsSection">
    <div class="pro-stats">
      <div class="pro-stat"><span>Потребители</span><strong id="statUsers">—</strong></div>
      <div class="pro-stat"><span>Обяви</span><strong id="statListings">—</strong></div>
      <div class="pro-stat"><span>FREE места</span><strong id="statFree">— / 1000</strong></div>
      <div class="pro-stat"><span>PayPal</span><strong id="statPaypal">Проверка...</strong></div>
    </div>
  </section>

  <!-- Абонаментни карти -->
  <section class="pro-wrap" id="plansSection">
    <div class="pro-plans">
      <div class="pro-plan pro-plan-blue">
        <h3>STANDARD</h3><div style="font-size:26px;font-weight:800">3 € / месец</div>
        <p style="color:var(--muted)">До 50 обяви • Базово позициониране</p>
        <a class="pro-btn" href="/abonamenti?plan=standard">Абонирай се</a>
      </div>
      <div class="pro-plan pro-plan-purple">
        <h3>MONITORING</h3><div style="font-size:26px;font-weight:800">6 € / месец</div>
        <p style="color:var(--muted)">До 250 обяви • Сигнали в реално време</p>
        <a class="pro-btn" href="/abonamenti?plan=monitoring">Абонирай се</a>
      </div>
      <div class="pro-plan pro-plan-gold">
        <h3>VIP TOP 100</h3><div style="font-size:26px;font-weight:800;color:var(--gold)">8 € / месец</div>
        <p style="color:var(--muted)">До 100 VIP обяви • Приоритет на начална страница</p>
        <a class="pro-btn pro-btn-red" href="/abonamenti?plan=vip">Абонирай се</a>
      </div>
    </div>
  </section>

  <div class="pro-toast" id="proToast" role="status" aria-live="polite"></div>

  <script>
    const toast = (msg) => {
      const el = document.getElementById('proToast');
      el.textContent = msg;
      el.classList.add('show');
      clearTimeout(window.__toastT);
      window.__toastT = setTimeout(() => el.classList.remove('show'), 3200);
    };

    // Табове търсене / публикуване / карта
    const tabs = document.querySelectorAll('.pro-tab');
    const forms = {
      search: document.getElementById('searchForm'),
      publish: document.getElementById('publishForm'),
      map: document.getElementById('mapTab')
    };
    tabs.forEach((btn) => btn.addEventListener('click', () => {
      tabs.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const key = btn.dataset.tab;
      Object.entries(forms).forEach(([k, el]) => { el.style.display = k === key ? '' : 'none'; });
    }));

    // Навигация с плавен скрол
    document.querySelectorAll('[data-target]').forEach((el) => {
      el.addEventListener('click', () => {
        const target = document.getElementById(el.dataset.target);
        if (target) target.scrollIntoView({ behavior: 'smooth' });
      });
    });

    // Търсене към съществуващото API
    forms.search.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.currentTarget);
      const q = new URLSearchParams(Object.fromEntries(fd.entries())).toString();
      try {
        const res = await fetch('/api/listings?' + q);
        const data = await res.json();
        const items = Array.isArray(data.internal) ? data.internal : [];
        document.getElementById('searchResults').textContent = 'Намерени обяви: ' + items.length;
        toast('Резултатите са обновени.');
      } catch {
        toast('Грешка при търсене в API.');
      }
    });

    // Зареждане на реална квота от сървъра (без фалшиви числа)
    (async () => {
      try {
        const r = await fetch('/api/subscriptions/quota');
        const q = await r.json();
        const used = Number(q.totalPromoCount ?? 0);
        const rem = Number(q.promoRemaining ?? 1000);
        document.getElementById('statFree').textContent = used + ' / ' + (used + rem);
        document.getElementById('statPaypal').textContent = 'Активен (PayPal)';
      } catch {
        document.getElementById('statFree').textContent = 'Няма връзка';
        document.getElementById('statPaypal').textContent = 'Изчаква';
      }
      try {
        const r = await fetch('/api/listings');
        const d = await r.json();
        document.getElementById('statListings').textContent = String((d.internal || []).length);
        document.getElementById('statUsers').textContent = 'Сървър';
      } catch {
        document.getElementById('statListings').textContent = '0';
      }
    })();

    document.getElementById('askAiBtn').addEventListener('click', () => toast('REDBROCKER-AI асистентът е готов за заявка.'));
    document.getElementById('navAiBtn').addEventListener('click', () => toast('AI чат панелът ще се свърже към backend endpoint.'));
    document.getElementById('notifyBtn').addEventListener('click', () => toast('Известията се синхронизират с профила.'));
  </script>
</body>
</html>
`;
fs.writeFileSync(path.join(pubDir, 'index-pro.html'), html, 'utf8');
console.log('OK: Built public/index-pro.html, public/pro-theme.css and starter SVG assets');
