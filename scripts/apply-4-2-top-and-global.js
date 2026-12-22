const fs = require('fs');
const path = require('path');

const backupDir = path.join('backups', 'site-4-2');
fs.mkdirSync(backupDir, { recursive: true });

const cssContent = `/* REDBROCKER-AI PRO — Global 4_2.png Theme + Top Flow */
:root {
  --rb-bg: #06070c;
  --rb-panel: rgba(14, 18, 30, 0.92);
  --rb-red: #ff1738;
  --rb-red-deep: #7d081d;
  --rb-gold: #ffd36b;
  --rb-blue: #38bdf8;
  --rb-purple: #c084fc;
  --rb-text: #f8f9fc;
  --rb-muted: #b4bccd;
  --rb-ease: cubic-bezier(0.16, 1, 0.3, 1);
}

html {
  color-scheme: dark;
  scroll-behavior: smooth;
}

body {
  margin: 0;
  background:
    radial-gradient(ellipse 80% 42% at 50% 0%, rgba(255, 23, 56, 0.24), transparent 64%),
    radial-gradient(circle at 84% 16%, rgba(255, 211, 107, 0.12), transparent 38%),
    radial-gradient(circle at 14% 72%, rgba(125, 8, 29, 0.28), transparent 46%),
    var(--rb-bg) !important;
  color: var(--rb-text) !important;
}

/* Стъклени панели и карти за целия сайт */
.card,
.rb-card,
.listing,
#rbFreePrioritySection,
.rb-search-bar,
#brokerPlansBar {
  background: linear-gradient(160deg, rgba(20, 25, 40, 0.92), rgba(8, 11, 19, 0.97)) !important;
  border: 1px solid rgba(255, 23, 56, 0.34) !important;
  border-radius: 20px !important;
  box-shadow: 0 16px 42px rgba(0, 0, 0, 0.62), 0 0 22px rgba(255, 23, 56, 0.12) !important;
}

/* Горният поток: хедър -> hero -> търсачка -> FREE качване */
main {
  display: flex;
  flex-direction: column;
}

#rb4Shell {
  order: -2;
}

#rbFreePrioritySection {
  order: -1;
  margin-top: 8px !important;
}

/* Неонови бутони и контраст на формите */
button,
.rb-btn,
.btn-primary {
  transition: transform 0.22s var(--rb-ease), box-shadow 0.25s var(--rb-ease), filter 0.2s ease;
}

button:hover,
.rb-btn:hover,
.btn-primary:hover {
  transform: translateY(-1px);
  box-shadow: 0 0 24px rgba(255, 23, 56, 0.55);
}

input:not([type="checkbox"]):not([type="radio"]):not([type="file"]),
select,
textarea {
  background: rgba(9, 13, 24, 0.95) !important;
  color: var(--rb-text) !important;
  border: 1px solid rgba(255, 211, 107, 0.28) !important;
  border-radius: 12px !important;
}

input::placeholder,
textarea::placeholder {
  color: #9aa4b8 !important;
  opacity: 1;
}

/* Премиум акценти за плановете */
.rb4-plan.std, [data-plan="standard"] { border-color: var(--rb-blue) !important; }
.rb4-plan.mon, [data-plan="monitoring"] { border-color: var(--rb-purple) !important; }
.rb4-plan.vip, [data-plan="vip"] { border-color: var(--rb-gold) !important; }

@media (max-width: 768px) {
  #rb4Shell,
  #rbFreePrioritySection {
    padding-inline: 12px !important;
  }
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation: none !important;
    transition: none !important;
  }
}
`;

fs.writeFileSync(path.join('public', 'pro-site-4-2.css'), cssContent, 'utf8');

const htmlFiles = [
  'public/index.html',
  'public/index-pro.html',
  'public/obyavi.html',
  'public/registraciya.html'
];

const linkTag = '  <link rel="stylesheet" href="/pro-site-4-2.css">';

for (const rel of htmlFiles) {
  if (!fs.existsSync(rel)) continue;
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(rel, path.join(backupDir, `${path.basename(rel)}-${stamp}.html`));

  let html = fs.readFileSync(rel, 'utf8');
  if (!html.includes('/pro-site-4-2.css') && html.includes('</head>')) {
    html = html.replace('</head>', `${linkTag}\n</head>`);
    fs.writeFileSync(rel, html, 'utf8');
    console.log('Attached pro-site-4-2.css to', rel);
  }
}
