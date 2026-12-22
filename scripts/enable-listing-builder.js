const fs = require('fs');
const path = require('path');

const files = ['index.html', 'public/index.html'].filter((f) => fs.existsSync(f));
if (!files.length) {
  console.error('No index.html found');
  process.exit(1);
}

const cssBlock = `<style id="rb-listing-builder-css">
  .rb-tier-switch{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:4px 0 8px}
  .rb-tier-btn{padding:12px;border-radius:10px;border:1px solid #3d485e;background:#0a101b;color:#dce1ea;font-weight:bold;text-align:left}
  .rb-tier-btn small{display:block;font-weight:normal;color:var(--muted);margin-top:3px}
  .rb-tier-btn.active-free{border-color:#2ec47b;background:#0d281c;color:#7bf5b9}
  .rb-tier-btn.active-vip{border-color:var(--gold);background:linear-gradient(135deg,#2a200d,#141926);color:var(--gold)}
  .card.rb-vip-card{border-color:var(--gold);box-shadow:0 16px 38px rgba(233,191,112,.14)}
  .rb-builder-dialog{width:min(680px,95vw);background:#111724;color:#f6f3ee;border:1px solid var(--gold);border-radius:16px;padding:0}
  .rb-builder-form{padding:24px;display:grid;gap:13px}
  .rb-builder-row{display:grid;grid-template-columns:1fr 1fr;gap:12px}
  .rb-builder-form label{display:block;color:var(--gold);font-size:11px;letter-spacing:1px;margin-bottom:5px}
  .rb-builder-form input,.rb-builder-form select,.rb-builder-form textarea{width:100%;padding:12px;background:#0a101b;color:#fff;border:1px solid #354052;border-radius:9px}
  .rb-builder-form textarea{min-height:84px;resize:vertical}
  .rb-builder-status{font-size:13px;color:#6ef2b2;min-height:18px}
  @media(max-width:640px){.rb-tier-switch,.rb-builder-row{grid-template-columns:1fr}}
</style>`;

const clientCode = String.raw`(function () {
  if (window.__rbListingBuilderReady) return;
  window.__rbListingBuilderReady = true;

  const KEY = "rb_built_listings_v1";
  let selectedTier = "standard";

  function loadBuilt() {
    try {
      const d = JSON.parse(localStorage.getItem(KEY) || "[]");
      return Array.isArray(d) ? d : [];
    } catch (_) {
      return [];
    }
  }

  function saveBuilt(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (_) {}
  }

  function syncTierUI() {
    const fBtn = document.getElementById("rbTierFree");
    const vBtn = document.getElementById("rbTierVip");
    const pWrap = document.getElementById("rbVipPlanWrap");
    if (fBtn) fBtn.className = "rb-tier-btn" + (selectedTier === "standard" ? " active-free" : "");
    if (vBtn) vBtn.className = "rb-tier-btn" + (selectedTier === "vip" ? " active-vip" : "");
    if (pWrap) pWrap.style.display = selectedTier === "vip" ? "" : "none";
  }

  function ensureDialog() {
    if (document.getElementById("rbBuilderModal")) return;
    const dlg = document.createElement("dialog");
    dlg.id = "rbBuilderModal";
    dlg.className = "rb-builder-dialog";
    dlg.innerHTML =
      '<form class="rb-builder-form" id="rbBuilderForm">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:12px">' +
          '<div><div class="eyebrow">LISTING BUILDER</div><h2 style="margin:4px 0 0">Билдър на обикновена / VIP обява</h2></div>' +
          '<button type="button" class="modal-close" id="rbBuilderClose">Затвори ✕</button>' +
        '</div>' +
        '<div class="rb-tier-switch">' +
          '<button type="button" class="rb-tier-btn active-free" id="rbTierFree">ОБИКНОВЕНА (FREE)<small>Стандартен списък, безплатно</small></button>' +
          '<button type="button" class="rb-tier-btn" id="rbTierVip">VIP EXCLUSIVE<small>Приоритет, златен борд, PayPal промо</small></button>' +
        '</div>' +
        '<div id="rbVipPlanWrap" style="display:none">' +
          '<label for="rbVipDays">VIP ПЕРИОД / ПАКЕТ</label>' +
          '<select id="rbVipDays">' +
            '<option value="7d-19">7 дни VIP Boost (19 EUR)</option>' +
            '<option value="30d-49">30 дни Agency VIP (49 EUR)</option>' +
            '<option value="90d-99">90 дни Top Showcase (99 EUR)</option>' +
          '</select>' +
        '</div>' +
        '<div class="rb-builder-row">' +
          '<div><label for="rbBTitle">ЗАГЛАВИЕ *</label><input id="rbBTitle" required placeholder="Напр. Тристаен апартамент"></div>' +
          '<div><label for="rbBDeal">ВИД СДЕЛКА</label><select id="rbBDeal"><option value="sale">Продажба / Покупка</option><option value="rent">Наем / Отдаване</option></select></div>' +
        '</div>' +
        '<div class="rb-builder-row">' +
          '<div><label for="rbBCity">ГРАД *</label><input id="rbBCity" required placeholder="София, Перник, Варна..."></div>' +
          '<div><label for="rbBDistrict">КВАРТАЛ</label><input id="rbBDistrict" placeholder="Център"></div>' +
        '</div>' +
        '<div class="rb-builder-row">' +
          '<div><label for="rbBType">ТИП ИМОТ</label><select id="rbBType"><option value="Апартамент">Апартамент</option><option value="Къща">Къща</option><option value="Вила">Вила</option><option value="Пентхаус">Пентхаус</option><option value="Hostel">Hostel</option><option value="Hotel">Hotel</option></select></div>' +
          '<div><label for="rbBPrice">ЦЕНА (EUR) *</label><input id="rbBPrice" type="number" min="1" required placeholder="185000"></div>' +
        '</div>' +
        '<div class="rb-builder-row">' +
          '<div><label for="rbBArea">ПЛОЩ (m2)</label><input id="rbBArea" type="number" min="10" value="95"></div>' +
          '<div><label for="rbBBeds">СТАИ / СПАЛНИ</label><input id="rbBBeds" type="number" min="0" max="50" value="3"></div>' +
        '</div>' +
        '<div><label for="rbBImage">СНИМКА URL (ПО ИЗБОР)</label><input id="rbBImage" type="url" placeholder="/assets/hero-custom.jpg или https://..."></div>' +
        '<div><label for="rbBDesc">ОПИСАНИЕ</label><textarea id="rbBDesc" placeholder="Ключови предимства, изложение, контакт..."></textarea></div>' +
        '<div class="rb-builder-status" id="rbBuilderStatus"></div>' +
        '<div style="display:flex;justify-content:flex-end;gap:10px;flex-wrap:wrap">' +
          '<button type="button" class="btn" id="rbBuilderCancel">Отказ</button>' +
          '<button type="submit" class="btn primary" id="rbBuilderSubmit">Създай обявата</button>' +
        '</div>' +
      '</form>';
    document.body.appendChild(dlg);

    document.getElementById("rbBuilderClose").addEventListener("click", () => dlg.close());
    document.getElementById("rbBuilderCancel").addEventListener("click", () => dlg.close());
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
    document.getElementById("rbTierFree").addEventListener("click", () => { selectedTier = "standard"; syncTierUI(); });
    document.getElementById("rbTierVip").addEventListener("click", () => { selectedTier = "vip"; syncTierUI(); });
    document.getElementById("rbBuilderForm").addEventListener("submit", onBuildSubmit);
  }

  function openBuilder(defaultTier) {
    ensureDialog();
    selectedTier = defaultTier === "vip" ? "vip" : "standard";
    syncTierUI();
    const st = document.getElementById("rbBuilderStatus");
    if (st) st.textContent = "";
    document.getElementById("rbBuilderModal").showModal();
  }

  function mergeBuilt() {
    if (!Array.isArray(window.properties)) return;
    const built = loadBuilt();
    for (const item of built) {
      const idx = window.properties.findIndex((p) => String(p.id) === String(item.id));
      if (idx === -1) window.properties.unshift(item);
    }
    window.properties.sort((a, b) => (b.vip ? 1 : 0) - (a.vip ? 1 : 0));
  }

  function decorateVipCards() {
    if (!Array.isArray(window.properties)) return;
    const vipIds = new Set(window.properties.filter((p) => p.vip).map((p) => String(p.id)));
    document.querySelectorAll("#propertyGrid .card").forEach((card) => {
      const id = String(card.getAttribute("data-id") || "");
      card.classList.toggle("rb-vip-card", vipIds.has(id));
    });
  }

  async function onBuildSubmit(e) {
    e.preventDefault();
    const isVip = selectedTier === "vip";
    const vipPlan = document.getElementById("rbVipDays")?.value || "7d-19";
    const title = document.getElementById("rbBTitle").value.trim();
    const deal = document.getElementById("rbBDeal").value;
    const city = document.getElementById("rbBCity").value.trim();
    const district = document.getElementById("rbBDistrict").value.trim() || "Център";
    const type = document.getElementById("rbBType").value;
    const price = Number(document.getElementById("rbBPrice").value || 0);
    const area = Number(document.getElementById("rbBArea").value || 95);
    const beds = Number(document.getElementById("rbBBeds").value || 2);
    const imgUrl = document.getElementById("rbBImage").value.trim() || "/assets/hero-custom.jpg";
    const descBase = document.getElementById("rbBDesc").value.trim() || (isVip ? "VIP обява с приоритет." : "Стандартна обява.");

    const entry = {
      id: (isVip ? "vip-" : "free-") + Date.now(),
      title,
      city,
      district,
      type,
      deal,
      price,
      area,
      beds,
      vip: isVip,
      isFree: !isVip,
      vipPlan: isVip ? vipPlan : null,
      image: imgUrl,
      desc: descBase
    };

    const list = loadBuilt();
    list.unshift(entry);
    saveBuilt(list);

    try {
      await fetch("/api/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(entry)
      });
    } catch (_) {}

    mergeBuilt();
    if (typeof window.render === "function") window.render();
    decorateVipCards();

    const st = document.getElementById("rbBuilderStatus");
    if (st) {
      st.textContent = isVip
        ? "VIP обявата е създадена (" + vipPlan + "). Ако има PayPal плащане, потвърди го в PayPal таба."
        : "Обикновената FREE обява е публикувана.";
    }

    setTimeout(() => {
      document.getElementById("rbBuilderForm").reset();
      document.getElementById("rbBuilderModal").close();
      document.getElementById("properties")?.scrollIntoView({ behavior: "smooth" });
    }, 650);
  }

  function injectButtons() {
    const bar = document.getElementById("rbSuiteBar");
    const head = document.querySelector("#properties .section-head");
    const target = bar || head;
    if (!target) return;

    if (!document.getElementById("rbBuildFreeBtn")) {
      const bFree = document.createElement("button");
      bFree.type = "button";
      bFree.id = "rbBuildFreeBtn";
      bFree.className = "btn";
      bFree.textContent = "+ Обикновена обява";
      bFree.addEventListener("click", () => openBuilder("standard"));
      target.appendChild(bFree);
    }
    if (!document.getElementById("rbBuildVipBtn")) {
      const bVip = document.createElement("button");
      bVip.type = "button";
      bVip.id = "rbBuildVipBtn";
      bVip.className = "btn primary";
      bVip.textContent = "✦ VIP обява";
      bVip.addEventListener("click", () => openBuilder("vip"));
      target.appendChild(bVip);
    }
  }

  function hookRender() {
    if (typeof window.render === "function" && !window.__rbBuilderRenderHooked) {
      window.__rbBuilderRenderHooked = true;
      const prev = window.render;
      window.render = function () {
        mergeBuilt();
        prev();
        decorateVipCards();
      };
    }
  }

  function init() {
    ensureDialog();
    injectButtons();
    hookRender();
    mergeBuilt();
    if (typeof window.render === "function") window.render();
    decorateVipCards();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
  setTimeout(init, 350);
})();`;

const jsBlock = `<script id="rb-listing-builder-js">\n${clientCode}\n</script>`;

for (const file of files) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(file, path.join('backups', 'listing-builder', `${path.basename(file)}-${stamp}.html`));
  let html = fs.readFileSync(file, 'utf8');
  html = html.replace(/<style[^>]*id=["']rb-listing-builder-css["'][^>]*>[\s\S]*?<\/style>\s*/gi, '');
  html = html.replace(/<script[^>]*id=["']rb-listing-builder-js["'][^>]*>[\s\S]*?<\/script>\s*/gi, '');
  html = html.includes('</head>') ? html.replace('</head>', `${cssBlock}\n</head>`) : `${cssBlock}\n${html}`;
  html = html.includes('</body>') ? html.replace('</body>', `${jsBlock}\n</body>`) : `${html}\n${jsBlock}`;
  fs.writeFileSync(file, html, 'utf8');
  console.log('Injected listing builder into', file);
}
