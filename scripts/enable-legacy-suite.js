const fs = require('fs');
const path = require('path');

const files = ['index.html', 'public/index.html'].filter((f) => fs.existsSync(f));
if (!files.length) {
  console.error('No index.html found');
  process.exit(1);
}

const cssBlock = [
  '<style id="rb-legacy-suite-css">',
  '  .rb-suite-bar{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:18px 0 6px}',
  '  .rb-suite-dialog{width:min(760px,95vw);background:#111724;color:#f6f3ee;border:1px solid var(--gold);border-radius:16px;padding:0}',
  '  .rb-suite-body{padding:24px;display:grid;gap:16px}',
  '  .rb-suite-tabs{display:flex;gap:8px;flex-wrap:wrap;border-bottom:1px solid var(--line);padding-bottom:12px}',
  '  .rb-suite-tab{padding:9px 14px;border-radius:8px;border:1px solid #3c475c;background:#0a101b;color:#ddd;font-weight:bold}',
  '  .rb-suite-tab.active{background:var(--gold);color:#111;border-color:var(--gold)}',
  '  .rb-suite-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}',
  '  .rb-suite-body label{display:block;color:var(--gold);font-size:11px;letter-spacing:1px;margin-bottom:6px}',
  '  .rb-suite-body input,.rb-suite-body select{width:100%;padding:12px;background:#0a101b;color:#fff;border:1px solid #354052;border-radius:9px}',
  '  .rb-suite-list{display:grid;gap:8px;max-height:240px;overflow:auto}',
  '  .rb-suite-item{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 12px;background:#0a101b;border:1px solid #2b3446;border-radius:9px;font-size:13px}',
  '  .rb-suite-msg{font-size:13px;color:#6ef2b2;min-height:18px}',
  '  @media(max-width:640px){.rb-suite-grid{grid-template-columns:1fr}}',
  '</style>'
].join('\n');

const jsBlock = [
  '<script id="rb-legacy-suite-js">',
  '(function () {',
  '  if (window.__rbLegacySuiteReady) return;',
  '  window.__rbLegacySuiteReady = true;',
  '  const AUTH_KEY = "rb_broker_session_v1";',
  '  const PAY_KEY = "rb_paypal_orders_v1";',
  '  const ADMIN_KEY = "rb_admin_unlocked_v1";',
  '  function loadJson(k, fb) { try { return JSON.parse(localStorage.getItem(k) || JSON.stringify(fb)); } catch (_) { return fb; } }',
  '  function saveJson(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} }',
  '  function injectToolbar() {',
  '    const props = document.querySelector("#properties .wrap");',
  '    if (!props || document.getElementById("rbSuiteBar")) return;',
  '    const bar = document.createElement("div");',
  '    bar.id = "rbSuiteBar";',
  '    bar.className = "rb-suite-bar";',
  '    bar.innerHTML = [',
  '      "<button type=\\"button\\" class=\\"btn\\" data-rb-tab=\\"auth\\">Registraciya / Vhod</button>",',
  '      "<button type=\\"button\\" class=\\"btn\\" data-rb-tab=\\"admin\\">Admin Panel</button>",',
  '      "<button type=\\"button\\" class=\\"btn primary\\" data-rb-tab=\\"paypal\\">PayPal VIP / Abonamenti</button>",',
  '      "<span id=\\"rbSessionBadge\\" style=\\"font-size:12px;color:var(--gold)\\"></span>"',
  '    ].join("");',
  '    const head = props.querySelector(".section-head");',
  '    head ? head.insertAdjacentElement("afterend", bar) : props.prepend(bar);',
  '    bar.querySelectorAll("[data-rb-tab]").forEach((b) => b.addEventListener("click", () => openSuite(b.dataset.rbTab)));',
  '    syncBadge();',
  '  }',
  '  function syncBadge() {',
  '    const badge = document.getElementById("rbSessionBadge");',
  '    if (!badge) return;',
  '    const sess = loadJson(AUTH_KEY, null);',
  '    const adm = localStorage.getItem(ADMIN_KEY) === "1";',
  '    const parts = [];',
  '    if (sess && sess.email) parts.push("Broker: " + sess.email);',
  '    if (adm) parts.push("ADMIN");',
  '    badge.textContent = parts.join(" | ");',
  '  }',
  '  function ensureDialog() {',
  '    if (document.getElementById("rbSuiteModal")) return;',
  '    const dlg = document.createElement("dialog");',
  '    dlg.id = "rbSuiteModal";',
  '    dlg.className = "rb-suite-dialog";',
  '    dlg.innerHTML = [',
  '      "<div class=\\"rb-suite-body\\">",',
  '      "  <div style=\\"display:flex;justify-content:space-between;align-items:center;gap:12px\\">",',
  '      "    <div><div class=\\"eyebrow\\">REDBROCKER-AI SUITE</div><h2 style=\\"margin:4px 0 0\\">Broker, Admin & PayPal</h2></div>",',
  '      "    <button type=\\"button\\" class=\\"modal-close\\" id=\\"rbSuiteClose\\">Zatvori X</button>",',
  '      "  </div>",',
  '      "  <div class=\\"rb-suite-tabs\\">",',
  '      "    <button type=\\"button\\" class=\\"rb-suite-tab active\\" data-pane=\\"auth\\">Registraciya / Vhod</button>",',
  '      "    <button type=\\"button\\" class=\\"rb-suite-tab\\" data-pane=\\"admin\\">Admin Panel</button>",',
  '      "    <button type=\\"button\\" class=\\"rb-suite-tab\\" data-pane=\\"paypal\\">PayPal Plashtane</button>",',
  '      "  </div>",',
  '      "  <div id=\\"rbPaneAuth\\">",',
  '      "    <div class=\\"rb-suite-grid\\">",',
  '      "      <div><label>IMEYL / BROKER</label><input id=\\"rbAuthEmail\\" type=\\"email\\" placeholder=\\"broker@redbrocker.bg\\"></div>",',
  '      "      <div><label>AGENCIYA</label><input id=\\"rbAuthAgency\\" placeholder=\\"RED SOFTWARE TEAM\\"></div>",',
  '      "    </div>",',
  '      "    <div style=\\"margin-top:12px\\"><label>PAROLA</label><input id=\\"rbAuthPass\\" type=\\"password\\" placeholder=\\"********\\"></div>",',
  '      "    <div style=\\"display:flex;gap:10px;margin-top:14px;flex-wrap:wrap\\">",',
  '      "      <button type=\\"button\\" class=\\"btn primary\\" id=\\"rbRegisterBtn\\">Registraciya</button>",',
  '      "      <button type=\\"button\\" class=\\"btn\\" id=\\"rbLoginBtn\\">Vhod</button>",',
  '      "      <button type=\\"button\\" class=\\"btn\\" id=\\"rbLogoutBtn\\">Izhod</button>",',
  '      "    </div>",',
  '      "  </div>",',
  '      "  <div id=\\"rbPaneAdmin\\" style=\\"display:none\\">",',
  '      "    <div style=\\"display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px\\">",',
  '      "      <button type=\\"button\\" class=\\"btn primary\\" id=\\"rbAdminUnlock\\">Burz Admin Vhod</button>",',
  '      "      <button type=\\"button\\" class=\\"btn\\" id=\\"rbAdminReset\\">Reset Admin</button>",',
  '      "    </div>",',
  '      "    <div class=\\"rb-suite-list\\" id=\\"rbAdminListings\\"></div>",',
  '      "  </div>",',
  '      "  <div id=\\"rbPanePaypal\\" style=\\"display:none\\">",',
  '      "    <div class=\\"rb-suite-grid\\">",',
  '      "      <div><label>PAKET</label><select id=\\"rbPayPlan\\"><option value=\\"19\\">VIP Start - 19 EUR</option><option value=\\"49\\">Agency PRO - 49 EUR</option><option value=\\"99\\">Unlimited VIP - 99 EUR</option></select></div>",',
  '      "      <div><label>PAYPAL IMEYL (CLIENT)</label><input id=\\"rbPayEmail\\" type=\\"email\\" placeholder=\\"client@paypal.com\\"></div>",',
  '      "    </div>",',
  '      "    <div style=\\"display:flex;gap:10px;margin-top:14px;flex-wrap:wrap\\">",',
  '      "      <button type=\\"button\\" class=\\"btn primary\\" id=\\"rbPaypalStart\\">Plati s PayPal</button>",',
  '      "      <a class=\\"btn\\" id=\\"rbPaypalLink\\" href=\\"https://www.paypal.com/paypalme/\\" target=\\"_blank\\" rel=\\"noopener\\">Otvori PayPal.me</a>",',
  '      "    </div>",',
  '      "    <div class=\\"rb-suite-list\\" id=\\"rbPayHistory\\" style=\\"margin-top:12px\\"></div>",',
  '      "  </div>",',
  '      "  <div class=\\"rb-suite-msg\\" id=\\"rbSuiteMsg\\"></div>",',
  '      "</div>"'].join("");
    document.body.appendChild(dlg);
    document.getElementById("rbSuiteClose").addEventListener("click", () => dlg.close());
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
    dlg.querySelectorAll("[data-pane]").forEach((t) => t.addEventListener("click", () => switchPane(t.dataset.pane)));
    document.getElementById("rbRegisterBtn").addEventListener("click", () => {
      const email = document.getElementById("rbAuthEmail").value.trim();
      const agency = document.getElementById("rbAuthAgency").value.trim() || "Independent";
      if (!email) return setMsg("Vuvedi imeyl za registraciya.");
      saveJson(AUTH_KEY, { email, agency, registeredAt: Date.now() });
      syncBadge();
      setMsg("Registraciyata e zapazena: " + email);
    });
    document.getElementById("rbLoginBtn").addEventListener("click", () => {
      const email = document.getElementById("rbAuthEmail").value.trim();
      const sess = loadJson(AUTH_KEY, null);
      if (!sess || (email && sess.email !== email)) return setMsg("Nyama nameren profil. Napravi registraciya.");
      syncBadge();
      setMsg("Vlezna v profil: " + sess.email);
    });
    document.getElementById("rbLogoutBtn").addEventListener("click", () => {
      localStorage.removeItem(AUTH_KEY);
      syncBadge();
      setMsg("Izhod ot brokerskiya profil.");
    });
    document.getElementById("rbAdminUnlock").addEventListener("click", () => {
      localStorage.setItem(ADMIN_KEY, "1");
      syncBadge();
      renderAdminList();
      setMsg("Admin panelut e aktiven.");
    });
    document.getElementById("rbAdminReset").addEventListener("click", () => {
      localStorage.removeItem(ADMIN_KEY);
      syncBadge();
      renderAdminList();
      setMsg("Admin sesiyata e resetnata.");
    });
    document.getElementById("rbPaypalStart").addEventListener("click", async () => {
      const amount = Number(document.getElementById("rbPayPlan").value || 19);
      const payer = document.getElementById("rbPayEmail").value.trim() || "guest";
      const order = { id: "PP-" + Date.now(), amount, payer, status: "PENDING_PAYPAL" };
      const hist = loadJson(PAY_KEY, []);
      hist.unshift(order);
      saveJson(PAY_KEY, hist);
      try {
        await fetch("/api/payments/paypal/create-order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(order)
        });
      } catch (_) {}
      renderPayHistory();
      setMsg("Suzdadena PayPal poruchka " + order.id + " za " + amount + " EUR.");
    });
  }
  function setMsg(txt) {
    const el = document.getElementById("rbSuiteMsg");
    if (el) el.textContent = txt;
  }
  function switchPane(pane) {
    const dlg = document.getElementById("rbSuiteModal");
    if (!dlg) return;
    dlg.querySelectorAll("[data-pane]").forEach((b) => b.classList.toggle("active", b.dataset.pane === pane));
    document.getElementById("rbPaneAuth").style.display = pane === "auth" ? "" : "none";
    document.getElementById("rbPaneAdmin").style.display = pane === "admin" ? "" : "none";
    document.getElementById("rbPanePaypal").style.display = pane === "paypal" ? "" : "none";
    if (pane === "admin") renderAdminList();
    if (pane === "paypal") renderPayHistory();
  }
  function renderAdminList() {
    const box = document.getElementById("rbAdminListings");
    if (!box) return;
    const list = Array.isArray(window.properties) ? window.properties : [];
    if (!list.length) { box.innerHTML = "<div class=\\"rb-suite-item\\">Nyama obqvi.</div>"; return; }
    box.innerHTML = list.map((p) => (
      "<div class=\\"rb-suite-item\\"><span>#" + p.id + " " + p.title + " (" + p.city + ")</span>" +
      "<button type=\\"button\\" class=\\"detail-btn\\" data-rb-del=\\"" + p.id + "\\">Iztrii</button></div>"
    )).join("");
    box.querySelectorAll("[data-rb-del]").forEach((btn) => btn.addEventListener("click", () => {
      const id = String(btn.dataset.rbDel);
      window.properties = (window.properties || []).filter((x) => String(x.id) !== id);
      try {
        const stored = JSON.parse(localStorage.getItem("rb_free_listings_v1") || "[]").filter((x) => String(x.id) !== id);
        localStorage.setItem("rb_free_listings_v1", JSON.stringify(stored));
      } catch (_) {}
      if (typeof window.render === "function") window.render();
      renderAdminList();
      setMsg("Iztrita obqva #" + id);
    }));
  }
  function renderPayHistory() {
    const box = document.getElementById("rbPayHistory");
    if (!box) return;
    const hist = loadJson(PAY_KEY, []);
    if (!hist.length) { box.innerHTML = "<div class=\\"rb-suite-item\\">Nyama PayPal poruchki.</div>"; return; }
    box.innerHTML = hist.map((o) => (
      "<div class=\\"rb-suite-item\\"><span>" + o.id + " - " + o.amount + " EUR (" + o.payer + ")</span><span>" + o.status + "</span></div>"
    )).join("");
  }
  function openSuite(pane) {
    ensureDialog();
    switchPane(pane || "auth");
    setMsg("");
    document.getElementById("rbSuiteModal").showModal();
  }
  function init() { injectToolbar(); ensureDialog(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
</script>'
].join('\n');

for (const file of files) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(file, path.join('backups', 'legacy-suite', `${path.basename(file)}-${stamp}.html`));
  let html = fs.readFileSync(file, 'utf8');
  html = html.replace(/<style[^>]*id=["']rb-legacy-suite-css["'][^>]*>[\s\S]*?<\/style>\s*/gi, '');
  html = html.replace(/<script[^>]*id=["']rb-legacy-suite-js["'][^>]*>[\s\S]*?<\/script>\s*/gi, '');
  html = html.includes('</head>') ? html.replace('</head>', `${cssBlock}\n</head>`) : `${cssBlock}\n${html}`;
  html = html.includes('</body>') ? html.replace('</body>', `${jsBlock}\n</body>`) : `${html}\n${jsBlock}`;
  fs.writeFileSync(file, html, 'utf8');
  console.log('Injected legacy suite into', file);
}
