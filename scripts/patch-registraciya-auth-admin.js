const fs = require('fs');
const path = require('path');

const backupDir = path.join('backups', 'auth-admin-patch');
fs.mkdirSync(backupDir, { recursive: true });

const htmlCandidates = [
  'public/registraciya.html',
  'public/registraciya/index.html',
  'public/index.html'
];

const patchScript = `
<script id="rb-auth-ui-patch">
(function () {
  const USER_KEY = 'rb_logged_user_v1';

  // 1. Buton za vijdane/skrivane na parola pri vsichki password poleta
  function attachPasswordToggles(root) {
    const inputs = (root || document).querySelectorAll('input[type="password"]');
    inputs.forEach((inp) => {
      if (inp.dataset.rbEyeAttached) return;
      inp.dataset.rbEyeAttached = '1';

      const wrap = document.createElement('div');
      wrap.style.cssText = 'position:relative;display:flex;align-items:center;width:100%;';
      inp.parentNode.insertBefore(wrap, inp);
      wrap.appendChild(inp);

      inp.style.paddingRight = '46px';

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = '👁';
      btn.title = 'Pokaji / skrii parolata';
      btn.setAttribute('aria-label', 'Pokaji ili skrii parolata');
      btn.style.cssText =
        'position:absolute;right:10px;background:transparent;border:none;color:#ffd36b;cursor:pointer;font-size:16px;padding:4px 6px;';

      btn.addEventListener('click', () => {
        const show = inp.type === 'password';
        inp.type = show ? 'text' : 'password';
        btn.textContent = show ? '🙈' : '👁';
      });

      wrap.appendChild(btn);
    });
  }

  // 2. Zapazvane na vleznal potrebitel (email/ime/rolq) v localStorage + prihvastane kum formata
  function saveLoggedUser(payload) {
    if (!payload) return;
    const clean = {
      email: String(payload.email || '').trim(),
      name: String(payload.name || '').trim(),
      role: String(payload.role || 'user').trim(),
      ts: Date.now()
    };
    if (clean.email || clean.name) {
      localStorage.setItem(USER_KEY, JSON.stringify(clean));
    }
  }

  function restoreLoggedUserUI() {
    let saved = null;
    try {
      saved = JSON.parse(localStorage.getItem(USER_KEY) || 'null');
    } catch (_) {}

    const forms = Array.from(document.querySelectorAll('form'));
    const loginForm = forms.find((f) => /login|vhod/i.test(f.id + ' ' + f.className + ' ' + f.textContent));
    if (loginForm && saved && saved.email) {
      const emailInp = loginForm.querySelector('input[type="email"], input[name*="email" i], input[id*="email" i]');
      if (emailInp && !emailInp.value) emailInp.value = saved.email;
    }

    if (saved && (saved.email || saved.name)) {
      let badge = document.getElementById('rbSavedUserBadge');
      if (!badge) {
        badge = document.createElement('div');
        badge.id = 'rbSavedUserBadge';
        badge.style.cssText =
          'margin:8px 0;padding:8px 12px;border-radius:10px;background:#131a2b;border:1px solid #ffd36b66;color:#f8f9fc;font-size:13px;display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap;';
        const target = loginForm ? loginForm.parentElement : document.body;
        target.prepend(badge);
      }
      badge.innerHTML =
        '<span>Vleznal potrebitel: <strong>' +
        String(saved.name || saved.email).replace(/</g, '&lt;') +
        '</strong></span>' +
        '<button type="button" id="rbClearSavedUser" style="background:#2a1219;border:1px solid #ff1738;color:#fff;border-radius:8px;padding:4px 10px;cursor:pointer;">Izchisti</button>';
      const clr = document.getElementById('rbClearSavedUser');
      if (clr) {
        clr.addEventListener('click', () => {
          localStorage.removeItem(USER_KEY);
          badge.remove();
        });
      }
    }

    // Prihvastame fetch kum /api/auth/login (ako go ima) za da zapazim potrebitelq
    if (!window.__rbFetchPatched) {
      window.__rbFetchPatched = true;
      const origFetch = window.fetch.bind(window);
      window.fetch = async (...args) => {
        const res = await origFetch(...args);
        const url = typeof args[0] === 'string' ? args[0] : (args[0] && args[0].url) || '';
        if (/\/api\/(auth\/)?login/i.test(url) && res.ok) {
          try {
            const clone = res.clone();
            const data = await clone.json();
            const body = args[1] && args[1].body ? JSON.parse(args[1].body) : {};
            saveLoggedUser({
              email: (data.user && data.user.email) || data.email || body.email || '',
              name: (data.user && data.user.name) || data.name || '',
              role: (data.user && data.user.role) || data.role || 'user'
            });
            restoreLoggedUserUI();
          } catch (_) {}
        }
        return res;
      };
    }
  }

  // 3. Admin vhod samo otgore (skrivame vgradeniya admin reset/login bar v registraciya)
  function enforceTopAdminOnly() {
    if (!/registraciya/i.test(location.pathname)) return;
    document.querySelectorAll('*').forEach((el) => {
      if (el.children.length > 4) return;
      const txt = (el.textContent || '').trim();
      if (/burz admin vhod|admierror|931223aass/i.test(txt)) {
        const box = el.closest('div, section, article') || el;
        if (box && !box.closest('header, nav, .rb-topbar')) {
          box.style.display = 'none';
        }
      }
    });
  }

  function init() {
    attachPasswordToggles(document.body);
    restoreLoggedUserUI();
    enforceTopAdminOnly();

    const obs = new MutationObserver((muts) => {
      for (const m of muts) {
        m.addedNodes.forEach((n) => {
          if (n.nodeType === 1) {
            attachPasswordToggles(n);
            enforceTopAdminOnly();
          }
        });
      }
    });
    obs.observe(document.body || document.documentElement, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
</script>`;

for (const rel of htmlCandidates) {
  if (!fs.existsSync(rel)) continue;
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(rel, path.join(backupDir, `${path.basename(rel)}-${stamp}.html`));
  let html = fs.readFileSync(rel, 'utf8');
  if (!html.includes('rb-auth-ui-patch') && html.includes('</body>')) {
    html = html.replace('</body>', patchScript + '\n</body>');
    fs.writeFileSync(rel, html, 'utf8');
    console.log('Patched:', rel);
  }
}
