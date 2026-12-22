const fs = require('fs');
const path = require('path');

const META_TAG = '<meta name="google-site-verification" content="MpHJEvsVTvnw45xiJBY48ZixwJ_sekRZSJWCOLtk5WA" />';
const FILE_TOKEN = '9_248a4CZyyTC1rMMH40Bd3-DKeS7PiWHn6MCZu4dzc';
const FILE_NAME = `google${FILE_TOKEN}.html`;

// 1. HTML файл за верификация в корена на public/
fs.writeFileSync(
  path.join('public', FILE_NAME),
  `google-site-verification: ${FILE_NAME}\n`,
  'utf8'
);

// 2. Meta таг в <head> на public/index.html
const indexPath = path.join('public', 'index.html');
if (fs.existsSync(indexPath)) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(indexPath, path.join('backups', 'gsc-verify', `index-${stamp}.html`));

  let html = fs.readFileSync(indexPath, 'utf8');
  html = html.replace(/<meta\s+name=["']google-site-verification["'][^>]*>\s*/gi, '');
  html = html.includes('</head>')
    ? html.replace('</head>', `  ${META_TAG}\n</head>`)
    : `${META_TAG}\n${html}`;
  fs.writeFileSync(indexPath, html, 'utf8');
}

console.log('Added', `public/${FILE_NAME}`, 'and meta tag to public/index.html');
