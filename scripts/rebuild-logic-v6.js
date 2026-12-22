const fs = require('fs');
const path = require('path');

const files = ['index.html', 'public/index.html'].filter((f) => fs.existsSync(f));
if (!files.length) {
  console.error('No index.html found');
  process.exit(1);
}

const cssBlock = `<style id="rb-v6-css">
  .rb-v6-bar{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;padding:12px 16px;background:rgba(7,11,19,.95);border-bottom:1px solid rgba(233,191,112,.35);position:sticky;top:0;z-index:60}
  .rb-v6-box{max-width:1180px;margin:20px auto;padding:22px;background:#0c121e;border:1px solid rgba(233,191,112,.35);border-radius:16px;color:#f6f3ee}
  .rb-v6-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;margin-top:12px}
  .rb-v6-form-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:12px}
  .rb-v6-box input,.rb-v6-box select,.rb-v6-box textarea{width:100%;padding:11px;background:#070b14;color:#fff;border:1px solid #334057;border-radius:9px;font:inherit}
  .rb-v6-ids{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:12px;padding:10px;background:#080d17;border:1px solid #263248;border-radius:10px}
  .rb-v6-chip{background:#152033;color:#e9bf70;border:1px solid rgba(233,191,112,.5);padding:5px 10px;border-radius:999px;font-weight:700;cursor:pointer}
  .rb-v6-cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:14px}
  .rb-v6-card{background:#121b2d;border:1px solid #2c3852;border-radius:12px;padding:14px;display:grid;gap:8px}
  .rb-v6-card.plan-12{border-color:#e9bf70;box-shadow:0 0 24px rgba(233,191,112,.2)}
  .rb-v6-card.plan-7{border-color:#5ecbff}
  .rb-v6-card.plan-3{border-color:#6ef2b2}
  .rb-v6-crest{height:44px;width:44px;object-fit:cover;border-radius:8px;border:1px solid #e9bf70}
  .rb-v6-badge{display:inline-flex;align-items:center;gap:4px;font-size:11px;font-weight:700;padding:3px 8px;border-radius:999px;background:#1a2438;color:#e9bf70;border:1px solid rgba(233,191,112,.45)}
  .rb-v6-thumbs{display:flex;gap:6px;flex-wrap:wrap}
  .rb-v6-thumbs img{width:82px;height:62px;object-fit:cover;border-radius:6px;border:1px solid #334057}
  .rb-v6-dlg{width:min(1060px,96vw);max-height:90vh;background:#0d1320;color:#f6f3ee;border:1px solid #e9bf70;border-radius:18px;padding:0;overflow:hidden}
  .rb-v6-dlg-head{display:flex;justify-content:space-between;align-items:center;padding:15px 20px;background:#070b14;border-bottom:1px solid #28344c}
  .rb-v6-dlg-body{padding:20px;overflow:auto;max-height:calc(90vh - 70px)}
  @media(max-width:980px){.rb-v6-grid,.rb-v6-form-grid,.rb-v6-cards{grid-template-columns:1fr 1fr}}
  @media(max-width:600px){.rb-v6-grid,.rb-v6-form-grid,.rb-v6-cards{grid-template-columns:1fr}}
</style>`;

const clientCode = String.raw`(function () {
  if (window.__rbV6Ready) return;
  window.__rbV6Ready = true;

  const LISTINGS_KEY = "rb_v6_listings";
  const ALERTS_KEY = "rb_v6_demand_alerts";
  const PLAN_KEY = "rb_v6_user_plan";
  const MEDIA_COUNT_KEY = "rb_v6_free_media_used";
  const KEEPER_ID = "#2RST5X8ZET24W";
  const TON_ADDRESS = "UQBOxLg-Vq86U_y1oJyUFTmvn6tedptaPQ4d3CDUq4O2T_7H";

  const PLANS = {
    0: { name: "FREE", price: 0, monthlyLimit: 999999, mediaAllowed: false, rank: 0 },
    3: { name: "STANDARD", price: 3, monthlyLimit: 20, mediaAllowed: true, rank: 1 },
    7: { name: "NORMAL", price: 7, monthlyLimit: 60, mediaAllowed: true, rank: 2 },
    12: { name: "FULL", price: 12, monthlyLimit: 500, mediaAllowed: true, rank: 3 }
  };

  function getPlan() {
    const p = Number(localStorage.getItem(PLAN_KEY) || "0");
    return PLANS[p] ? p : 0;
  }
  function getFreeMediaUsed() {
    return Number(localStorage.getItem(MEDIA_COUNT_KEY) || "0");
  }
  function loadListings() {
    let arr = [];
    try { arr = JSON.parse(localStorage.getItem(LISTINGS_KEY) || "[]"); } catch (_) {}
    const now = Date.now();
    // Avtomatichno iztrivane na izteklite obqvi (30 / 60 / 90 dni)
    const active = arr.filter((x) => !x.expiresAt || x.expiresAt > now);
    if (active.length !== arr.length) {
      localStorage.setItem(LISTINGS_KEY, JSON.stringify(active));
    }
    return active;
  }
  function saveListings(arr) {
    try { localStorage.setItem(LISTINGS_KEY, JSON.stringify(arr)); } catch (_) {}
  }
  function embedVideoHtml(url) {
    if (!url) return "";
    const safe = url.trim();
    if (safe.includes("youtube.com/watch?v=")) {
      const id = safe.split("v=")[1].split("&")[0];
      return '<iframe width="100%" height="190" style="border:0;border-radius:8px" src="https://www.youtube.com/embed/' + id + '" allowfullscreen></iframe>';
    }
    if (safe.includes("youtu.be/")) {
      const id = safe.split("youtu.be/")[1].split("?")[0];
      return '<iframe width="100%" height="190" style="border:0;border-radius:8px" src="https://www.youtube.com/embed/' + id + '" allowfullscreen></iframe>';
    }
    return '<a href="' + safe + '" target="_blank" rel="noopener" style="color:#e9bf70;font-size:13px">▶ Отвори видеото (TikTok / Instagram / Patreon / линк)</a>';
  }
  function mapUrl(country, city, address) {
    const q = encodeURIComponent([address, city, country].filter(Boolean).join(", "));
    return "https://www.google.com/maps/search/?api=1&query=" + q;
  }
  function readFilesAsDataUrls(files, limit) {
    const slice = [...files].slice(0, limit);
    return Promise.all(slice.map((file) => new Promise((res) => {
      const r = new FileReader();
      r.onload = () => res(String(r.result || ""));
      r.onerror = () => res("");
      r.readAsDataURL(file);
    }))).then((list) => list.filter(Boolean));
  }

  function ensureDialog() {
    if (document.getElementById("rbV6Dlg")) return;
    const dlg = document.createElement("dialog");
    dlg.id = "rbV6Dlg";
    dlg.className = "rb-v6-dlg";
    dlg.innerHTML =
      '<div class="rb-v6-dlg-head">' +
        '<h3 id="rbV6DlgTitle" style="margin:0;color:#e9bf70">Прозорец</h3>' +
        '<button type="button" class="modal-close" id="rbV6DlgClose">Затвори ✕</button>' +
      '</div>' +
      '<div class="rb-v6-dlg-body" id="rbV6DlgBody"></div>';
    document.body.appendChild(dlg);
    document.getElementById("rbV6DlgClose").addEventListener("click", () => dlg.close());
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  }

  function renderCard(p) {
    const planCls = p.planRank === 3 ? "plan-12" : p.planRank === 2 ? "plan-7" : p.planRank === 1 ? "plan-3" : "";
    const subTick = p.planPrice > 0 ? '<span class="rb-v6-badge">✓ Абонамент ' + p.planPrice + '€</span>' : '<span class="rb-v6-badge">FREE</span>';
    const crest = p.crest ? '<img class="rb-v6-crest" src="' + p.crest + '" alt="Герб">' : "";
    const imgs = Array.isArray(p.images) && p.images.length
      ? '<div class="rb-v6-thumbs">' + p.images.map((src) => '<img src="' + src + '" alt="Снимка">').join("") + '</div>'
      : "";
    const vid = p.videoUrl ? embedVideoHtml(p.videoUrl) : "";
    const daysLeft = p.expiresAt ? Math.max(0, Math.ceil((p.expiresAt - Date.now()) / 86400000)) : 30;
    return '<div class="rb-v6-card ' + planCls + '">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px">' +
        '<div style="display:flex;align-items:center;gap:8px">' + crest + '<strong>#' + p.id + ' • ' + (p.title || p.type) + '</strong></div>' +
        subTick +
      '</div>' +
      '<div>' + p.country + ', ' + p.city + ' • ' + p.deal + ' • ' + p.role + '</div>' +
      '<div><strong>' + p.price + ' €</strong> • ' + p.area + ' м² • Валидност: ' + daysLeft + ' дни</div>' +
      (p.phone ? '<div>Тел: ' + p.phone + ' • ' + (p.ownerName || "") + '</div>' : '') +
      imgs + vid +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
        '<a class="btn" href="' + mapUrl(p.country, p.city, p.address) + '" target="_blank" rel="noopener">📍 Отвори в Map</a>' +
      '</div>' +
    '</div>';
  }

  function openHomeFreeWindow() {
    ensureDialog();
    const dlg = document.getElementById("rbV6Dlg");
    document.getElementById("rbV6DlgTitle").textContent = "HOME — Безплатни обяви (FREE)";
    const freeOnly = loadListings().filter((x) => !x.images || x.images.length === 0);
    document.getElementById("rbV6DlgBody").innerHTML = freeOnly.length
      ? '<div class="rb-v6-cards">' + freeOnly.map(renderCard).join("") + '</div>'
      : '<p>Все още няма FREE текстови обяви.</p>';
    dlg.showModal();
  }

  function openPlansWindow() {
    ensureDialog();
    const dlg = document.getElementById("rbV6Dlg");
    const cur = getPlan();
    document.getElementById("rbV6DlgTitle").textContent = "Абонаменти & Плащания (Keeper / Telegram Stars)";
    document.getElementById("rbV6DlgBody").innerHTML =
      '<div class="rb-v6-card" style="margin-bottom:14px">' +
        '<strong>Активен план:</strong> ' + PLANS[cur].name + ' (' + cur + '€) • Използвани безплатни медийни обяви: ' + getFreeMediaUsed() + '/3' +
        '<div>Keeper ID: <code>' + KEEPER_ID + '</code> • Адрес: <code style="word-break:break-all">' + TON_ADDRESS + '</code></div>' +
        '<a class="btn" href="https://t.me/redsecred_bot" target="_blank" rel="noopener">⭐ Плати с Telegram Stars в @redsecred_bot</a>' +
      '</div>' +
      '<div class="rb-v6-cards">' +
        '<div class="rb-v6-card plan-3"><strong>STANDARD — 3€ / мес.</strong><span>20 обяви със снимки и видео + тик за абонамент</span><button class="btn primary" data-pick-plan="3">Активирай 3€</button></div>' +
        '<div class="rb-v6-card plan-7"><strong>NORMAL — 7€ / мес.</strong><span>60 обяви със снимки и видео + по-висок приоритет</span><button class="btn primary" data-pick-plan="7">Активирай 7€</button></div>' +
        '<div class="rb-v6-card plan-12"><strong>FULL — 12€ / мес.</strong><span>500 обяви със снимки и видео + #1 при сходство</span><button class="btn primary" data-pick-plan="12">Активирай 12€</button></div>' +
      '</div>';
    dlg.querySelectorAll("[data-pick-plan]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const plan = btn.dataset.pickPlan;
        localStorage.setItem(PLAN_KEY, plan);
        try {
          await fetch("/api/payments/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ plan: Number(plan), keeperId: KEEPER_ID, channel: "telegram_stars_or_keeper" })
          });
        } catch (_) {}
        dlg.close();
        renderAll();
      });
    });
    dlg.showModal();
  }

  function openDemandWindow() {
    ensureDialog();
    const dlg = document.getElementById("rbV6Dlg");
    document.getElementById("rbV6DlgTitle").textContent = "Заяви търсене на имот (Известия за абонирани)";
    document.getElementById("rbV6DlgBody").innerHTML =
      '<form id="rbV6DemandForm" style="display:grid;gap:10px;max-width:560px">' +
        '<input id="dmCity" required placeholder="Град">' +
        '<input id="dmArea" type="number" placeholder="Квадратура (м²)">' +
        '<input id="dmPrice" type="number" placeholder="Бюджет (€)">' +
        '<select id="dmDeal"><option>Наем</option><option>Продажба</option><option>Покупка</option><option>Отдаване под наем</option></select>' +
        '<textarea id="dmNote" placeholder="Контакт и допълнителни изисквания"></textarea>' +
        '<button type="submit" class="btn primary">Изпрати заявка и уведоми абонираните (3€ / 7€ / 12€)</button>' +
      '</form>';
    dlg.querySelector("#rbV6DemandForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const alertObj = {
        id: "REQ-" + Date.now(),
        city: document.getElementById("dmCity").value.trim(),
        area: Number(document.getElementById("dmArea").value || 0),
        price: Number(document.getElementById("dmPrice").value || 0),
        deal: document.getElementById("dmDeal").value,
        note: document.getElementById("dmNote").value.trim(),
        createdAt: Date.now()
      };
      let alerts = [];
      try { alerts = JSON.parse(localStorage.getItem(ALERTS_KEY) || "[]"); } catch (_) {}
      alerts.unshift(alertObj);
      localStorage.setItem(ALERTS_KEY, JSON.stringify(alerts));
      try {
        await fetch("/api/alerts/broadcast", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(alertObj)
        });
      } catch (_) {}
      dlg.close();
      alert("Заявката е пусната! Абонираните на 3€, 7€ и 12€ ще получат известие в сайта и в Telegram бота.");
    });
    dlg.showModal();
  }

  function renderAll() {
    const cityQ = (document.getElementById("v6SCity")?.value || "").trim().toLowerCase();
    const countryQ = (document.getElementById("v6SCountry")?.value || "").trim().toLowerCase();
    const maxArea = Number(document.getElementById("v6SArea")?.value || 0);
    const maxPrice = Number(document.getElementById("v6SPrice")?.value || 0);
    const dealQ = (document.getElementById("v6SDeal")?.value || "").trim().toLowerCase();

    const matched = loadListings().filter((p) => {
      if (cityQ && !String(p.city || "").toLowerCase().includes(cityQ)) return false;
      if (countryQ && !String(p.country || "").toLowerCase().includes(countryQ)) return false;
      if (maxArea > 0 && Number(p.area || 0) > maxArea) return false;
      if (maxPrice > 0 && Number(p.price || 0) > maxPrice) return false;
      if (dealQ && !String(p.deal || "").toLowerCase().includes(dealQ)) return false;
      return true;
    }).sort((a, b) => (b.planRank || 0) - (a.planRank || 0) || (b.createdAt || 0) - (a.createdAt || 0));

    const idsEl = document.getElementById("rbV6Ids");
    if (idsEl) {
      idsEl.innerHTML = '<strong>Номера на обявите (' + matched.length + '):</strong> ' +
        (matched.length ? matched.map((p) => '<span class="rb-v6-chip">#' + p.id + '</span>').join("") : '<span>Няма съвпадения</span>');
    }

    // Na glavnata stranica izliza samo tova, koeto ima SNIMKI
    const withPhotos = matched.filter((p) => Array.isArray(p.images) && p.images.length > 0);
    const mainFeed = document.getElementById("rbV6MainFeed");
    if (mainFeed) {
      mainFeed.innerHTML = withPhotos.length
        ? withPhotos.map(renderCard).join("")
        : '<p style="color:#9aa7bd">Няма обяви със снимки по този филтър. Безплатните текстови обяви са в прозореца HOME горе.</p>';
    }
  }

  function buildUI() {
    if (!document.getElementById("rbV6TopBar")) {
      const bar = document.createElement("div");
      bar.id = "rbV6TopBar";
      bar.className = "rb-v6-bar";
      bar.innerHTML =
        '<button type="button" class="btn primary" id="rbV6BtnHome">HOME (FREE обяви)</button>' +
        '<button type="button" class="btn" id="rbV6BtnDemand">Търсене на имот (Заявка)</button>' +
        '<button type="button" class="btn primary" id="rbV6BtnPlans">Абонаменти 3€ / 7€ / 12€</button>';
      document.body.prepend(bar);
      document.getElementById("rbV6BtnHome").addEventListener("click", openHomeFreeWindow);
      document.getElementById("rbV6BtnDemand").addEventListener("click", openDemandWindow);
      document.getElementById("rbV6BtnPlans").addEventListener("click", openPlansWindow);
    }

    if (!document.getElementById("rbV6SearchBox")) {
      const hero = document.querySelector(".hero") || document.body.firstChild;
      const box = document.createElement("section");
      box.id = "rbV6SearchBox";
      box.className = "rb-v6-box";
      box.innerHTML =
        '<h2 style="margin:0;color:#e9bf70">Търсене на имоти</h2>' +
        '<div class="rb-v6-grid">' +
          '<input id="v6SCountry" placeholder="Държава (България...)">' +
          '<input id="v6SCity" placeholder="Град">' +
          '<input id="v6SArea" type="number" placeholder="До кв. м">' +
          '<input id="v6SPrice" type="number" placeholder="До цена (€)">' +
          '<select id="v6SDeal"><option value="">Всички сделки</option><option>Продажба</option><option>Покупка</option><option>Наем</option><option>Отдаване под наем</option><option>Без брокер</option><option>Без агенция</option></select>' +
        '</div>' +
        '<div class="rb-v6-ids" id="rbV6Ids"></div>' +
        '<hr style="border-color:#263248;margin:20px 0">' +
        '<h3 style="margin:0;color:#e9bf70">Качване на обява (FREE / до 3 безплатни със снимки и видео)</h3>' +
        '<form id="rbV6PostForm" class="rb-v6-form-grid">' +
          '<input id="pfTitle" required placeholder="Заглавие">' +
          '<input id="pfCountry" required value="България" placeholder="Държава">' +
          '<input id="pfCity" required placeholder="Град">' +
          '<input id="pfAddress" placeholder="Адрес (за авто Map бутон)">' +
          '<input id="pfPrice" type="number" required placeholder="Цена (€)">' +
          '<input id="pfArea" type="number" required placeholder="Площ (кв. м)">' +
          '<select id="pfDeal"><option>Продажба</option><option>Покупка</option><option>Наем</option><option>Отдаване под наем</option></select>' +
          '<select id="pfRole"><option value="Частно лице">Частно лице</option><option value="Брокер">Брокер</option><option value="Агенция">Агенция</option></select>' +
          '<select id="pfValidity"><option value="30">Валидност: 30 дни</option><option value="60">Валидност: 60 дни</option><option value="90">Валидност: 90 дни</option></select>' +
          '<input id="pfName" placeholder="Имена (не е задължително за частно лице)">' +
          '<input id="pfPhone" placeholder="Телефон (не е задължително за частно лице)">' +
          '<input id="pfVideo" placeholder="Видео линк (YouTube / TikTok / Instagram / Patreon)">' +
          '<div id="pfPhotosWrap"><label style="font-size:12px;color:#e9bf70">Снимки (до 3):</label><input id="pfPhotos" type="file" accept="image/*" multiple></div>' +
          '<div id="pfCrestWrap"><label style="font-size:12px;color:#e9bf70">Герб / Лого (по желание; за Агенция горе):</label><input id="pfCrest" type="file" accept="image/*"></div>' +
          '<button type="submit" class="btn primary">Публикувай обява</button>' +
        '</form>' +
        '<div id="rbV6PostMsg" style="margin-top:8px;color:#6ef2b2;font-size:13px"></div>' +
        '<h3 style="margin:20px 0 0;color:#e9bf70">Обяви със снимки (на главната страница)</h3>' +
        '<div class="rb-v6-cards" id="rbV6MainFeed"></div>';

      hero && hero.parentElement ? hero.insertAdjacentElement("afterend", box) : document.body.appendChild(box);

      ["v6SCountry","v6SCity","v6SArea","v6SPrice","v6SDeal"].forEach((id) => {
        const el = document.getElementById(id);
        if (el) { el.addEventListener("input", renderAll); el.addEventListener("change", renderAll); }
      });

      document.getElementById("pfRole").addEventListener("change", (e) => {
        const crestInput = document.getElementById("pfCrest");
        crestInput.required = e.target.value === "Агенция";
      });

      document.getElementById("rbV6PostForm").addEventListener("submit", async (e) => {
        e.preventDefault();
        const plan = getPlan();
        const freeUsed = getFreeMediaUsed();
        const canUseMedia = plan > 0 || freeUsed < 3;

        const photoFiles = document.getElementById("pfPhotos").files || [];
        const crestFiles = document.getElementById("pfCrest").files || [];
        const images = canUseMedia ? await readFilesAsDataUrls(photoFiles, 3) : [];
        const crests = await readFilesAsDataUrls(crestFiles, 1);
        const videoUrl = canUseMedia ? document.getElementById("pfVideo").value.trim() : "";

        if (plan === 0 && (images.length > 0 || videoUrl)) {
          localStorage.setItem(MEDIA_COUNT_KEY, String(freeUsed + 1));
        }

        const days = Number(document.getElementById("pfValidity").value || "30");
        const entry = {
          id: Math.floor(1000 + Math.random() * 9000),
          title: document.getElementById("pfTitle").value.trim(),
          country: document.getElementById("pfCountry").value.trim(),
          city: document.getElementById("pfCity").value.trim(),
          address: document.getElementById("pfAddress").value.trim(),
          price: Number(document.getElementById("pfPrice").value || 0),
          area: Number(document.getElementById("pfArea").value || 0),
          deal: document.getElementById("pfDeal").value,
          role: document.getElementById("pfRole").value,
          ownerName: document.getElementById("pfName").value.trim(),
          phone: document.getElementById("pfPhone").value.trim(),
          images,
          crest: crests[0] || "",
          videoUrl,
          planPrice: plan,
          planRank: PLANS[plan].rank,
          createdAt: Date.now(),
          expiresAt: Date.now() + days * 86400000
        };

        const list = loadListings();
        list.unshift(entry);
        saveListings(list);

        try {
          await fetch("/api/listings", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(entry)
          });
        } catch (_) {}

        const msg = document.getElementById("rbV6PostMsg");
        msg.textContent = images.length
          ? "Обява #" + entry.id + " е качена със снимки на главната страница!"
          : "Обява #" + entry.id + " е качена като FREE (без снимки) в прозореца HOME горе.";
        e.target.reset();
        renderAll();
      });

      renderAll();
    }
  }

  function init() { ensureDialog(); buildUI(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();`;

const jsBlock = `<script id="rb-v6-js">\n${clientCode}\n</script>`;

for (const file of files) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(file, path.join('backups', 'v6-logic', `${path.basename(file)}-${stamp}.html`));
  let html = fs.readFileSync(file, 'utf8');
  html = html.replace(/<style[^>]*id=["']rb-v6-css["'][^>]*>[\s\S]*?<\/style>\s*/gi, '');
  html = html.replace(/<script[^>]*id=["']rb-v6-js["'][^>]*>[\s\S]*?<\/script>\s*/gi, '');
  html = html.includes('</head>') ? html.replace('</head>', `${cssBlock}\n</head>`) : `${cssBlock}\n${html}`;
  html = html.includes('</body>') ? html.replace('</body>', `${jsBlock}\n</body>`) : `${html}\n${jsBlock}`;
  fs.writeFileSync(file, html, 'utf8');
  console.log('Applied V6 logic to', file);
}
