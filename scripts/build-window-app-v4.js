const fs = require('fs');
const path = require('path');

const files = ['index.html', 'public/index.html'].filter((f) => fs.existsSync(f));
if (!files.length) {
  console.error('No index.html found');
  process.exit(1);
}

const cssBlock = `<style id="rb-window-app-v4-css">
  .rb-v4-dock{
    position:sticky;top:0;z-index:55;
    display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:center;
    padding:10px 14px;background:rgba(7,11,19,.96);
    border-bottom:1px solid rgba(233,191,112,.32);backdrop-filter:blur(12px)
  }
  .rb-v4-dock .btn{padding:8px 12px;font-size:12px;white-space:nowrap}
  .rb-v4-search-shell{
    max-width:1180px;margin:26px auto 18px;padding:22px;
    background:#0d1320;border:1px solid rgba(233,191,112,.35);border-radius:16px
  }
  .rb-v4-search-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;margin-top:12px}
  .rb-v4-search-grid input,.rb-v4-search-grid select{
    width:100%;padding:11px 12px;background:#080d17;color:#fff;
    border:1px solid #334057;border-radius:9px;font:inherit
  }
  .rb-v4-ids-bar{
    margin-top:14px;padding:12px 14px;border-radius:12px;
    background:#090f1a;border:1px solid #263248;display:flex;flex-wrap:wrap;gap:8px;align-items:center
  }
  .rb-v4-id-chip{
    background:#152033;color:var(--gold);border:1px solid rgba(233,191,112,.45);
    padding:5px 10px;border-radius:999px;font-size:12px;font-weight:700;cursor:pointer
  }
  .rb-v4-id-chip:hover{background:var(--gold);color:#111}
  .rb-v4-results{margin-top:14px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
  .rb-v4-card{background:#121a2b;border:1px solid #29354d;border-radius:12px;padding:14px;display:grid;gap:6px}
  .rb-v4-card.vip{border-color:var(--gold)}
  .rb-v4-win{
    width:min(1040px,96vw);max-height:90vh;background:#0e1422;color:#f6f3ee;
    border:1px solid var(--gold);border-radius:18px;padding:0;overflow:hidden
  }
  .rb-v4-win-head{
    display:flex;justify-content:space-between;align-items:center;gap:12px;
    padding:16px 20px;background:#080c15;border-bottom:1px solid #263248
  }
  .rb-v4-win-body{padding:20px;overflow:auto;max-height:calc(90vh - 72px)}
  #rbTopUtilityBar,#rbSuiteBar,#rbBuildFreeBtn,#rbBuildVipBtn{display:none !important}
  @media(max-width:980px){
    .rb-v4-search-grid{grid-template-columns:repeat(2,1fr)}
    .rb-v4-results{grid-template-columns:1fr}
  }
  @media(max-width:560px){.rb-v4-search-grid{grid-template-columns:1fr}}
</style>`;

const clientCode = String.raw`(function () {
  if (window.__rbWindowAppV4Ready) return;
  window.__rbWindowAppV4Ready = true;

  const BG_CITIES = [
    "София","Пловдив","Варна","Бургас","Русе","Стара Загора","Плевен","Сливен",
    "Добрич","Шумен","Перник","Хасково","Ямбол","Пазарджик","Благоевград",
    "Велико Търново","Враца","Габрово","Асеновград","Видин","Казанлък",
    "Кюстендил","Монтана","Банско","Несебър","Созопол","Поморие","Сандански","Тутракан"
  ];

  const SEED_LISTINGS = [
    { id: 101, title: "Студио до метро в София", city: "София", district: "Люлин", type: "Апартамент", deal: "Наем", price: 350, area: 40, beds: 1, vip: false, isFree: true, desc: "Под наем, обзаведено, близо до спирка." },
    { id: 102, title: "Тристаен панорамен апартамент", city: "София", district: "Лозенец", type: "Апартамент", deal: "Продажба", price: 245000, area: 112, beds: 3, vip: true, isFree: false, desc: "Луксозен имот с гледка към Витоша." },
    { id: 103, title: "Къща с двор край Перник", city: "Перник", district: "Център", type: "Къща", deal: "Отдаване", price: 650, area: 165, beds: 4, vip: false, isFree: true, desc: "Подходяща за семейство или офис." },
    { id: 104, title: "Хотелски комплекс на морето", city: "Варна", district: "Чайка", type: "Хотел", deal: "Наем", price: 4800, area: 780, beds: 18, vip: true, isFree: false, desc: "Готов за сезонна експлоатация." },
    { id: 105, title: "Хостел в центъра", city: "Пловдив", district: "Капана", type: "Хостел", deal: "Отдаване", price: 1400, area: 260, beds: 10, vip: false, isFree: true, desc: "Общи и самостоятелни стаи." },
    { id: 106, title: "Търсим двустаен под наем", city: "София", district: "Младост", type: "Апартамент", deal: "Търсене под наем", price: 420, area: 55, beds: 2, vip: false, isFree: true, desc: "Запитване от наемател." },
    { id: 107, title: "Търсим да купим парцел / вила", city: "Бургас", district: "Сарафово", type: "Вила", deal: "Търсим да купим", price: 130000, area: 220, beds: 3, vip: false, isFree: true, desc: "Активно търсене от купувач." }
  ];

  function getAllListings() {
    const base = Array.isArray(window.properties) && window.properties.length ? window.properties : [];
    let extra = [];
    try {
      const a = JSON.parse(localStorage.getItem("rb_built_listings_v1") || "[]");
      const b = JSON.parse(localStorage.getItem("rb_free_listings_v1") || "[]");
      extra = [...(Array.isArray(a) ? a : []), ...(Array.isArray(b) ? b : [])];
    } catch (_) {}
    const map = new Map();
    for (const item of [...extra, ...base, ...SEED_LISTINGS]) {
      if (!item || item.id === undefined) continue;
      if (!map.has(String(item.id))) map.set(String(item.id), item);
    }
    const merged = [...map.values()];
    window.properties = merged;
    return merged;
  }

  function ensureWindowDialog() {
    if (document.getElementById("rbV4Dialog")) return;
    const dlg = document.createElement("dialog");
    dlg.id = "rbV4Dialog";
    dlg.className = "rb-v4-win";
    dlg.innerHTML =
      '<div class="rb-v4-win-head">' +
        '<div><div class="eyebrow">REDBROCKER-AI PRO</div><h2 id="rbV4Title" style="margin:2px 0 0;font-size:21px">Прозорец</h2></div>' +
        '<button type="button" class="modal-close" id="rbV4Close">Затвори ✕</button>' +
      '</div>' +
      '<div class="rb-v4-win-body" id="rbV4Body"></div>';
    document.body.appendChild(dlg);
    document.getElementById("rbV4Close").addEventListener("click", () => dlg.close());
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  }

  function openV4Window(kind, payload) {
    ensureWindowDialog();
    const dlg = document.getElementById("rbV4Dialog");
    const title = document.getElementById("rbV4Title");
    const body = document.getElementById("rbV4Body");
    const list = getAllListings();

    if (kind === "properties") {
      title.textContent = "Всички имоти (по номер)";
      body.innerHTML = '<div class="rb-v4-results">' + list.map((p) =>
        '<div class="rb-v4-card ' + (p.vip ? "vip" : "") + '">' +
          '<strong>#' + p.id + ' • ' + (p.title || "Имот") + '</strong>' +
          '<span>' + (p.city || "") + ' • ' + (p.deal || "Продажба") + ' • ' + (p.type || "") + '</span>' +
          '<span>' + (p.price || 0) + ' € • ' + (p.area || 0) + ' м²' + (p.area ? ' (' + Math.round(p.price / p.area) + ' €/м²)' : '') + '</span>' +
          '<small style="color:var(--muted)">' + (p.desc || "") + '</small>' +
        '</div>'
      ).join("") + '</div>';
    } else if (kind === "listing-detail" && payload) {
      const p = payload;
      title.textContent = "Обява #" + p.id + " — " + (p.title || "");
      body.innerHTML =
        '<div class="rb-v4-card ' + (p.vip ? "vip" : "") + '">' +
          '<p><strong>Номер:</strong> #' + p.id + '</p>' +
          '<p><strong>Град / Квартал:</strong> ' + (p.city || "-") + ' / ' + (p.district || "-") + '</p>' +
          '<p><strong>Сделка / Тип:</strong> ' + (p.deal || "-") + ' / ' + (p.type || "-") + '</p>' +
          '<p><strong>Цена / Площ:</strong> ' + (p.price || 0) + ' € / ' + (p.area || 0) + ' м²</p>' +
          '<p>' + (p.desc || "") + '</p>' +
        '</div>';
    } else if (kind === "services") {
      title.textContent = "Услуги";
      body.innerHTML = '<div class="rb-v4-results">' +
        ["VIP позициониране", "Пазарна оценка с AI", "3D / 4DX видео кадър", "SEO по градове в България", "Хотел & Хостел консултации", "Брокерски екипи"].map((s) =>
          '<div class="rb-v4-card"><strong>' + s + '</strong><small style="color:var(--muted)">Професионален модул на REDBROCKER-AI PRO.</small></div>'
        ).join("") + '</div>';
    } else if (kind === "account") {
      let sess = null;
      try { sess = JSON.parse(localStorage.getItem("rb_broker_session_v1") || "null"); } catch (_) {}
      title.textContent = "Акаунт на регистрираните";
      body.innerHTML = '<div class="rb-v4-card">' +
        '<strong>' + (sess && sess.email ? sess.email : "Няма активен профил") + '</strong>' +
        '<span>Агенция: ' + (sess && sess.agency ? sess.agency : "—") + '</span>' +
        '<div style="display:flex;gap:8px;margin-top:8px">' +
          '<button type="button" class="btn primary" id="rbV4GoAuth">Вход / Регистрация</button>' +
          '<button type="button" class="btn" id="rbV4GoFree">+ Обикновена обява</button>' +
        '</div></div>';
      body.querySelector("#rbV4GoAuth")?.addEventListener("click", () => openV4Window("auth"));
      body.querySelector("#rbV4GoFree")?.addEventListener("click", () => openV4Window("builder-free"));
    } else if (kind === "channels") {
      title.textContent = "Канали / Сайтове / Ботове";
      const links = [
        ["REDBROCKER-AI", "https://redbrocker-ai.onrender.com"],
        ["RED SOFTWARE TEAM LTD", "https://redsoftwareteam-ltd.onrender.com"],
        ["REDSECRETCHAT", "https://redsecretchat.onrender.com"],
        ["BURZASHKI-NEWS", "https://burzashki-news-pleven.onrender.com"],
        ["Telegram Bot @redsecred_bot", "https://t.me/redsecred_bot"],
        ["GitHub gtupoto7-collab", "https://github.com/gtupoto7-collab"]
      ];
      body.innerHTML = '<div class="rb-v4-results">' + links.map(([n, u]) =>
        '<div class="rb-v4-card"><strong>' + n + '</strong><a href="' + u + '" target="_blank" rel="noopener" style="color:var(--gold)">' + u + '</a></div>'
      ).join("") + '</div>';
    } else if (kind === "builder-free" || kind === "builder-vip") {
      const isVip = kind === "builder-vip";
      title.textContent = isVip ? "Нова VIP обява" : "Нова обикновена (FREE) обява";
      body.innerHTML =
        '<form id="rbV4BuildForm" style="display:grid;gap:12px">' +
          '<div class="rb-v4-search-grid" style="grid-template-columns:1fr 1fr">' +
            '<input id="v4Title" required placeholder="Заглавие (напр. Двустаен до метро)">' +
            '<input id="v4City" list="rbV4CityList" required placeholder="Град (София, Варна...)">' +
            '<select id="v4Deal"><option>Продажба</option><option>Наем</option><option>Отдаване</option><option>Търсене под наем</option><option>Търсим да купим</option></select>' +
            '<select id="v4Type"><option>Апартамент</option><option>Къща</option><option>Вила</option><option>Хостел</option><option>Хотел</option></select>' +
            '<input id="v4Price" type="number" min="1" required placeholder="Цена (€)">' +
            '<input id="v4Area" type="number" min="1" value="45" placeholder="Площ (м²)">' +
          '</div>' +
          '<textarea id="v4Desc" placeholder="Описание и контакти..." style="min-height:80px;padding:12px;background:#080d17;color:#fff;border:1px solid #334057;border-radius:9px"></textarea>' +
          '<button type="submit" class="btn primary">' + (isVip ? "Създай VIP обява" : "Публикувай FREE обява") + '</button>' +
        '</form>';
      body.querySelector("#rbV4BuildForm")?.addEventListener("submit", (e) => {
        e.preventDefault();
        const entry = {
          id: (isVip ? 9000 : 5000) + Math.floor(Math.random() * 900),
          title: document.getElementById("v4Title").value.trim(),
          city: document.getElementById("v4City").value.trim(),
          district: "Център",
          deal: document.getElementById("v4Deal").value,
          type: document.getElementById("v4Type").value,
          price: Number(document.getElementById("v4Price").value || 0),
          area: Number(document.getElementById("v4Area").value || 40),
          vip: isVip,
          isFree: !isVip,
          desc: document.getElementById("v4Desc").value.trim()
        };
        try {
          const arr = JSON.parse(localStorage.getItem("rb_built_listings_v1") || "[]");
          arr.unshift(entry);
          localStorage.setItem("rb_built_listings_v1", JSON.stringify(arr));
        } catch (_) {}
        dlg.close();
        runMainSearch();
        openV4Window("listing-detail", entry);
      });
    } else if (kind === "auth") {
      title.textContent = "Регистрация / Вход";
      body.innerHTML =
        '<div style="display:grid;gap:12px;max-width:480px">' +
          '<input id="v4Email" type="email" placeholder="Имейл на брокера">' +
          '<input id="v4Agency" placeholder="Агенция / Фирма">' +
          '<div style="display:flex;gap:8px">' +
            '<button type="button" class="btn primary" id="v4Reg">Регистрация</button>' +
            '<button type="button" class="btn" id="v4Out">Изход</button>' +
          '</div>' +
          '<div id="v4AuthMsg" style="color:#6ef2b2"></div>' +
        '</div>';
      body.querySelector("#v4Reg")?.addEventListener("click", () => {
        const email = document.getElementById("v4Email").value.trim();
        const agency = document.getElementById("v4Agency").value.trim() || "Independent";
        if (!email) return;
        localStorage.setItem("rb_broker_session_v1", JSON.stringify({ email, agency }));
        document.getElementById("v4AuthMsg").textContent = "Запазен профил: " + email;
      });
      body.querySelector("#v4Out")?.addEventListener("click", () => {
        localStorage.removeItem("rb_broker_session_v1");
        document.getElementById("v4AuthMsg").textContent = "Излязохте от профила.";
      });
    } else if (kind === "admin") {
      title.textContent = "Admin Panel";
      body.innerHTML = '<div style="display:grid;gap:8px">' + list.map((p) =>
        '<div class="rb-v4-card" style="display:flex;flex-direction:row;justify-content:space-between;align-items:center">' +
          '<span>#' + p.id + ' — ' + p.title + ' (' + p.city + ', ' + p.price + ' €)</span>' +
          '<button type="button" class="detail-btn" data-del="' + p.id + '">Изтрий</button>' +
        '</div>'
      ).join("") + '</div>';
      body.querySelectorAll("[data-del]").forEach((btn) => btn.addEventListener("click", () => {
        const id = String(btn.dataset.del);
        window.properties = (window.properties || []).filter((x) => String(x.id) !== id);
        try {
          const a = JSON.parse(localStorage.getItem("rb_built_listings_v1") || "[]").filter((x) => String(x.id) !== id);
          localStorage.setItem("rb_built_listings_v1", JSON.stringify(a));
        } catch (_) {}
        openV4Window("admin");
        runMainSearch();
      }));
    } else if (kind === "paypal") {
      title.textContent = "PayPal VIP / Абонаменти";
      body.innerHTML =
        '<div style="display:grid;gap:12px;max-width:500px">' +
          '<select id="v4Plan"><option value="19">VIP Start — 19 EUR</option><option value="49">Agency PRO — 49 EUR</option><option value="99">Unlimited — 99 EUR</option></select>' +
          '<input id="v4PayEmail" type="email" placeholder="PayPal имейл">' +
          '<button type="button" class="btn primary" id="v4PayCreate">Създай PayPal поръчка</button>' +
          '<div id="v4PayMsg" style="color:#6ef2b2"></div>' +
        '</div>';
      body.querySelector("#v4PayCreate")?.addEventListener("click", () => {
        const plan = document.getElementById("v4Plan").value;
        const email = document.getElementById("v4PayEmail").value.trim() || "guest";
        const order = { id: "PP-" + Date.now(), amount: Number(plan), payer: email, status: "PENDING_PAYPAL" };
        try {
          const h = JSON.parse(localStorage.getItem("rb_paypal_orders_v1") || "[]");
          h.unshift(order);
          localStorage.setItem("rb_paypal_orders_v1", JSON.stringify(h));
        } catch (_) {}
        document.getElementById("v4PayMsg").textContent = "Поръчка " + order.id + " за " + plan + " EUR.";
      });
    }

    if (!dlg.open) dlg.showModal();
  }

  function buildTopDock() {
    if (document.getElementById("rbV4Dock")) return;
    const dock = document.createElement("div");
    dock.id = "rbV4Dock";
    dock.className = "rb-v4-dock";
    const defs = [
      ["Начало", () => window.scrollTo({ top: 0, behavior: "smooth" })],
      ["Имоти", () => openV4Window("properties")],
      ["Услуги", () => openV4Window("services")],
      ["Акаунт на регистрираните", () => openV4Window("account")],
      ["Канали / Сайтове", () => openV4Window("channels")],
      ["+ Обикновена обява", () => openV4Window("builder-free")],
      ["✦ VIP обява", () => openV4Window("builder-vip")],
      ["Регистрация / Вход", () => openV4Window("auth")],
      ["Admin Panel", () => openV4Window("admin")],
      ["PayPal VIP", () => openV4Window("paypal")]
    ];
    defs.forEach(([label, fn], idx) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = idx === 6 || idx === 9 ? "btn primary" : "btn";
      b.textContent = label;
      b.addEventListener("click", fn);
      dock.appendChild(b);
    });
    const header = document.querySelector("header");
    header ? header.insertAdjacentElement("afterend", dock) : document.body.prepend(dock);
  }

  function runMainSearch() {
    const shell = document.getElementById("rbV4SearchShell");
    if (!shell) return;
    const city = (document.getElementById("v4SCity")?.value || "").trim().toLowerCase();
    const deal = (document.getElementById("v4SDeal")?.value || "").trim().toLowerCase();
    const maxPrice = Number(document.getElementById("v4SMaxPrice")?.value || 0);
    const areaTarget = Number(document.getElementById("v4SArea")?.value || 0);
    const maxSqm = Number(document.getElementById("v4SSqm")?.value || 0);

    const list = getAllListings().filter((p) => {
      if (city && !String(p.city || "").toLowerCase().includes(city)) return false;
      if (deal && !String(p.deal || "").toLowerCase().includes(deal)) return false;
      if (maxPrice > 0 && Number(p.price || 0) > maxPrice) return false;
      if (areaTarget > 0 && Math.abs(Number(p.area || 0) - areaTarget) > 25) return false;
      if (maxSqm > 0 && p.area > 0 && (Number(p.price || 0) / Number(p.area)) > maxSqm) return false;
      return true;
    });

    const idsBar = document.getElementById("rbV4IdsBar");
    const resGrid = document.getElementById("rbV4Results");
    if (idsBar) {
      idsBar.innerHTML = '<strong>Номера на обявите (' + list.length + '):</strong> ' + (
        list.length
          ? list.map((p) => '<button type="button" class="rb-v4-id-chip" data-open-id="' + p.id + '">#' + p.id + '</button>').join("")
          : '<span style="color:var(--muted)">Няма съвпадения</span>'
      );
      idsBar.querySelectorAll("[data-open-id]").forEach((chip) => {
        chip.addEventListener("click", () => {
          const item = list.find((x) => String(x.id) === String(chip.dataset.openId));
          if (item) openV4Window("listing-detail", item);
        });
      });
    }
    if (resGrid) {
      resGrid.innerHTML = list.map((p) =>
        '<div class="rb-v4-card ' + (p.vip ? "vip" : "") + '">' +
          '<strong>#' + p.id + ' • ' + (p.title || "") + '</strong>' +
          '<span>' + (p.city || "") + ' • ' + (p.deal || "Продажба") + '</span>' +
          '<span>' + (p.price || 0) + ' € • ' + (p.area || 0) + ' м²</span>' +
          '<button type="button" class="detail-btn" data-detail-id="' + p.id + '">Отвори в прозорец</button>' +
        '</div>'
      ).join("");
      resGrid.querySelectorAll("[data-detail-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = list.find((x) => String(x.id) === String(btn.dataset.detailId));
          if (item) openV4Window("listing-detail", item);
        });
      });
    }
  }

  function buildMainSearch() {
    if (document.getElementById("rbV4SearchShell")) return;
    const hero = document.querySelector(".hero");
    const shell = document.createElement("section");
    shell.id = "rbV4SearchShell";
    shell.className = "rb-v4-search-shell";
    shell.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">' +
        '<div><div class="eyebrow">ГЛАВНА ТЪРСАЧКА</div><h2 style="margin:2px 0 0">Търсене на имоти и номера на обяви</h2></div>' +
        '<button type="button" class="btn" id="rbV4ClearSearch">Изчисти</button>' +
      '</div>' +
      '<datalist id="rbV4CityList">' + BG_CITIES.map((c) => '<option value="' + c + '"></option>').join("") + '</datalist>' +
      '<div class="rb-v4-search-grid">' +
        '<input id="v4SCity" list="rbV4CityList" placeholder="Град (напр. София)">' +
        '<select id="v4SDeal"><option value="">Всички сделки</option><option value="продажба">Продажба</option><option value="наем">Наем</option><option value="отдаване">Отдаване</option><option value="търсене под наем">Търсене под наем</option><option value="търсим да купим">Търсим да купим</option></select>' +
        '<input id="v4SMaxPrice" type="number" min="0" placeholder="До цена (€, напр. 350)">' +
        '<input id="v4SArea" type="number" min="0" placeholder="Квадратура (~40 м²)">' +
        '<input id="v4SSqm" type="number" min="0" placeholder="Макс. цена/м² (€)">' +
      '</div>' +
      '<div class="rb-v4-ids-bar" id="rbV4IdsBar"></div>' +
      '<div class="rb-v4-results" id="rbV4Results"></div>';

    hero ? hero.insertAdjacentElement("afterend", shell) : document.body.prepend(shell);

    ["v4SCity","v4SDeal","v4SMaxPrice","v4SArea","v4SSqm"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) { el.addEventListener("input", runMainSearch); el.addEventListener("change", runMainSearch); }
    });
    document.getElementById("rbV4ClearSearch")?.addEventListener("click", () => {
      ["v4SCity","v4SDeal","v4SMaxPrice","v4SArea","v4SSqm"].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.value = "";
      });
      runMainSearch();
    });
    runMainSearch();
  }

  function init() {
    ensureWindowDialog();
    buildTopDock();
    buildMainSearch();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();`;

const jsBlock = `<script id="rb-window-app-v4-js">\n${clientCode}\n</script>`;

for (const file of files) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(file, path.join('backups', 'window-app-v4', `${path.basename(file)}-${stamp}.html`));
  let html = fs.readFileSync(file, 'utf8');
  html = html.replace(/<style[^>]*id=["']rb-window-app-v4-css["'][^>]*>[\s\S]*?<\/style>\s*/gi, '');
  html = html.replace(/<script[^>]*id=["']rb-window-app-v4-js["'][^>]*>[\s\S]*?<\/script>\s*/gi, '');
  html = html.includes('</head>') ? html.replace('</head>', `${cssBlock}\n</head>`) : `${cssBlock}\n${html}`;
  html = html.includes('</body>') ? html.replace('</body>', `${jsBlock}\n</body>`) : `${html}\n${jsBlock}`;
  fs.writeFileSync(file, html, 'utf8');
  console.log('Built window app v4 in', file);
}
