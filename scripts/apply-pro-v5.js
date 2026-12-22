const fs = require('fs');
const path = require('path');

const pubDir = path.join('public');
const backupDir = path.join('backups', 'pro-v5');
fs.mkdirSync(pubDir, { recursive: true });
fs.mkdirSync(backupDir, { recursive: true });

const idxPath = path.join(pubDir, 'index.html');
const proPath = path.join(pubDir, 'index-pro.html');

if (fs.existsSync(idxPath)) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(idxPath, path.join(backupDir, `index-${stamp}.html`));
}

const cssV5 = `/* REDBROCKER-AI PRO V5 — Unified Dark Glass + Neon System */
:root {
  --rb-v5-bg: #07080d;
  --rb-v5-panel: #10131f;
  --rb-v5-red: #ff1738;
  --rb-v5-red-dark: #850b20;
  --rb-v5-gold: #ffd36b;
  --rb-v5-blue: #38bdf8;
  --rb-v5-purple: #c084fc;
  --rb-v5-text: #f8f9fc;
  --rb-v5-muted: #b4bccd;
  --rb-v5-ease: cubic-bezier(0.16, 1, 0.3, 1);
}

html, body.rb-v5-active, body {
  background:
    radial-gradient(ellipse 75% 45% at 50% 0%, rgba(255, 23, 56, 0.22), transparent 62%),
    radial-gradient(circle at 86% 18%, rgba(255, 211, 107, 0.12), transparent 40%),
    radial-gradient(circle at 12% 72%, rgba(133, 11, 32, 0.26), transparent 45%),
    var(--rb-v5-bg) !important;
  color: var(--rb-v5-text) !important;
  color-scheme: dark !important;
}

/* По-стегнати разстояния между секциите */
main section,
.pro-wrap,
section {
  margin-block: clamp(24px, 3.2vw, 44px) !important;
}

/* Плавни неонови бутони */
.rb-pro-button,
.pro-btn-red,
button[type="submit"].rb-btn,
.btn-primary {
  position: relative;
  background: linear-gradient(135deg, #ff1738, #8e071e) !important;
  color: #ffffff !important;
  border: 1px solid rgba(255, 110, 128, 0.72) !important;
  border-radius: 14px;
  box-shadow: 0 0 18px rgba(255, 23, 56, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.22);
  transition: transform 0.22s var(--rb-v5-ease), box-shadow 0.25s var(--rb-v5-ease), filter 0.2s ease;
}

.rb-pro-button:hover,
.pro-btn-red:hover,
button[type="submit"].rb-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 0 30px rgba(255, 23, 56, 0.78), 0 10px 24px rgba(0, 0, 0, 0.55);
  filter: brightness(1.06);
}

/* Контраст в чат панели, съобщения и инпути */
[class*="chat"] input,
[class*="chat"] textarea,
[id*="chat"] input,
[id*="chat"] textarea,
#aiChatInput,
#rbChatInput,
.rb-chat-box,
.rb-chat-panel,
.chat-panel,
.chat-messages {
  background: rgba(11, 14, 24, 0.96) !important;
  color: #f8f9fc !important;
  border: 1px solid rgba(255, 211, 107, 0.34) !important;
}

[class*="chat"] input::placeholder,
[class*="chat"] textarea::placeholder,
#aiChatInput::placeholder,
#rbChatInput::placeholder {
  color: #9aa4b8 !important;
  opacity: 1;
}

/* Тъмни полета навсякъде */
input:not([type="checkbox"]):not([type="radio"]):not([type="file"]),
select,
textarea {
  background: rgba(9, 13, 23, 0.95) !important;
  color: #f8f9fc !important;
  border-color: rgba(148, 163, 184, 0.38) !important;
}

/* Отделни премиум карти за абонаменти: син / лилав / златен неон */
.rb-plan-standard,
[data-plan="standard"],
.pro-plan-blue {
  background: linear-gradient(160deg, rgba(14, 34, 64, 0.92), rgba(9, 14, 26, 0.98)) !important;
  border: 1.5px solid rgba(56, 189, 248, 0.78) !important;
  box-shadow: 0 0 26px rgba(56, 189, 248, 0.24), inset 0 1px 0 rgba(186, 230, 253, 0.25) !important;
}

.rb-plan-monitoring,
[data-plan="monitoring"],
.pro-plan-purple {
  background: linear-gradient(160deg, rgba(44, 18, 72, 0.92), rgba(12, 10, 24, 0.98)) !important;
  border: 1.5px solid rgba(192, 132, 252, 0.82) !important;
  box-shadow: 0 0 28px rgba(192, 132, 252, 0.26), inset 0 1px 0 rgba(233, 213, 255, 0.25) !important;
}

.rb-plan-vip,
[data-plan="vip"],
.pro-plan-gold,
.rb-pro-vip {
  background: linear-gradient(160deg, rgba(58, 39, 10, 0.92), rgba(14, 12, 10, 0.98)) !important;
  border: 1.5px solid rgba(255, 211, 107, 0.88) !important;
  box-shadow: 0 0 32px rgba(255, 211, 107, 0.28), inset 0 1px 0 rgba(255, 240, 186, 0.35) !important;
}

/* Мобилна адаптация и безопасност на анимациите */
@media (max-width: 768px) {
  .rb-pro-header .header-inner,
  .pro-header-inner {
    gap: 10px;
    padding-inline: 12px;
  }
  .cards,
  .pro-plans,
  .pro-vip-grid {
    grid-template-columns: 1fr !important;
    gap: 14px !important;
  }
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation: none !important;
    transition: none !important;
  }
}
`;

fs.writeFileSync(path.join(pubDir, 'pro-v5.css'), cssV5, 'utf8');

const linkTag = '  <link rel="stylesheet" href="/pro-v5.css">';
for (const file of [idxPath, proPath]) {
  if (!fs.existsSync(file)) continue;
  let html = fs.readFileSync(file, 'utf8');
  if (!html.includes('/pro-v5.css')) {
    html = html.includes('</head>')
      ? html.replace('</head>', `${linkTag}\n</head>`)
      : `${linkTag}\n${html}`;
    fs.writeFileSync(file, html, 'utf8');
    console.log('Attached pro-v5.css to', file);
  }
}
