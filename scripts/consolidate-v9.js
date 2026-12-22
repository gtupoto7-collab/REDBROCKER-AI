const fs = require('fs');
const path = require('path');

const files = ['index.html', 'public/index.html'].filter((f) => fs.existsSync(f));
if (!files.length) {
  console.error('No index.html found');
  process.exit(1);
}

const cssBlock = `<style id="rb-consolidate-v9-css">
  #rbV4Dock, #rbTopUtilityBar, #rbSuiteBar { display: none !important; }
  .rb-v9-bar {
    display: flex; gap: 8px; flex-wrap: wrap; align-items: center; justify-content: center;
    padding: 10px 14px; background: rgba(7,11,19,.96);
    border-bottom: 1px solid rgba(233,191,112,.35); position: sticky; top: 0; z-index: 65;
  }
  .rb-v9-bar .btn { padding: 8px 12px; font-size: 12px; }
  .rb-v9-lock {
    background: #141c2d; border: 1px solid rgba(233,191,112,.45);
    border-radius: 12px; padding: 16px; display: grid; gap: 10px;
  }
</style>`;

const clientCode = String.raw`(function () {
  if (window.__rbConsolidateV9Ready) return;
  window.__rbConsolidateV9Ready = true;

  function getSession() {
    try { return JSON.parse(localStorage.getItem("rb_broker_session_v1") || "null"); }
    catch (_) { return null; }
  }
  function getPlan() {
    return Number(localStorage.getItem("rb_v6_user_plan") || "0");
  }
  function canUsePaidFeatures() {
    const s = getSession();
    return Boolean(s && (s.role === "admin" || (s.email && getPlan() > 0)));
  }

  function dedupeNav() {
    const nav = document.getElementById("navLinks");
    if (nav) {
      const seen = new Set();
      nav.querySelectorAll("a").forEach((a) => {
        const key = (a.getAttribute("href") || a.textContent || "").trim().toLowerCase();
        if (seen.has(key)) a.remove();
        else seen.add(key);
      });
    }
    const v6Bar = document.getElementById("rbV6TopBar");
    if (v6Bar) v6Bar.style.display = "none";
  }

  function openRentalsOnlyWindow() {
    const dlg = document.getElementById("rbV6Dlg") || document.getElementById("rbSectionWindow");
    if (!dlg) return;
    let list = [];
    try { list = JSON.parse(localStorage.getItem("rb_v6_listings") || "[]"); } catch (_) {}
    if (!list.length && Array.isArray(window.properties)) list = window.properties;
    const rentals = list.filter((p) => /наем|отдаване|rent/i.test(String(p.deal || p.title || "")));

    const titleEl = document.getElementById("rbV6DlgTitle") || document.getElementById("rbWinTitle");
    const bodyEl = document.getElementById("rbV6DlgBody") || document.getElementById("rbWinBody");
    if (titleEl) titleEl.textContent = "Начало — Само имоти под наем";
    if (bodyEl) {
      bodyEl.innerHTML = rentals.length
        ? '<div class="rb-v6-cards">' + rentals.map((p) =>
            '<div class="rb-v6-card"><strong>#' + (p.id || "") + ' • ' + (p.title || "Имот под наем") + '</strong>' +
            '<div>' + (p.city || "") + ' • ' + (p.price || 0) + ' € • ' + (p.area || 0) + ' м²</div>' +
            '<div style="color:#9fb0c8;font-size:12px">' + (p.desc || "") + '</div></div>'
          ).join("") + '</div>'
        : '<p style="color:#9fb0c8">Няма активни обяви под наем.</p>';
    }
    if (!dlg.open && typeof dlg.showModal === "function") dlg.showModal();
  }

  function openGateWindow(label, onAllowed) {
    if (canUsePaidFeatures()) return onAllowed();
    const dlg = document.getElementById("rbV6Dlg") || document.getElementById("rbSectionWindow");
    const titleEl = document.getElementById("rbV6DlgTitle") || document.getElementById("rbWinTitle");
    const bodyEl = document.getElementById("rbV6DlgBody") || document.getElementById("rbWinBody");
    if (!dlg || !titleEl || !bodyEl) return;
    const sess = getSession();
    titleEl.textContent = label + " — Изисква регистрация и платен абонамент";
    bodyEl.innerHTML =
      '<div class="rb-v9-lock">' +
        '<div>Статус: <strong>' + (sess ? "Влязъл (" + (sess.email || sess.login) + ")" : "Няма регистрация") + '</strong> • План: <strong>' + getPlan() + '€</strong></div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
          '<button type="button" class="btn" id="v9GoAuth">Регистрация / Вход</button>' +
          '<button type="button" class="btn primary" id="v9GoPlans">Абонаменти (PayPal / Cards / Stars / Keeper)</button>' +
        '</div>' +
      '</div>';
    bodyEl.querySelector("#v9GoAuth")?.addEventListener("click", () => {
      dlg.close();
      document.querySelectorAll("button").forEach((b) => {
        if (/регистрация|вход/i.test(b.textContent || "")) { b.click(); throw 0; }
      });
    });
    bodyEl.querySelector("#v9GoPlans")?.addEventListener("click", () => {
      dlg.close();
      document.getElementById("rbV6BtnPlans")?.click();
    });
    if (!dlg.open && typeof dlg.showModal === "function") dlg.showModal();
  }

  function buildSingleBar() {
    if (document.getElementById("rbV9Bar")) return;
    const header = document.querySelector("header");
    const bar = document.createElement("div");
    bar.id = "rbV9Bar";
    bar.className = "rb-v9-bar";

    const add = (label, cls, fn) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = cls;
      b.textContent = label;
      b.addEventListener("click", fn);
      bar.appendChild(b);
    };

    add("HOME (FREE обяви)", "btn", () => document.getElementById("rbV6BtnHome")?.click());
    add("Търсене на имот (Заявка)", "btn", () => openGateWindow("Заявка за търсене", () => document.getElementById("rbV6BtnDemand")?.click()));
    add("Абонаменти (PayPal / Карти / Stars / Keeper)", "btn primary", () => document.getElementById("rbV6BtnPlans")?.click());
    add("Услуги (VIP)", "btn", () => openGateWindow("Услуги", () => window.__rbOpenSectionWindow?.("#services", "Услуги")));
    add("✦ VIP обява", "btn primary", () => openGateWindow("VIP обява", () => window.__rbOpenV4Window?.("builder-vip")));
    add("Регистрация / Вход", "btn", () => {
      const s = getSession();
      if (s && s.role !== "admin") {
        localStorage.removeItem("rb_broker_session_v1");
        location.reload();
        return;
      }
      document.querySelectorAll("button").forEach((b) => {
        if (/регистрация|вход/i.test(b.textContent || "") && !b.closest("#rbV9Bar")) { b.click(); }
      });
    });

    header ? header.insertAdjacentElement("afterend", bar) : document.body.prepend(bar);
  }

  function hookHomeNav() {
    document.querySelectorAll('#navLinks a[href="#home"]').forEach((a) => {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopImmediatePropagation();
        openRentalsOnlyWindow();
      }, true);
    });
  }

  function init() {
    dedupeNav();
    buildSingleBar();
    hookHomeNav();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
  setTimeout(init, 400);
})();`;

const jsBlock = `<script id="rb-consolidate-v9-js">\n${clientCode}\n</script>`;

for (const file of files) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(file, path.join('backups', 'consolidate-v9', `${path.basename(file)}-${stamp}.html`));
  let html = fs.readFileSync(file, 'utf8');
  html = html.replace(/<style[^>]*id=["']rb-consolidate-v9-css["'][^>]*>[\s\S]*?<\/style>\s*/gi, '');
  html = html.replace(/<script[^>]*id=["']rb-consolidate-v9-js["'][^>]*>[\s\S]*?<\/script>\s*/gi, '');
  html = html.includes('</head>') ? html.replace('</head>', `${cssBlock}\n</head>`) : `${cssBlock}\n${html}`;
  html = html.includes('</body>') ? html.replace('</body>', `${jsBlock}\n</body>`) : `${html}\n${jsBlock}`;
  fs.writeFileSync(file, html, 'utf8');
  console.log('Consolidated v9 in', file);
}
