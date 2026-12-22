const fs = require('fs');
const path = require('path');

const backupDir = path.join('backups', 'admin-login-bottom');
fs.mkdirSync(backupDir, { recursive: true });

const targets = [
  'public/registraciya.html',
  'public/registraciya/index.html',
  'public/index.html'
];

const block = `
<style id="rb-admin-bottom-css">
  .rb-quick-admin-bar,
  [data-quick-admin],
  #quickAdminResetBar {
    display: none !important;
  }
</style>

<script id="rb-admin-bottom-script">
(function () {
  function hideTopAdminBar() {
    document.querySelectorAll('*').forEach((el) => {
      if (el.children.length > 5) return;
      const txt = (el.textContent || '').trim();
      if (/burz admin vhod|admierror|931223aass/i.test(txt)) {
        const box = el.closest('div, section, article') || el;
        if (box && !box.closest('header, nav, .rb-topbar')) {
          box.style.setProperty('display', 'none', 'important');
        }
      }
    });
  }

  function wireLoginToAdminPanel() {
    const forms = Array.from(document.querySelectorAll('form'));
    const loginForm = forms.find((f) => /login|vhod/i.test(f.id + ' ' + f.className + ' ' + f.textContent));
    if (!loginForm || loginForm.dataset.rbAdminWired) return;
    loginForm.dataset.rbAdminWired = '1';

    loginForm.addEventListener('submit', () => {
      const emailEl = loginForm.querySelector('input[type="email"], input[name*="email" i], input[name*="user" i], input[type="text"]');
      const val = (emailEl && emailEl.value || '').trim().toLowerCase();
      if (val === 'admin' || val === 'admierror' || val.includes('admin')) {
        sessionStorage.setItem('rb_expect_admin_panel', '1');
      }
    });

    if (!window.__rbAdminFetchHooked) {
      window.__rbAdminFetchHooked = true;
      const origFetch = window.fetch.bind(window);
      window.fetch = async (...args) => {
        const res = await origFetch(...args);
        const url = typeof args[0] === 'string' ? args[0] : (args[0] && args[0].url) || '';
        if (/\/api\/(auth\/)?login/i.test(url) && res.ok) {
          try {
            const data = await res.clone().json();
            const role = (data.user && data.user.role) || data.role || '';
            if (role === 'admin' || sessionStorage.getItem('rb_expect_admin_panel') === '1') {
              sessionStorage.removeItem('rb_expect_admin_panel');
              window.location.assign('/admin');
            }
          } catch (_) {}
        }
        return res;
      };
    }
  }

  function init() {
    hideTopAdminBar();
    wireLoginToAdminPanel();
    const obs = new MutationObserver(() => {
      hideTopAdminBar();
      wireLoginToAdminPanel();
    });
    obs.observe(document.body || document.documentElement, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
</script>
`;

for (const rel of targets) {
  if (!fs.existsSync(rel)) continue;
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(rel, path.join(backupDir, `${path.basename(rel)}-${stamp}.html`));

  let html = fs.readFileSync(rel, 'utf8');
  if (!html.includes('rb-admin-bottom-script') && html.includes('</body>')) {
    html = html.replace('</body>', block + '\n</body>');
    fs.writeFileSync(rel, html, 'utf8');
    console.log('Updated:', rel);
  }
}
