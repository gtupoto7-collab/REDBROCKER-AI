const fs = require('fs');
const path = require('path');

const assetsDir = path.join('public', 'assets');
const candidates = ['oip-top1.webp', 'oip-top1.jpg', 'oip-top1.jpeg', 'oip-top1.png'];
const found = candidates.find((f) => fs.existsSync(path.join(assetsDir, f))) || 'oip-top1.webp';
const bgUrl = `/assets/${found}?v=oip1`;

const htmlFiles = [
  'public/index.html',
  'public/index-pro.html',
  'public/obyavi.html',
  'public/registraciya.html'
];

const styleBlock = `
<style id="rb-oip-top1-css">
  #rbUnifiedTopBar {
    background:
      linear-gradient(180deg, rgba(6, 7, 12, 0.56) 0%, rgba(8, 11, 20, 0.80) 62%, rgba(6, 8, 14, 0.92) 100%),
      url('${bgUrl}') center 38% / cover no-repeat !important;
  }
</style>
`;

for (const rel of htmlFiles) {
  if (!fs.existsSync(rel)) continue;
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(rel, path.join('backups', 'oip-top1', `${path.basename(rel)}-${stamp}.html`));

  let html = fs.readFileSync(rel, 'utf8');
  html = html.replace(/<style id="rb-oip-top1-css">[\s\S]*?<\/style>\s*/gi, '');
  if (html.includes('</head>')) {
    html = html.replace('</head>', styleBlock + '\n</head>');
  } else {
    html += styleBlock;
  }
  fs.writeFileSync(rel, html, 'utf8');
  console.log('Applied OIP top-1 background to:', rel, '->', bgUrl);
}
