const fs = require('fs');
const path = require('path');

const htmlFiles = [
  'public/index.html',
  'public/index-pro.html',
  'public/obyavi.html',
  'public/registraciya.html'
];

const tuneBlock = `
<style id="rb-top1-tune-css">
  #rbUnifiedTopBar {
    background:
      radial-gradient(circle at 50% 42%, rgba(255, 23, 56, 0.14), rgba(5, 7, 13, 0.78) 74%),
      linear-gradient(180deg, rgba(6, 7, 12, 0.48) 0%, rgba(8, 11, 20, 0.78) 65%, rgba(6, 8, 14, 0.92) 100%),
      url('/assets/oip-top1.png?v=tune1') center 42% / cover no-repeat !important;
    border-color: rgba(255, 23, 56, 0.68) !important;
    box-shadow: 0 22px 54px rgba(0, 0, 0, 0.84), 0 0 34px rgba(255, 23, 56, 0.28) !important;
  }
</style>
`;

for (const rel of htmlFiles) {
  if (!fs.existsSync(rel)) continue;
  let html = fs.readFileSync(rel, 'utf8');
  html = html.replace(/<style id="rb-top1-tune-css">[\s\S]*?<\/style>\s*/gi, '');
  if (html.includes('</body>')) {
    html = html.replace('</body>', tuneBlock + '\n</body>');
    fs.writeFileSync(rel, html, 'utf8');
    console.log('Tuned top1 visual:', rel);
  }
}
