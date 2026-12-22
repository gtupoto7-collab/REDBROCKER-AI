const fs = require('fs');
const path = require('path');

const files = ['index.html', 'public/index.html'].filter((f) => fs.existsSync(f));
if (!files.length) {
  console.error('No index.html found');
  process.exit(1);
}

const cssBlock = `<style id="rb-unified-auth-v5-css">
  [data-rb-tab="admin"],
  #rbSuiteOverviewBlocks,
  .rb-suite-blocks,
  #rbV4Dock button {
    /* Admin бутонът отвън се крие чрез JS, за да не остават дубликати */
  }
  .rb-auth-shell{display:grid;gap:16px}
  .rb-auth-tabs{display:flex;gap:8px;flex-wrap:wrap}
  .rb-auth-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
  .rb-auth-card{
    background:#0c121e;border:1px solid rgba(233,191,112,.3);
    border-radius:14px;padding:18px;display:grid;gap:10px
  }
  .rb-auth-card h3{margin:0;color:var(--gold);font-size:18px}
  .rb-auth-card p,.rb-auth-card li{color:#d8dde8;font-size:13px;line-height:1.55}
  .rb-auth-card ul{margin:0;padding-left:18px;display:grid;gap:6px}
  .rb-admin-win{
    width:min(1060px,96vw);max-height:90vh;background:#0d1320;
    color:#f6f3ee;border:1px solid var(--gold);border-radius:18px;padding:0;overflow:hidden
  }
  .rb-admin-win-head{
    display:flex;justify-content:space-between;align-items:center;gap:12px;
    padding:16px 20px;background:#070b14;border-bottom:1px solid #28344c
  }
  .rb-admin-win-body{padding:20px;overflow:auto;max-height:calc(90vh - 72px);display:grid;gap:14px}
  .rb-admin-row{
    display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;
    background:#121b2d;border:1px solid #29364f;border-radius:10px;padding:12px 14px;font-size:13px
  }
  @media(max-width:720px){.rb-auth-grid{grid-template-columns:1fr}}
</style>`;

const clientCode = String.raw`(function () {
  if (window.__rbUnifiedAuthV5Ready) return;
  window.__rbUnifiedAuthV5Ready = true;

  const USERS_KEY = "rb_users_registry_v1";
  const SESSION_KEY = "rb_broker_session_v1";
  const ADMIN_USER = "adminerol";
  const ADMIN_PASS = "931223aassw";

  function loadUsers() {
    try {
      const d = JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
      return Array.isArray(d) ? d : [];
    } catch (_) {
      return [];
    }
  }
  function saveUsers(list) {
    try { localStorage.setItem(USERS_KEY, JSON.stringify(list)); } catch (_) {}
  }
  function loadSession() {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY) || "null"); } catch (_) { return null; }
  }
  function saveSession(s) {
    try {
      if (s) localStorage.setItem(SESSION_KEY, JSON.stringify(s));
      else localStorage.removeItem(SESSION_KEY);
    } catch (_) {}
  }

  function hideExternalAdminControls() {
    document.querySelectorAll("#rbTopUtilityBar button, #rbV4Dock button").forEach((btn) => {
      const txt = (btn.textContent || "").trim().toLowerCase();
      if (txt.includes("admin")) btn.style.display = "none";
    });
    const suiteModal = document.getElementById("rbSuiteModal");
    if (suiteModal) {
      suiteModal.querySelectorAll('[data-rb-tab="admin"], [data-pane="admin"], [data-jump-pane="admin"], #rbSuiteOverviewBlocks, .rb-suite-blocks').forEach((el) => {
        el.style.display = "none";
      });
    }
  }

  function ensureAdminWindow() {
    if (document.getElementById("rbAdminSecretWindow")) return;
    const dlg = document.createElement("dialog");
    dlg.id = "rbAdminSecretWindow";
    dlg.className = "rb-admin-win";
    dlg.innerHTML =
      '<div class="rb-admin-win-head">' +
        '<div><div class="eyebrow">ADMIN CONTROL</div><h2 style="margin:2px 0 0;font-size:21px">Админ панел — adminerol</h2></div>' +
        '<div style="display:flex;gap:8px">' +
          '<button type="button" class="btn" id="rbAdminLogoutBtn">Изход</button>' +
          '<button type="button" class="modal-close" id="rbAdminCloseBtn">Затвори ✕</button>' +
        '</div>' +
      '</div>' +
      '<div class="rb-admin-win-body" id="rbAdminSecretBody"></div>';
    document.body.appendChild(dlg);

    document.getElementById("rbAdminCloseBtn").addEventListener("click", () => dlg.close());
    document.getElementById("rbAdminLogoutBtn").addEventListener("click", () => {
      saveSession(null);
      dlg.close();
      openAuthWindow("login");
    });
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  }

  function renderAdminWindow() {
    ensureAdminWindow();
    const dlg = document.getElementById("rbAdminSecretWindow");
    const body = document.getElementById("rbAdminSecretBody");
    const listings = Array.isArray(window.properties) ? window.properties : [];
    const users = loadUsers();
    let orders = [];
    try { orders = JSON.parse(localStorage.getItem("rb_paypal_orders_v1") || "[]"); } catch (_) {}

    body.innerHTML =
      '<div class="rb-auth-grid">' +
        '<div class="rb-auth-card"><h3>Обяви</h3><p>Общо: <strong>' + listings.length + '</strong></p></div>' +
        '<div class="rb-auth-card"><h3>Регистрирани потребители / PayPal</h3><p>Профили: <strong>' + users.length + '</strong> • Поръчки: <strong>' + orders.length + '</strong></p></div>' +
      '</div>' +
      '<div class="rb-auth-card"><h3>Управление на обяви</h3>' +
        (listings.length ? listings.map((p) =>
          '<div class="rb-admin-row">' +
            '<span>#' + p.id + ' • ' + (p.title || "Имот") + ' (' + (p.city || "") + ', ' + (p.price || 0) + ' €)</span>' +
            '<button type="button" class="detail-btn" data-adm-del="' + p.id + '">Изтрий</button>' +
          '</div>'
        ).join("") : '<div class="rb-admin-row">Няма обяви.</div>') +
      '</div>' +
      '<div class="rb-auth-card"><h3>Регистрирани акаунти</h3>' +
        (users.length ? users.map((u) =>
          '<div class="rb-admin-row"><span>' + u.login + ' • ' + (u.email || "-") + ' • ' + (u.agency || "Независим") + '</span></div>'
        ).join("") : '<div class="rb-admin-row">Всеки нов потребител ще се появи тук след регистрация.</div>') +
      '</div>';

    body.querySelectorAll("[data-adm-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = String(btn.dataset.admDel);
        window.properties = (window.properties || []).filter((x) => String(x.id) !== id);
        for (const k of ["rb_built_listings_v1", "rb_free_listings_v1"]) {
          try {
            const arr = JSON.parse(localStorage.getItem(k) || "[]").filter((x) => String(x.id) !== id);
            localStorage.setItem(k, JSON.stringify(arr));
          } catch (_) {}
        }
        if (typeof window.render === "function") window.render();
        renderAdminWindow();
      });
    });

    if (!dlg.open) dlg.showModal();
  }

  function ensureAuthWindow() {
    if (document.getElementById("rbAuthPortalWindow")) return;
    const dlg = document.createElement("dialog");
    dlg.id = "rbAuthPortalWindow";
    dlg.className = "rb-admin-win";
    dlg.innerHTML =
      '<div class="rb-admin-win-head">' +
        '<div><div class="eyebrow">REDBROCKER-AI PRO</div><h2 id="rbAuthWinTitle" style="margin:2px 0 0;font-size:21px">Регистрация и Вход</h2></div>' +
        '<button type="button" class="modal-close" id="rbAuthWinClose">Затвори ✕</button>' +
      '</div>' +
      '<div class="rb-admin-win-body" id="rbAuthWinBody"></div>';
    document.body.appendChild(dlg);
    document.getElementById("rbAuthWinClose").addEventListener("click", () => dlg.close());
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  }

  function openAuthWindow(mode) {
    ensureAuthWindow();
    const dlg = document.getElementById("rbAuthPortalWindow");
    const title = document.getElementById("rbAuthWinTitle");
    const body = document.getElementById("rbAuthWinBody");
    const session = loadSession();

    if (session && session.role === "admin") {
      dlg.close();
      renderAdminWindow();
      return;
    }

    if (session && session.role === "user") {
      title.textContent = "Личен акаунт — " + (session.login || session.email);
      body.innerHTML =
        '<div class="rb-auth-shell">' +
          '<div class="rb-auth-card">' +
            '<h3>Профил на регистрирания потребител / брокер</h3>' +
            '<p><strong>Потребител:</strong> ' + (session.login || "-") + ' • <strong>Имейл:</strong> ' + (session.email || "-") + ' • <strong>Агенция:</strong> ' + (session.agency || "Независим") + '</p>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
              '<button type="button" class="btn primary" id="rbAccOpenFree">+ Обикновена обява</button>' +
              '<button type="button" class="btn" id="rbAccOpenVip">✦ VIP обява</button>' +
              '<button type="button" class="btn" id="rbAccOpenPay">PayPal Абонаменти</button>' +
              '<button type="button" class="btn" id="rbAccLogout">Изход</button>' +
            '</div>' +
          '</div>' +
          '<div class="rb-auth-grid">' +
            '<div class="rb-auth-card">' +
              '<h3>Пълно описание за REDBROCKER-AI PRO</h3>' +
              '<ul>' +
                '<li><strong>Търсачка:</strong> филтриране по градове в България, кирилски сделки (Продажба, Наем, Отдаване, Търсене под наем, Търсим да купим), цена, квадратура и цена/м² с номера на обявите.</li>' +
                '<li><strong>Имоти:</strong> апартаменти, къщи, вили, пентхауси, хотели и хостели.</li>' +
              '</ul>' +
            '</div>' +
            '<div class="rb-auth-card">' +
              '<h3>Абонаменти и VIP услуги</h3>' +
              '<ul>' +
                '<li><strong>Обикновени (FREE) обяви:</strong> безплатно публикуване и участие в общото търсене.</li>' +
                '<li><strong>VIP обяви и пакети:</strong> приоритетно подреждане, златен бадж и управление през PayPal (19 / 49 / 99 EUR).</li>' +
              '</ul>' +
            '</div>' +
          '</div>' +
        '</div>';

      body.querySelector("#rbAccLogout")?.addEventListener("click", () => {
        saveSession(null);
        openAuthWindow("login");
      });
      body.querySelector("#rbAccOpenFree")?.addEventListener("click", () => {
        dlg.close();
        if (typeof window.__rbOpenV4Window === "function") window.__rbOpenV4Window("builder-free");
        else document.getElementById("rbBuilderModal")?.showModal?.();
      });
      body.querySelector("#rbAccOpenVip")?.addEventListener("click", () => {
        dlg.close();
        if (typeof window.__rbOpenV4Window === "function") window.__rbOpenV4Window("builder-vip");
        else document.getElementById("rbBuilderModal")?.showModal?.();
      });
      body.querySelector("#rbAccOpenPay")?.addEventListener("click", () => {
        dlg.close();
        if (typeof window.__rbOpenV4Window === "function") window.__rbOpenV4Window("paypal");
      });
      if (!dlg.open) dlg.showModal();
      return;
    }

    const activeMode = mode === "register" ? "register" : "login";
    title.textContent = activeMode === "register" ? "Регистрация" : "Вход";

    body.innerHTML =
      '<div class="rb-auth-shell">' +
        '<div class="rb-auth-tabs">' +
          '<button type="button" class="btn ' + (activeMode === "login" ? "primary" : "") + '" id="rbModeLogin">Вход</button>' +
          '<button type="button" class="btn ' + (activeMode === "register" ? "primary" : "") + '" id="rbModeReg">Регистрация</button>' +
        '</div>' +
        (activeMode === "login"
          ? '<form id="rbLoginForm" class="rb-auth-card">' +
              '<label>ПОТРЕБИТЕЛ ИЛИ ИМЕЙЛ</label><input id="rbLoginUser" required placeholder="Потребител или имейл">' +
              '<label>ПАРОЛА</label><input id="rbLoginPass" type="password" required placeholder="Парола">' +
              '<div id="rbAuthMsg" style="color:#6ef2b2;font-size:13px"></div>' +
              '<button type="submit" class="btn primary">Вход</button>' +
            '</form>'
          : '<form id="rbRegForm" class="rb-auth-card">' +
              '<div class="rb-auth-grid">' +
                '<div><label>ПОТРЕБИТЕЛ *</label><input id="rbRegUser" required placeholder="Избери потребителско име"></div>' +
                '<div><label>ИМЕЙЛ *</label><input id="rbRegEmail" type="email" required placeholder="name@example.com"></div>' +
              '</div>' +
              '<div class="rb-auth-grid">' +
                '<div><label>АГЕНЦИЯ / ФИРМА</label><input id="rbRegAgency" placeholder="Независим брокер"></div>' +
                '<div><label>ПАРОЛА *</label><input id="rbRegPass" type="password" required minlength="4" placeholder="Минимум 4 символа"></div>' +
              '</div>' +
              '<div id="rbAuthMsg" style="color:#6ef2b2;font-size:13px"></div>' +
              '<button type="submit" class="btn primary">Създай акаунт</button>' +
            '</form>') +
      '</div>';

    body.querySelector("#rbModeLogin")?.addEventListener("click", () => openAuthWindow("login"));
    body.querySelector("#rbModeReg")?.addEventListener("click", () => openAuthWindow("register"));

    body.querySelector("#rbRegForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const login = document.getElementById("rbRegUser").value.trim().toLowerCase();
      const email = document.getElementById("rbRegEmail").value.trim().toLowerCase();
      const agency = document.getElementById("rbRegAgency").value.trim() || "Независим";
      const password = document.getElementById("rbRegPass").value;
      const msg = document.getElementById("rbAuthMsg");
      if (login === ADMIN_USER) {
        if (msg) msg.textContent = "Това потребителско име е запазено.";
        return;
      }
      const users = loadUsers();
      if (users.some((u) => u.login === login || u.email === email)) {
        if (msg) msg.textContent = "Вече съществува такъв потребител или имейл.";
        return;
      }
      const user = { login, email, agency, password, role: "user", createdAt: Date.now() };
      users.unshift(user);
      saveUsers(users);
      saveSession({ login, email, agency, role: "user" });
      openAuthWindow("profile");
    });

    body.querySelector("#rbLoginForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const idInput = document.getElementById("rbLoginUser").value.trim().toLowerCase();
      const passInput = document.getElementById("rbLoginPass").value;
      const msg = document.getElementById("rbAuthMsg");

      if (idInput === ADMIN_USER && passInput === ADMIN_PASS) {
        saveSession({ login: ADMIN_USER, role: "admin" });
        dlg.close();
        renderAdminWindow();
        return;
      }

      const users = loadUsers();
      const found = users.find((u) => (u.login === idInput || u.email === idInput) && u.password === passInput);
      if (!found) {
        if (msg) msg.textContent = "Невалиден потребител или парола.";
        return;
      }
      saveSession({ login: found.login, email: found.email, agency: found.agency, role: "user" });
      openAuthWindow("profile");
    });

    if (!dlg.open) dlg.showModal();
  }

  function rewireButtons() {
    hideExternalAdminControls();
    document.querySelectorAll("button").forEach((btn) => {
      if (btn.dataset.rbAuthWired) return;
      const txt = (btn.textContent || "").trim().toLowerCase();
      if (txt.includes("регистрация") || txt.includes("вход")) {
        btn.dataset.rbAuthWired = "1";
        btn.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopImmediatePropagation();
          openAuthWindow(txt.includes("регистрация") && !txt.includes("вход") ? "register" : "login");
        }, true);
      }
    });
  }

  function init() {
    ensureAuthWindow();
    ensureAdminWindow();
    rewireButtons();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
  setTimeout(init, 500);
})();`;

const jsBlock = `<script id="rb-unified-auth-v5-js">\n${clientCode}\n</script>`;

for (const file of files) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(file, path.join('backups', 'unified-auth-v5', `${path.basename(file)}-${stamp}.html`));
  let html = fs.readFileSync(file, 'utf8');
  html = html.replace(/<style[^>]*id=["']rb-unified-auth-v5-css["'][^>]*>[\s\S]*?<\/style>\s*/gi, '');
  html = html.replace(/<script[^>]*id=["']rb-unified-auth-v5-js["'][^>]*>[\s\S]*?<\/script>\s*/gi, '');
  html = html.includes('</head>') ? html.replace('</head>', `${cssBlock}\n</head>`) : `${cssBlock}\n${html}`;
  html = html.includes('</body>') ? html.replace('</body>', `${jsBlock}\n</body>`) : `${html}\n${jsBlock}`;
  fs.writeFileSync(file, html, 'utf8');
  console.log('Applied unified auth v5 to', file);
}
