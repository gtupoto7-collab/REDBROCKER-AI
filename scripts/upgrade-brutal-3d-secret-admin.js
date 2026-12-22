const fs = require('fs');

// 1. Server.js: защитен endpoint за таен admin vault (само за admin сесия)
const srvPath = 'server.js';
if (fs.existsSync(srvPath)) {
  let srv = fs.readFileSync(srvPath, 'utf8');
  if (!srv.includes('RB_SECRET_ADMIN_VAULT')) {
    const endpoint = `
// RB_SECRET_ADMIN_VAULT
app.post('/api/admin/vault/unlock', (req, res) => {
  const user = req.rbUser || req.user || req.session?.user || null;
  const email = String(user?.email || '').toLowerCase();
  const isAdmin = user?.role === 'admin' || ['gtupoto7@gmail.com', 'danizzr600@gmail.com'].includes(email);
  if (!isAdmin) {
    return res.status(403).json({ ok: false, error: 'Достъпът е само за администратор.' });
  }
  const secretCode = String(req.body?.code || '').trim();
  const expectedCode = String(process.env.ADMIN_VAULT_CODE || '931223AASS').trim();
  if (!secretCode || secretCode !== expectedCode) {
    return res.status(401).json({ ok: false, error: 'Грешен таен админ код.' });
  }
  return res.json({ ok: true, vault: 'unlocked', admin: email });
});
`;
    const anchor = 'app.listen(';
    srv = srv.includes(anchor) ? srv.replace(anchor, endpoint + '\n' + anchor) : srv + '\n' + endpoint;
    fs.writeFileSync(srvPath, srv, 'utf8');
    console.log('OK: Added /api/admin/vault/unlock to server.js');
  }
}

// 2. public/registraciya.html: брутална 3D визия + таен admin vault само за admin
const regPath = 'public/registraciya.html';
if (fs.existsSync(regPath)) {
  let html = fs.readFileSync(regPath, 'utf8');

  const css3d = `
<style id="rb-brutal-3d-css">
  body {
    background: radial-gradient(circle at 12% 10%, rgba(220, 38, 38, 0.22), transparent 38%),
                radial-gradient(circle at 88% 18%, rgba(245, 158, 11, 0.20), transparent 42%),
                radial-gradient(circle at 50% 95%, rgba(56, 189, 248, 0.16), transparent 45%),
                #07090f !important;
    color: #f8fafc !important;
  }
  .rb-topbar, .rb-topbar a, .rb-topbar button {
    color: #f8fafc !important;
  }
  .rb-topbar {
    background: linear-gradient(180deg, rgba(17, 24, 39, 0.96), rgba(9, 13, 22, 0.98)) !important;
    border-bottom: 1px solid rgba(245, 158, 11, 0.35) !important;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.6) !important;
  }
  main section, main div[style*="border:1px solid #cbd5e1"], #rbAccountWorkspace {
    background: linear-gradient(160deg, rgba(20, 27, 45, 0.94), rgba(10, 14, 24, 0.98)) !important;
    color: #f8fafc !important;
    border: 1px solid rgba(245, 158, 11, 0.32) !important;
    border-radius: 16px !important;
    box-shadow: 0 18px 42px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.12) !important;
  }
  main input, main select {
    background: rgba(7, 11, 20, 0.92) !important;
    color: #f8fafc !important;
    border: 1px solid rgba(148, 163, 184, 0.4) !important;
    border-radius: 10px !important;
    padding: 9px 12px !important;
  }
  .rb-btn {
    background: linear-gradient(180deg, #1f2937, #0f172a) !important;
    color: #f8fafc !important;
    border: 1px solid rgba(245, 158, 11, 0.45) !important;
    border-radius: 10px !important;
    box-shadow: 0 5px 0 #050811, 0 10px 20px rgba(0, 0, 0, 0.45) !important;
    transform: translateY(0);
    transition: transform 0.12s ease, box-shadow 0.12s ease !important;
    cursor: pointer;
  }
  .rb-btn:hover {
    transform: translateY(-2px);
    box-shadow: 0 7px 0 #050811, 0 14px 26px rgba(245, 158, 11, 0.25) !important;
  }
  .rb-btn:active {
    transform: translateY(3px);
    box-shadow: 0 2px 0 #050811 !important;
  }
  .rb-btn-primary {
    background: linear-gradient(180deg, #ef4444, #991b1b) !important;
    border-color: #fbbf24 !important;
    color: #fff !important;
    box-shadow: 0 5px 0 #450a0a, 0 12px 24px rgba(220, 38, 38, 0.4) !important;
  }
  #rbSecretAdminGate, #rbSecretAdminVault {
    border: 2px solid #ef4444 !important;
    background: radial-gradient(circle at top right, rgba(239, 68, 68, 0.22), transparent 50%),
                linear-gradient(155deg, #160b12, #090d16) !important;
    box-shadow: 0 22px 55px rgba(220, 38, 38, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.14) !important;
  }
</style>`;

  if (!html.includes('id="rb-brutal-3d-css"')) {
    html = html.includes('</head>') ? html.replace('</head>', css3d + '\n</head>') : css3d + html;
  }

  if (!html.includes('id="rbSecretAdminGate"')) {
    const vaultHtml = `
<section id="rbSecretAdminGate" style="display:none;margin:14px 0;padding:14px;border-radius:16px;">
  <h3 style="margin:0 0 8px;color:#fca5a5;">ТАЕН АДМИН ДОСТЪП (САМО ЗА АДМИН)</h3>
  <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
    <input id="rbAdminVaultCode" type="password" placeholder="Въведи таен код..." style="min-width:220px;" />
    <button type="button" class="rb-btn rb-btn-primary" onclick="rbUnlockSecretVault()">Отключи Admin Vault</button>
    <span id="rbAdminVaultMsg" style="font-size:13px;color:#fde68a;"></span>
  </div>
</section>
<section id="rbSecretAdminVault" style="display:none;margin:14px 0;padding:16px;border-radius:16px;">
  <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
    <div>
      <h2 style="margin:0;color:#fbbf24;">REDBROCKER-AI // SECRET ADMIN COMMAND</h2>
      <p style="margin:4px 0 0;font-size:13px;color:#cbd5e1;">Пълен контрол: потребители, обяви, промо пул 1000 и планове (3€ / 6€ / 8€).</p>
    </div>
    <button type="button" class="rb-btn" onclick="rbLockSecretVault()">Заключи Vault</button>
  </div>
  <div id="rbAdminStatsGrid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin-top:12px;"></div>
  <div id="rbAdminListingsManage" style="margin-top:12px;display:grid;gap:8px;"></div>
</section>`;
    html = html.replace('id="rbAuthStatus"', 'id="rbAuthStatus"');
    html = html.replace(
      '<section id="rbAccountWorkspace"',
      vaultHtml + '\n<section id="rbAccountWorkspace"'
    );

    const vaultJs = `
<script id="rb-secret-admin-vault-js">
(function () {
  function esc(v) {
    return String(v ?? '').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  }
  window.rbUnlockSecretVault = async function () {
    const code = document.getElementById('rbAdminVaultCode')?.value || '';
    const msg = document.getElementById('rbAdminVaultMsg');
    try {
      const r = await fetch('/api/admin/vault/unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ code })
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || !d.ok) {
        if (msg) msg.textContent = d.error || 'Отказан достъп.';
        return;
      }
      sessionStorage.setItem('rb_vault_unlocked', '1');
      document.getElementById('rbSecretAdminVault').style.display = 'block';
      if (msg) msg.textContent = 'Vault отключен.';
      rbLoadAdminVaultData();
    } catch (_) {
      if (msg) msg.textContent = 'Грешка при заявка.';
    }
  };
  window.rbLockSecretVault = function () {
    sessionStorage.removeItem('rb_vault_unlocked');
    document.getElementById('rbSecretAdminVault').style.display = 'none';
  };
  window.rbLoadAdminVaultData = async function () {
    const statsEl = document.getElementById('rbAdminStatsGrid');
    const listEl = document.getElementById('rbAdminListingsManage');
    try {
      const [qRes, lRes] = await Promise.all([
        fetch('/api/subscriptions/quota', { credentials: 'include', cache: 'no-store' }),
        fetch('/api/listings', { credentials: 'include', cache: 'no-store' })
      ]);
      const q = qRes.ok ? await qRes.json() : {};
      const lData = lRes.ok ? await lRes.json() : [];
      const items = Array.isArray(lData) ? lData : (lData.listings || lData.items || lData.data || []);
      if (statsEl) {
        statsEl.innerHTML =
          '<div style="padding:12px;border-radius:12px;background:rgba(15,23,42,0.85);border:1px solid rgba(251,191,36,0.35);"><strong>Promo Pool</strong><div>' + esc(q.totalPromoCount ?? 0) + ' / 1000</div></div>' +
          '<div style="padding:12px;border-radius:12px;background:rgba(15,23,42,0.85);border:1px solid rgba(239,68,68,0.4);"><strong>Общо обяви</strong><div>' + items.length + '</div></div>' +
          '<div style="padding:12px;border-radius:12px;background:rgba(15,23,42,0.85);border:1px solid rgba(56,189,248,0.4);"><strong>Планове</strong><div>3€ / 6€ / 8€</div></div>';
      }
      if (listEl) {
        listEl.innerHTML = items.slice(0, 20).map(it => {
          const id = esc(it.id || it._id || '');
          return '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 12px;border-radius:10px;background:rgba(15,23,42,0.85);border:1px solid rgba(148,163,184,0.25);">' +
            '<span><strong>' + esc(it.title || 'Имот') + '</strong> — ' + esc(it.city || '') + ' (' + esc(it.price || '') + ' EUR)</span>' +
            (id ? '<button type="button" class="rb-btn rb-btn-primary" onclick="rbDeleteListing(\'' + id + '\')">Изтрий</button>' : '') +
            '</div>';
        }).join('') || '<p>Няма обяви.</p>';
      }
    } catch (_) {}
  };
  async function checkAdminGate() {
    try {
      const r = await fetch('/api/auth/me', { credentials: 'include', cache: 'no-store' });
      const d = await r.json().catch(() => ({}));
      const u = d.user || d.account || null;
      const email = String(u?.email || '').toLowerCase();
      const isAdmin = u?.role === 'admin' || email === 'gtupoto7@gmail.com' || email === 'danizzr600@gmail.com';
      const gate = document.getElementById('rbSecretAdminGate');
      const vault = document.getElementById('rbSecretAdminVault');
      if (!isAdmin) {
        if (gate) gate.style.display = 'none';
        if (vault) vault.style.display = 'none';
        sessionStorage.removeItem('rb_vault_unlocked');
        return;
      }
      if (gate) gate.style.display = 'block';
      if (sessionStorage.getItem('rb_vault_unlocked') === '1' && vault) {
        vault.style.display = 'block';
        rbLoadAdminVaultData();
      }
    } catch (_) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', checkAdminGate);
  else checkAdminGate();
})();
</script>`;
    html = html.includes('</body>') ? html.replace('</body>', vaultJs + '\n</body>') : html + vaultJs;
  }

  fs.writeFileSync(regPath, html, 'utf8');
  console.log('OK: Added brutal 3D UI and secret admin vault gate to public/registraciya.html');
}
