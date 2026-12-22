const fs = require('fs');
const path = require('path');

const files = ['index.html', 'public/index.html'].filter((f) => fs.existsSync(f));
if (!files.length) {
  console.error('No index.html found');
  process.exit(1);
}

// 1. По избор: ако в Downloads има OIP1_4K / hero-4k, копирай го като истински 4K файл
const dlCandidates = [];
if (fs.existsSync('/mnt/c/Users')) {
  for (const u of ['gtupo']) {
    const d = path.join('/mnt/c/Users', u, 'Downloads');
    if (fs.existsSync(d)) dlCandidates.push(d);
  }
}
for (const d of dlCandidates) {
  let entries = [];
  try { entries = fs.readdirSync(d); } catch (_) { continue; }
  for (const f of entries) {
    const low = f.toLowerCase();
    if ((low.includes('oip1') || low.includes('hero')) && (low.includes('4k') || low.includes('uhd')) && /\.(jpg|jpeg|png|webp)$/.test(low)) {
      const ext = path.extname(low);
      fs.copyFileSync(path.join(d, f), path.join('public', 'assets', 'hero-4k' + ext));
      console.log('Copied 4K source:', f);
      break;
    }
  }
}

const has4k = fs.readdirSync(path.join('public', 'assets')).some((f) => f.startsWith('hero-4k.'));
const heroSrc = has4k ? '/assets/hero-4k.jpg' : '/assets/hero-custom.jpg';

const cssBlock = `<style id="rb-pro-polish-v2-css">
  .hero{
    min-height:700px !important;
    background:
      linear-gradient(90deg,rgba(5,8,15,.92),rgba(5,8,15,.38)),
      linear-gradient(0deg,#080b12,transparent 38%),
      url('${heroSrc}') center/cover no-repeat !important;
  }
  #rbHero4dxCanvas{
    filter:contrast(1.09) saturate(1.16) brightness(1.03) !important;
    image-rendering:-webkit-optimize-contrast;
  }
  .rb-4k-pill{
    display:inline-flex;align-items:center;gap:8px;
    padding:6px 12px;border-radius:999px;
    border:1px solid rgba(233,191,112,.55);
    background:rgba(12,17,28,.82);color:var(--gold);
    font-size:11px;font-weight:bold;letter-spacing:2px;margin-bottom:14px
  }
  .rb-suite-blocks{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
  .rb-suite-block{
    background:#0c121e;border:1px solid rgba(233,191,112,.28);
    border-radius:14px;padding:18px;display:grid;gap:12px
  }
  .rb-suite-block h3{margin:0;color:var(--gold);font-size:16px}
  .rb-suite-block p{margin:0;color:var(--muted);font-size:13px;line-height:1.5}
  .rb-suite-dialog{width:min(980px,96vw) !important}
  .rb-kpi-strip{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
  .rb-kpi{background:#121a2b;border:1px solid #2b364d;border-radius:10px;padding:12px}
  .rb-kpi strong{display:block;color:var(--gold);font-size:18px}
  .rb-kpi span{color:var(--muted);font-size:12px}
  @media(max-width:920px){
    .rb-suite-blocks{grid-template-columns:1fr}
    .rb-kpi-strip{grid-template-columns:repeat(2,1fr)}
  }
</style>`;

const clientCode = String.raw`(function () {
  if (window.__rbProPolishV2Ready) return;
  window.__rbProPolishV2Ready = true;

  const BG_CITIES = [
    "София","Пловдив","Варна","Бургас","Русе","Стара Загора","Плевен","Сливен",
    "Добрич","Шумен","Перник","Хасково","Ямбол","Пазарджик","Благоевград",
    "Велико Търново","Враца","Габрово","Асеновград","Видин","Казанлък",
    "Кюстендил","Монтана","Банско","Несебър","Созопол","Поморие","Сандански",
    "Свищов","Ловеч","Тутракан"
  ];

  function enhanceHeroBadge() {
    const heroContent = document.querySelector(".hero-content");
    if (!heroContent || document.getElementById("rb4kPill")) return;
    const pill = document.createElement("div");
    pill.id = "rb4kPill";
    pill.className = "rb-4k-pill";
    pill.textContent = "4K ULTRA HD • 4DX MOTION ENGINE";
    heroContent.prepend(pill);
  }

  function enhanceSearchBg() {
    const citySel = document.getElementById("city");
    if (citySel) {
      const existing = new Set([...citySel.options].map((o) => o.value));
      for (const c of BG_CITIES) {
        if (!existing.has(c)) {
          const opt = document.createElement("option");
          opt.value = c;
          opt.textContent = c;
          citySel.appendChild(opt);
        }
      }
    }

    const dealSel = document.getElementById("dealMode");
    if (dealSel) {
      const defs = [
        ["", "Всички сделки (кирилица / филтър)"],
        ["sale", "Продажба"],
        ["rent", "Наем"],
        ["let", "Отдаване"],
        ["want-rent", "Търсене под наем"],
        ["want-buy", "Търсим да купим"]
      ];
      dealSel.innerHTML = defs.map(([v, t]) => '<option value="' + v + '">' + t + "</option>").join("");
    }

    const typeSel = document.getElementById("type");
    if (typeSel) {
      const extraTypes = [
        ["Хостел", "Хостел"],
        ["Хотел", "Хотел"],
        ["Офис", "Офис"],
        ["Парцел", "Парцел"]
      ];
      const existing = new Set([...typeSel.options].map((o) => o.value));
      for (const [v, t] of extraTypes) {
        if (!existing.has(v)) {
          const opt = document.createElement("option");
          opt.value = v;
          opt.textContent = t;
          typeSel.appendChild(opt);
        }
      }
    }

    const cityFree = document.getElementById("cityFree");
    if (cityFree) {
      cityFree.setAttribute("list", "rbBgCitiesList");
      cityFree.placeholder = "Напиши град в България...";
      if (!document.getElementById("rbBgCitiesList")) {
        const dl = document.createElement("datalist");
        dl.id = "rbBgCitiesList";
        dl.innerHTML = BG_CITIES.map((c) => '<option value="' + c + '"></option>').join("");
        document.body.appendChild(dl);
      }
    }
  }

  function upgradeSuiteBlocks() {
    const dlg = document.getElementById("rbSuiteModal");
    const body = dlg && dlg.querySelector(".rb-suite-body");
    if (!body || document.getElementById("rbSuiteOverviewBlocks")) return;

    const list = Array.isArray(window.properties) ? window.properties : [];
    const vipCount = list.filter((p) => p.vip).length;
    const freeCount = list.filter((p) => p.isFree).length;
    const orders = (() => {
      try { return JSON.parse(localStorage.getItem("rb_paypal_orders_v1") || "[]"); }
      catch (_) { return []; }
    })();

    const kpi = document.createElement("div");
    kpi.id = "rbSuiteOverviewBlocks";
    kpi.className = "rb-kpi-strip";
    kpi.innerHTML =
      '<div class="rb-kpi"><strong>' + list.length + '</strong><span>Общо обяви</span></div>' +
      '<div class="rb-kpi"><strong>' + vipCount + '</strong><span>VIP обяви</span></div>' +
      '<div class="rb-kpi"><strong>' + freeCount + '</strong><span>FREE обяви</span></div>' +
      '<div class="rb-kpi"><strong>' + orders.length + '</strong><span>PayPal заявки</span></div>';

    const blocks = document.createElement("div");
    blocks.className = "rb-suite-blocks";
    blocks.innerHTML =
      '<div class="rb-suite-block"><h3>Брокер профил</h3><p>Регистрация, вход, смяна на агенция и сесия за публикуване.</p><button type="button" class="btn" data-jump-pane="auth">Отвори блок Вход</button></div>' +
      '<div class="rb-suite-block"><h3>Admin контрол</h3><p>Бърз вход, модерация, изтриване на обяви и ресет на достъпа.</p><button type="button" class="btn" data-jump-pane="admin">Отвори Admin блок</button></div>' +
      '<div class="rb-suite-block"><h3>PayPal & VIP</h3><p>Абонаменти 19 / 49 / 99 EUR, история на поръчки и VIP промо.</p><button type="button" class="btn primary" data-jump-pane="paypal">Отвори PayPal блок</button></div>';

    const tabs = body.querySelector(".rb-suite-tabs");
    if (tabs) {
      tabs.insertAdjacentElement("beforebegin", kpi);
      tabs.insertAdjacentElement("afterend", blocks);
    }

    blocks.querySelectorAll("[data-jump-pane]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-jump-pane");
        const tab = dlg.querySelector('[data-pane="' + target + '"]');
        if (tab) tab.click();
      });
    });
  }

  function init() {
    enhanceHeroBadge();
    enhanceSearchBg();
    upgradeSuiteBlocks();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
  setTimeout(init, 500);
})();`;

const jsBlock = `<script id="rb-pro-polish-v2-js">\n${clientCode}\n</script>`;

for (const file of files) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(file, path.join('backups', 'pro-polish-v2', `${path.basename(file)}-${stamp}.html`));
  let html = fs.readFileSync(file, 'utf8');
  html = html.replace(/<style[^>]*id=["']rb-pro-polish-v2-css["'][^>]*>[\s\S]*?<\/style>\s*/gi, '');
  html = html.replace(/<script[^>]*id=["']rb-pro-polish-v2-js["'][^>]*>[\s\S]*?<\/script>\s*/gi, '');
  html = html.includes('</head>') ? html.replace('</head>', `${cssBlock}\n</head>`) : `${cssBlock}\n${html}`;
  html = html.includes('</body>') ? html.replace('</body>', `${jsBlock}\n</body>`) : `${html}\n${jsBlock}`;
  fs.writeFileSync(file, html, 'utf8');
  console.log('Upgraded', file);
}
