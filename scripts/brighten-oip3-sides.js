const fs = require('fs');
const path = require('path');

const htmlFiles = [
  'public/index.html',
  'public/index-pro.html',
  'public/obyavi.html'
];

const block = `
<style id="rb-oip3-sides-css">
  /* Махаме тъмните странични маски около FREE картата */
  body,
  main,
  .rb-page-wrap,
  .rb-free-section-outer,
  #rbLowerSiteBgWrap {
    background-color: transparent !important;
  }

  /* Светъл кибер-градиент за OIP 3 — да се вижда ясно и в страничните зони (1 и 2) */
  #rbLowerSiteBgWrap,
  .rb-lower-site-bg {
    position: relative !important;
    background:
      radial-gradient(circle at 12% 35%, rgba(255, 23, 56, 0.14), transparent 42%),
      radial-gradient(circle at 88% 40%, rgba(0, 210, 255, 0.14), transparent 44%),
      linear-gradient(180deg, rgba(8, 13, 26, 0.18) 0%, rgba(9, 15, 30, 0.30) 55%, rgba(6, 10, 20, 0.52) 100%),
      url('/assets/oip3-lower.webp?v=sides1') center top / cover fixed no-repeat !important;
  }

  /* Стъклен слой само вътре в самата форма, без да затъмнява краищата */
  .rb-free-bg-host {
    background: rgba(7, 11, 22, 0.34) !important;
    backdrop-filter: blur(5px) !important;
    -webkit-backdrop-filter: blur(5px) !important;
    border-color: rgba(255, 23, 56, 0.55) !important;
  }

  .rb-free-bg-host input:not([type="checkbox"]):not([type="file"]),
  .rb-free-bg-host select,
  .rb-free-bg-host textarea {
    background: rgba(8, 12, 24, 0.68) !important;
    color: #f8f9fc !important;
    border: 1px solid rgba(255, 255, 255, 0.24) !important;
  }

  /* Неутрализираме плътни черни псевдо-слоеве встрани */
  #rbLowerSiteBgWrap::before,
  #rbLowerSiteBgWrap::after,
  .rb-free-bg-host::before,
  .rb-free-bg-host::after {
    background: transparent !important;
  }

  @media (max-width: 1024px) {
    #rbLowerSiteBgWrap,
    .rb-lower-site-bg {
      background-attachment: scroll !important;
    }
  }
</style>
`;

for (const rel of htmlFiles) {
  if (!fs.existsSync(rel)) continue;
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(rel, path.join('backups', 'oip3-sides', `${path.basename(rel)}-${stamp}.html`));

  let html = fs.readFileSync(rel, 'utf8');
  html = html.replace(/<style id="rb-oip3-sides-css">[\s\S]*?<\/style>\s*/gi, '');
  if (html.includes('</body>')) {
    html = html.replace('</body>', block + '\n</body>');
  } else {
    html += block;
  }
  fs.writeFileSync(rel, html, 'utf8');
  console.log('Brightened OIP3 side zones:', rel);
}
