const fs = require('fs');
const path = require('path');

const files = ['index.html', 'public/index.html'].filter((f) => fs.existsSync(f));
if (!files.length) {
  console.error('No index.html found');
  process.exit(1);
}

const cssBlock = `<style id="rb-nav-windows-css">
  .rb-nav-item{position:relative;display:inline-flex;align-items:center}
  .rb-dd-toggle{background:none;border:1px solid var(--line);color:var(--gold);padding:9px 13px;border-radius:8px;font-size:13px;font-weight:bold}
  .rb-dd-menu{
    display:none;position:absolute;top:calc(100% + 10px);right:0;min-width:310px;
    background:#0e1420;border:1px solid var(--gold);border-radius:14px;
    padding:12px;box-shadow:0 24px 60px #000c;z-index:80;gap:6px;flex-direction:column
  }
  .rb-dd-menu.open{display:flex}
  .rb-dd-title{font-size:10px;letter-spacing:2px;color:var(--gold);padding:8px 10px 4px;text-transform:uppercase;border-top:1px solid rgba(233,191,112,.14);margin-top:4px}
  .rb-dd-title:first-child{border-top:0;margin-top:0}
  .rb-dd-menu a,.rb-dd-menu button{
    display:flex;justify-content:space-between;align-items:center;width:100%;
    text-align:left;padding:9px 11px;border-radius:8px;font-size:13px;
    background:#141c2c;color:#f6f3ee;border:1px solid transparent
  }
  .rb-dd-menu a:hover,.rb-dd-menu button:hover{border-color:var(--gold);color:var(--gold)}
  .rb-win-dialog{width:min(920px,96vw);max-height:88vh;background:#101622;color:#f6f3ee;border:1px solid var(--gold);border-radius:18px;padding:0;overflow:hidden}
  .rb-win-head{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:18px 22px;background:#0b1019;border-bottom:1px solid var(--line);position:sticky;top:0;z-index:5}
  .rb-win-body{padding:22px;overflow:auto;max-height:calc(88vh - 76px)}
  .rb-hub-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
  .rb-hub-card{background:#151d2d;border:1px solid #2d384d;border-radius:12px;padding:16px}
  .rb-hub-card h4{margin:0 0 8px;color:var(--gold);font-size:14px}
  .rb-hub-card a{display:block;color:#e6e9f0;font-size:13px;margin:5px 0;word-break:break-all}
  .rb-hub-card a:hover{color:var(--gold)}
  @media(max-width:760px){
    .rb-dd-menu{position:static;min-width:0;width:100%;margin-top:8px}
    .rb-hub-grid{grid-template-columns:1fr}
  }
</style>`;

const clientCode = String.raw`(function () {
  if (window.__rbNavWindowsReady) return;
  window.__rbNavWindowsReady = true;

  const HUB_GROUPS = [
    {
      title: "Моите сайтове (RED SOFTWARE TEAM)",
      links: [
        { label: "REDBROCKER-AI", url: "https://redbrocker-ai.onrender.com" },
        { label: "RED SOFTWARE TEAM LTD", url: "https://redsoftwareteam-ltd.onrender.com" },
        { label: "RED SOFTWARE TEAM Oficial", url: "https://redsoftwareteam-oficial.onrender.com" },
        { label: "REDSECRETCHAT", url: "https://redsecretchat.onrender.com" },
        { label: "BURZASHKI-NEWS", url: "https://burzashki-news-pleven.onrender.com" },
        { label: "MARAUDER-AI", url: "https://marauder-aku.onrender.com" }
      ]
    },
    {
      title: "Соц. профили, ботове и код",
      links: [
        { label: "GitHub — gtupoto7-collab", url: "https://github.com/gtupoto7-collab" },
        { label: "Telegram Bot — @redsecred_bot", url: "https://t.me/redsecred_bot" },
        { label: "YouTube (добави канал)", url: "https://www.youtube.com" }
      ]
    },
    {
      title: "Групи, чатове и Viber",
      links: [
        { label: "Telegram група / чат (добави линк)", url: "https://t.me" },
        { label: "Viber общност (добави viber:// линк)", url: "https://www.viber.com" },
        { label: "Facebook страница (добави линк)", url: "https://www.facebook.com" }
      ]
    },
    {
      title: "Телефони и директна връзка",
      links: [
        { label: "Телефон / Viber номер: добави в настройките", url: "#contact" }
      ]
    }
  ];

  function ensureWindowDialog() {
    if (document.getElementById("rbSectionWindow")) return;
    const dlg = document.createElement("dialog");
    dlg.id = "rbSectionWindow";
    dlg.className = "rb-win-dialog";
    dlg.innerHTML =
      '<div class="rb-win-head">' +
        '<div><div class="eyebrow">REDBROCKER-AI PRO</div><h2 id="rbWinTitle" style="margin:2px 0 0;font-size:22px">Прозорец</h2></div>' +
        '<div style="display:flex;gap:8px;align-items:center">' +
          '<button type="button" class="btn" id="rbWinScroll">Към секцията</button>' +
          '<button type="button" class="modal-close" id="rbWinClose">Затвори ✕</button>' +
        '</div>' +
      '</div>' +
      '<div class="rb-win-body" id="rbWinBody"></div>';
    document.body.appendChild(dlg);

    let currentTarget = "#properties";
    document.getElementById("rbWinClose").addEventListener("click", () => dlg.close());
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
    document.getElementById("rbWinScroll").addEventListener("click", () => {
      dlg.close();
      const el = document.querySelector(currentTarget);
      if (el) el.scrollIntoView({ behavior: "smooth" });
    });

    window.__rbOpenSectionWindow = function (selector, title) {
      currentTarget = selector || "#properties";
      const src = document.querySelector(currentTarget);
      const body = document.getElementById("rbWinBody");
      const ttl = document.getElementById("rbWinTitle");
      if (!body || !ttl) return;
      ttl.textContent = title || "Раздел";
      body.innerHTML = "";

      if (selector === "#hub") {
        const grid = document.createElement("div");
        grid.className = "rb-hub-grid";
        HUB_GROUPS.forEach((g) => {
          const card = document.createElement("div");
          card.className = "rb-hub-card";
          card.innerHTML = "<h4>" + g.title + "</h4>" + g.links.map((l) =>
            '<a href="' + l.url + '" target="_blank" rel="noopener">' + l.label + "</a>"
          ).join("");
          grid.appendChild(card);
        });
        body.appendChild(grid);
        dlg.showModal();
        return;
      }

      if (!src) return;
      const clone = src.cloneNode(true);
      clone.querySelectorAll("[id]").forEach((n) => n.removeAttribute("id"));
      body.appendChild(clone);

      if (selector === "#properties") {
        const origGrid = document.getElementById("propertyGrid");
        const clonedGrid = body.querySelector(".grid");
        if (origGrid && clonedGrid) {
          clonedGrid.innerHTML = origGrid.innerHTML;
        }
      }
      dlg.showModal();
    };
  }

  function buildDropdown() {
    const linksWrap = document.getElementById("navLinks");
    if (!linksWrap || document.getElementById("rbSocialDropdownWrap")) return;

    const map = [
      { href: "#home", title: "Начало" },
      { href: "#properties", title: "Имоти" },
      { href: "#services", title: "Услуги" },
      { href: "#about", title: "За нас" },
      { href: "#contact", title: "Контакти" }
    ];

    linksWrap.querySelectorAll("a").forEach((a) => {
      const h = a.getAttribute("href") || "";
      const found = map.find((m) => m.href === h);
      if (!found) return;
      a.addEventListener("click", (e) => {
        e.preventDefault();
        linksWrap.classList.remove("open");
        const menuBtn = document.getElementById("menuBtn");
        if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");
        window.__rbOpenSectionWindow(found.href, found.title);
      });
    });

    const wrap = document.createElement("div");
    wrap.id = "rbSocialDropdownWrap";
    wrap.className = "rb-nav-item";

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "rb-dd-toggle";
    btn.id = "rbSocialDdBtn";
    btn.setAttribute("aria-expanded", "false");
    btn.textContent = "Канали / Сайтове ▾";

    const menu = document.createElement("div");
    menu.className = "rb-dd-menu";
    menu.id = "rbSocialDdMenu";

    const parts = [];
    HUB_GROUPS.forEach((g) => {
      parts.push('<div class="rb-dd-title">' + g.title + "</div>");
      g.links.forEach((l) => {
        parts.push('<a href="' + l.url + '" target="_blank" rel="noopener"><span>' + l.label + "</span><span>↗</span></a>");
      });
    });
    parts.push('<div class="rb-dd-title">Прозорец</div>');
    parts.push('<button type="button" id="rbOpenHubWinBtn">Отвори всички връзки в прозорец</button>');
    menu.innerHTML = parts.join("");

    wrap.appendChild(btn);
    wrap.appendChild(menu);
    linksWrap.appendChild(wrap);

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = menu.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(open));
    });
    document.addEventListener("click", (e) => {
      if (!wrap.contains(e.target)) {
        menu.classList.remove("open");
        btn.setAttribute("aria-expanded", "false");
      }
    });
    menu.querySelector("#rbOpenHubWinBtn").addEventListener("click", () => {
      menu.classList.remove("open");
      btn.setAttribute("aria-expanded", "false");
      window.__rbOpenSectionWindow("#hub", "Соц. профили, ботове, групи, чатове и сайтове");
    });
  }

  function init() {
    ensureWindowDialog();
    buildDropdown();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();`;

const jsBlock = `<script id="rb-nav-windows-js">\n${clientCode}\n</script>`;

for (const file of files) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(file, path.join('backups', 'nav-windows', `${path.basename(file)}-${stamp}.html`));
  let html = fs.readFileSync(file, 'utf8');
  html = html.replace(/<style[^>]*id=["']rb-nav-windows-css["'][^>]*>[\s\S]*?<\/style>\s*/gi, '');
  html = html.replace(/<script[^>]*id=["']rb-nav-windows-js["'][^>]*>[\s\S]*?<\/script>\s*/gi, '');
  html = html.includes('</head>') ? html.replace('</head>', `${cssBlock}\n</head>`) : `${cssBlock}\n${html}`;
  html = html.includes('</body>') ? html.replace('</body>', `${jsBlock}\n</body>`) : `${html}\n${jsBlock}`;
  fs.writeFileSync(file, html, 'utf8');
  console.log('Injected nav windows & dropdown into', file);
}
