const fs = require('fs');
const path = require('path');

const files = ['index.html', 'public/index.html'].filter((f) => fs.existsSync(f));
if (!files.length) {
  console.error('No index.html found');
  process.exit(1);
}

const cssBlock = `<style id="rb-layout-v3-css">
  .rb-top-utility{
    position:sticky;top:64px;z-index:45;
    display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:center;
    padding:10px 16px;background:rgba(8,12,20,.94);
    border-bottom:1px solid rgba(233,191,112,.28);backdrop-filter:blur(10px)
  }
  .rb-top-utility .btn{padding:8px 13px;font-size:12px}
  #rbSuiteBar,#rbBuildFreeBtn,#rbBuildVipBtn{display:none !important}
  .rb-win-dialog.rb-fullpage{
    width:97vw;max-width:1380px;height:92vh;max-height:92vh
  }
  .rb-win-dialog.rb-fullpage .rb-win-body{max-height:calc(92vh - 76px)}
  .rb-services-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
  .rb-service-card{background:#151d2e;border:1px solid rgba(233,191,112,.26);border-radius:14px;padding:18px;display:grid;gap:8px}
  .rb-service-card h3{margin:0;color:var(--gold);font-size:17px}
  .rb-service-card p{margin:0;color:var(--muted);font-size:13px;line-height:1.55}
  .rb-modal-publish-bar{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:16px;padding-bottom:14px;border-bottom:1px solid var(--line)}
  @media(max-width:900px){.rb-services-grid{grid-template-columns:1fr}}
</style>`;

const clientCode = String.raw`(function () {
  if (window.__rbLayoutV3Ready) return;
  window.__rbLayoutV3Ready = true;

  function placeTopUtility() {
    const header = document.querySelector("header") || document.querySelector("nav")?.parentElement;
    const hero = document.querySelector(".hero");
    if (!hero || document.getElementById("rbTopUtilityBar")) return;

    const bar = document.createElement("div");
    bar.id = "rbTopUtilityBar";
    bar.className = "rb-top-utility";

    const items = [
      { label: "Регистрация / Вход", cls: "btn", action: () => document.querySelector('[data-rb-tab="auth"]')?.click() },
      { label: "Admin Panel", cls: "btn", action: () => document.querySelector('[data-rb-tab="admin"]')?.click() },
      { label: "PayPal VIP / Абонаменти", cls: "btn primary", action: () => document.querySelector('[data-rb-tab="paypal"]')?.click() },
      { label: "+ Обикновена обява", cls: "btn", action: () => document.getElementById("rbBuilderModal")?.showModal?.() },
      { label: "✦ VIP обява", cls: "btn primary", action: () => {
        document.getElementById("rbBuilderModal")?.showModal?.();
        document.getElementById("rbTierVip")?.click();
      }}
    ];

    for (const it of items) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = it.cls;
      b.textContent = it.label;
      b.addEventListener("click", it.action);
      bar.appendChild(b);
    }

    const badge = document.createElement("span");
    badge.id = "rbTopSessionMirror";
    badge.style.cssText = "font-size:12px;color:var(--gold);margin-left:6px";
    bar.appendChild(badge);

    header ? header.insertAdjacentElement("afterend", bar) : hero.insertAdjacentElement("beforebegin", bar);

    const srcBadge = document.getElementById("rbSessionBadge");
    if (srcBadge) {
      const sync = () => { badge.textContent = srcBadge.textContent || ""; };
      sync();
      new MutationObserver(sync).observe(srcBadge, { childList: true, characterData: true, subtree: true });
    }
  }

  function orderHomeSearchAndListings() {
    const props = document.getElementById("properties");
    if (!props) return;
    const searchForm = document.getElementById("searchForm");
    const grid = document.getElementById("propertyGrid");
    const wrap = props.querySelector(".wrap");
    if (wrap && searchForm && grid && searchForm.parentElement === wrap && grid.parentElement === wrap) {
      const head = wrap.querySelector(".section-head");
      if (head) {
        head.insertAdjacentElement("afterend", searchForm);
        searchForm.insertAdjacentElement("afterend", grid);
      }
    }
  }

  function tuneNavAndWindows() {
    const linksWrap = document.getElementById("navLinks");
    if (!linksWrap) return;

    linksWrap.querySelectorAll("a").forEach((a) => {
      const href = a.getAttribute("href") || "";
      if (href === "#contact") {
        a.remove();
        return;
      }
      if (href === "#about") {
        a.textContent = "Акаунт на регистрираните";
      }
    });

    const origOpen = window.__rbOpenSectionWindow;
    window.__rbOpenSectionWindow = function (selector, title) {
      const dlg = document.getElementById("rbSectionWindow");
      const body = document.getElementById("rbWinBody");
      const ttl = document.getElementById("rbWinTitle");
      if (!dlg || !body || !ttl) {
        if (typeof origOpen === "function") return origOpen(selector, title);
        return;
      }

      dlg.classList.toggle("rb-fullpage", selector === "#properties" || selector === "#services");

      if (selector === "#services") {
        ttl.textContent = "Услуги — Пълен каталог";
        body.innerHTML =
          '<div class="rb-modal-publish-bar">' +
            '<button type="button" class="btn primary" id="rbWinPubFree">+ Пусни обява</button>' +
            '<button type="button" class="btn" id="rbWinPubVip">✦ Пусни VIP обява</button>' +
          '</div>' +
          '<div class="rb-services-grid">' +
            '<div class="rb-service-card"><h3>VIP & Начална позиция</h3><p>Приоритетно показване в търсачката и златен бадж с PayPal абонамент.</p></div>' +
            '<div class="rb-service-card"><h3>Пазарна оценка & AI</h3><p>Анализ на цена и цена/м² за апартаменти, къщи, хотели и хостели.</p></div>' +
            '<div class="rb-service-card"><h3>3D / 4DX представяне</h3><p>Интерактивни кадри, видео презентации и дигитални брошури.</p></div>' +
            '<div class="rb-service-card"><h3>SEO & Локален трафик</h3><p>Оптимизация по български градове, квартали и типове сделки.</p></div>' +
            '<div class="rb-service-card"><h3>Брокерски и админ модули</h3><p>Управление на екипи, модерация на обяви и отчети.</p></div>' +
            '<div class="rb-service-card"><h3>Директни запитвания</h3><p>Свързване с купувачи, наематели и инвеститори без излишно забавяне.</p></div>' +
          '</div>';
        body.querySelector("#rbWinPubFree")?.addEventListener("click", () => { dlg.close(); document.getElementById("rbBuilderModal")?.showModal?.(); });
        body.querySelector("#rbWinPubVip")?.addEventListener("click", () => { dlg.close(); document.getElementById("rbBuilderModal")?.showModal?.(); document.getElementById("rbTierVip")?.click(); });
        dlg.showModal();
        return;
      }

      if (selector === "#about") {
        let sess = null;
        try { sess = JSON.parse(localStorage.getItem("rb_broker_session_v1") || "null"); } catch (_) {}
        ttl.textContent = "Акаунт на регистрираните";
        body.innerHTML =
          '<div class="rb-modal-publish-bar">' +
            '<button type="button" class="btn primary" id="rbAccOpenAuth">Вход / Регистрация</button>' +
            '<button type="button" class="btn" id="rbAccPublish">+ Пусни обява</button>' +
          '</div>' +
          '<div class="rb-service-card">' +
            '<h3>' + (sess && sess.email ? sess.email : "Няма влязъл акаунт") + '</h3>' +
            '<p>Агенция: ' + (sess && sess.agency ? sess.agency : "—") + '</p>' +
            '<p>Тук се управляват регистрираните профили, сесиите и достъпът до публикуване.</p>' +
          '</div>';
        body.querySelector("#rbAccOpenAuth")?.addEventListener("click", () => { dlg.close(); document.querySelector('[data-rb-tab="auth"]')?.click(); });
        body.querySelector("#rbAccPublish")?.addEventListener("click", () => { dlg.close(); document.getElementById("rbBuilderModal")?.showModal?.(); });
        dlg.showModal();
        return;
      }

      if (typeof origOpen === "function") origOpen(selector, title);

      if (selector === "#properties" && !body.querySelector(".rb-modal-publish-bar")) {
        const bar = document.createElement("div");
        bar.className = "rb-modal-publish-bar";
        bar.innerHTML =
          '<button type="button" class="btn primary" id="rbPropWinFree">+ Пусни обява</button>' +
          '<button type="button" class="btn" id="rbPropWinVip">✦ Пусни VIP обява</button>';
        body.prepend(bar);
        bar.querySelector("#rbPropWinFree")?.addEventListener("click", () => { dlg.close(); document.getElementById("rbBuilderModal")?.showModal?.(); });
        bar.querySelector("#rbPropWinVip")?.addEventListener("click", () => { dlg.close(); document.getElementById("rbBuilderModal")?.showModal?.(); document.getElementById("rbTierVip")?.click(); });
      }
    };
  }

  function init() {
    placeTopUtility();
    orderHomeSearchAndListings();
    tuneNavAndWindows();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
  setTimeout(init, 400);
})();`;

const jsBlock = `<script id="rb-layout-v3-js">\n${clientCode}\n</script>`;

for (const file of files) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(file, path.join('backups', 'layout-v3', `${path.basename(file)}-${stamp}.html`));
  let html = fs.readFileSync(file, 'utf8');
  html = html.replace(/<style[^>]*id=["']rb-layout-v3-css["'][^>]*>[\s\S]*?<\/style>\s*/gi, '');
  html = html.replace(/<script[^>]*id=["']rb-layout-v3-js["'][^>]*>[\s\S]*?<\/script>\s*/gi, '');
  html = html.includes('</head>') ? html.replace('</head>', `${cssBlock}\n</head>`) : `${cssBlock}\n${html}`;
  html = html.includes('</body>') ? html.replace('</body>', `${jsBlock}\n</body>`) : `${html}\n${jsBlock}`;
  fs.writeFileSync(file, html, 'utf8');
  console.log('Applied layout v3 to', file);
}
