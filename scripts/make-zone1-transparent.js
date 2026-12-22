const fs = require('fs');
const path = require('path');

const htmlFiles = [
  'public/index.html',
  'public/index-pro.html',
  'public/obyavi.html'
];

const block = `
<style id="rb-zone1-glass-css">
  /* 1. Pravim #rbLowerSiteBgWrap da e edinen fon ot FREE nadolu (bez da se zakriva ot vutreshni foni) */
  #rbLowerSiteBgWrap {
    background:
      linear-gradient(180deg, rgba(6, 9, 18, 0.36) 0%, rgba(7, 11, 22, 0.48) 55%, rgba(5, 8, 16, 0.68) 100%),
      url('/assets/oip3-lower.webp?v=glass1') center top / cover fixed no-repeat !important;
  }

  /* 2. Zona 1 (FREE formata, wrapper-i i kartite pod neq) -> prozrachno stuklo, ostavat samo realnite funkcii */
  .rb-free-bg-host,
  .rb-free-bg-host > div,
  .rb-free-bg-host form,
  #rbLowerSiteBgWrap .card,
  #rbLowerSiteBgWrap .panel,
  #rbLowerSiteBgWrap [class*="listing" i],
  #rbLowerSiteBgWrap [class*="card" i] {
    background: rgba(7, 11, 22, 0.24) !important;
    backdrop-filter: blur(4px) !important;
    -webkit-backdrop-filter: blur(4px) !important;
    box-shadow: none !important;
  }

  /* 3. Samite poleta i select-i pazqt leka chetimost, bez da sa cherni bloko-ve */
  .rb-free-bg-host input:not([type="checkbox"]):not([type="file"]),
  .rb-free-bg-host select,
  .rb-free-bg-host textarea {
    background: rgba(7, 11, 22, 0.56) !important;
    color: #f8f9fc !important;
    border: 1px solid rgba(255, 255, 255, 0.22) !important;
  }

  /* 4. Chistim izlishni dekorativni overlay/panel sloeve koito zatvaryat fona */
  .rb-free-bg-host .rb-panel-mask,
  .rb-free-bg-host .rb-dark-veil,
  .rb-free-bg-host::before,
  .rb-free-bg-host::after {
    background: transparent !important;
  }

  @media (max-width: 1024px) {
    #rbLowerSiteBgWrap {
      background-attachment: scroll !important;
    }
  }
</style>
`;

for (const rel of htmlFiles) {
  if (!fs.existsSync(rel)) continue;
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(rel, path.join('backups', 'zone1-glass', `${path.basename(rel)}-${stamp}.html`));

  let html = fs.readFileSync(rel, 'utf8');
  html = html.replace(/<style id="rb-zone1-glass-css">[\s\S]*?<\/style>\s*/gi, '');
  if (html.includes('</body>')) {
    html = html.replace('</body>', block + '\n</body>');
  } else {
    html += block;
  }
  fs.writeFileSync(rel, html, 'utf8');
  console.log('Applied glass transparency to zone 1:', rel);
}
