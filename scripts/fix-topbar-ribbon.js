const fs = require('fs');
const path = require('path');

const navPath = path.join('public', 'rb-pages.js');
if (!fs.existsSync(navPath)) {
  console.error('Missing public/rb-pages.js');
  process.exit(1);
}

let code = fs.readFileSync(navPath, 'utf8');

const ribbonCss = `
      #rbSingleNav.rb-topbar {
        display: flex !important;
        align-items: center !important;
        justify-content: space-between !important;
        flex-wrap: nowrap !important;
        gap: 10px !important;
        padding: 8px 14px !important;
        overflow-x: auto !important;
        overflow-y: visible !important;
        scrollbar-width: thin !important;
      }
      #rbSingleNav .rb-brand-wrap {
        display: inline-flex !important;
        align-items: center !important;
        flex-wrap: nowrap !important;
        flex-shrink: 0 !important;
        gap: 8px !important;
      }
      #rbSingleNav .rb-nav-wrap {
        display: inline-flex !important;
        align-items: center !important;
        flex-wrap: nowrap !important;
        flex-shrink: 0 !important;
        gap: 6px !important;
      }
      #rbSingleNav .rb-nav-wrap .rb-btn,
      #rbSingleNav .rb-brand-wrap .rb-btn,
      #rbSingleNav .rb-brand-wrap .rb-select-sm,
      #rbSingleNav .rb-brand-suite,
      #rbSingleNav .rb-lang-select {
        white-space: nowrap !important;
        flex-shrink: 0 !important;
        padding: 6px 10px !important;
        font-size: 12px !important;
        line-height: 1.2 !important;
      }
      #rbSingleNav .rb-brand-title {
        white-space: nowrap !important;
        flex-shrink: 0 !important;
        font-size: 15px !important;
      }
      #rbSingleNav .rb-brand-tag {
        white-space: nowrap !important;
        flex-shrink: 0 !important;
        font-size: 10px !important;
      }
      @media (max-width: 900px) {
        #rbSingleNav.rb-topbar {
          padding: 7px 10px !important;
          gap: 6px !important;
        }
      }
`;

if (!code.includes('#rbSingleNav.rb-topbar')) {
  code = code.replace(
    'st.textContent = `',
    'st.textContent = `\n' + ribbonCss
  );
}

code = code.replace(
  'class="rb-brand-wrap" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;"',
  'class="rb-brand-wrap"'
);

fs.writeFileSync(navPath, code, 'utf8');
console.log('OK: Updated #rbSingleNav into a single horizontal ribbon in public/rb-pages.js');
