const fs = require('fs');
const p = 'public/registraciya.html';
if (!fs.existsSync(p)) process.exit(0);

let html = fs.readFileSync(p, 'utf8');

if (!html.includes('id="rbAutoUserBar"')) {
  const autoBar = [
    '<div id="rbAutoUserBar" style="display:none;margin:12px 0;padding:12px;border:1px solid #0f172a;border-radius:10px;background:#f8fafc;gap:8px;flex-wrap:wrap;align-items:center;">',
    '  <strong id="rbAutoUserRoleBadge">Potrebitel</strong>',
    '  <button type="button" class="rb-btn rb-btn-primary" onclick="rbFocusAccountTab(\x27rbMyListingForm\x27)">Kachi imot (3 FREE VIP)</button>',
    '  <button type="button" class="rb-btn" onclick="rbFocusAccountTab(\x27rbLogoFile\x27)">Logo / Gerb</button>',
    '  <button type="button" class="rb-btn" onclick="rbFocusAccountTab(\x27rbOldPass\x27)">Smyana na parola</button>',
    '  <button type="button" class="rb-btn" onclick="rbFocusAccountTab(\x27rbAlertCities\x27)">Izvestiq za novi imoti</button>',
    '  <a class="rb-btn" href="/abonamenti">Abonamenti</a>',
    '  <a class="rb-btn" href="/obyavi">Vsichki obqvi</a>',
    '  <button type="button" class="rb-btn" onclick="rbLoadMyListings()">Moite imoti / Iztrivane</button>',
    '</div>'
  ].join('\n');

  html = html.replace('id="rbAccountWorkspace"', 'id="rbAccountWorkspace"');
  html = html.replace(
    '<section id="rbAccountWorkspace" style="display:none;',
    autoBar + '\n<section id="rbAccountWorkspace" style="display:none;'
  );

  const helperJs = [
    '<script id="rb-auto-user-workspace-js">',
    '(function () {',
    '  window.rbFocusAccountTab = function (id) {',
    '    const ws = document.getElementById("rbAccountWorkspace");',
    '    if (ws) ws.style.display = "block";',
    '    const el = document.getElementById(id);',
    '    if (el) { el.scrollIntoView({ behavior: "smooth", block: "center" }); if (el.focus) el.focus(); }',
    '  };',
    '  async function syncAutoWorkspace() {',
    '    try {',
    '      const r = await fetch("/api/auth/me", { credentials: "include", cache: "no-store" });',
    '      const d = await r.json().catch(function () { return {}; });',
    '      const u = d.user || d.account || null;',
    '      const bar = document.getElementById("rbAutoUserBar");',
    '      const ws = document.getElementById("rbAccountWorkspace");',
    '      const badge = document.getElementById("rbAutoUserRoleBadge");',
    '      if (!u) { if (bar) bar.style.display = "none"; return; }',
    '      if (ws) ws.style.display = "block";',
    '      if (bar) bar.style.display = "flex";',
    '      if (badge) badge.textContent = "Aktivni opcii: " + (u.role || "user");',
    '      if (typeof window.rbLoadMyListings === "function") window.rbLoadMyListings();',
    '    } catch (_) {}',
    '  }',
    '  const loginForm = document.getElementById("rbLoginForm");',
    '  if (loginForm) loginForm.addEventListener("submit", function () { setTimeout(syncAutoWorkspace, 400); });',
    '  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", syncAutoWorkspace);',
    '  else syncAutoWorkspace();',
    '})();',
    '</script>'
  ].join('\n');

  html = html.includes('</body>') ? html.replace('</body>', helperJs + '\n</body>') : html + helperJs;
  fs.writeFileSync(p, html, 'utf8');
  console.log('OK: Enabled automatic post-login user workspace options on /registraciya');
}
