const fs = require('fs');
const path = require('path');

const darkCss = `
/* RB_FORCE_DARK_3D_INDEX */
html, body {
  background: radial-gradient(circle at 12% 10%, rgba(245, 158, 11, 0.22), transparent 40%),
              radial-gradient(circle at 88% 16%, rgba(239, 68, 68, 0.20), transparent 42%),
              radial-gradient(circle at 50% 95%, rgba(56, 189, 248, 0.16), transparent 48%),
              #07090f !important;
  color: #f8fafc !important;
  color-scheme: dark !important;
}
main, .container, .rb-wrap, .rb-shell, section, article, .card, .rb-card, .rb-zone, .rb-box, .rb-panel {
  background: linear-gradient(160deg, rgba(20, 27, 45, 0.95), rgba(9, 13, 22, 0.98)) !important;
  color: #f8fafc !important;
  border-color: rgba(251, 191, 36, 0.34) !important;
}
input, select, textarea {
  background: rgba(7, 11, 20, 0.94) !important;
  color: #f8fafc !important;
  border: 1px solid rgba(148, 163, 184, 0.45) !important;
}
a { color: #fde68a; }
`;

// 1. Добавяме в края на public/styles.css, за да бие предходните правила
const cssPath = path.join('public', 'styles.css');
if (fs.existsSync(cssPath)) {
  let css = fs.readFileSync(cssPath, 'utf8');
  if (!css.includes('RB_FORCE_DARK_3D_INDEX')) {
    css += '\n' + darkCss;
    fs.writeFileSync(cssPath, css, 'utf8');
    console.log('OK: Appended RB_FORCE_DARK_3D_INDEX to public/styles.css');
  }
}

// 2. Добавяме директно <style id="rb-index-dark-override"> в public/index.html
const idxPath = path.join('public', 'index.html');
if (fs.existsSync(idxPath)) {
  let html = fs.readFileSync(idxPath, 'utf8');
  const block = `\n<style id="rb-index-dark-override">\n${darkCss}\n</style>\n`;
  if (!html.includes('id="rb-index-dark-override"')) {
    html = html.includes('</head>') ? html.replace('</head>', block + '</head>') : block + html;
  }
  if (!html.includes('id="rbMultiNav"')) {
    html = html.replace(/<body([^>]*)>/i, '<body$1>\n  <div id="rbMultiNav"></div>');
  }
  if (!html.includes('/rb-pages.js')) {
    html = html.replace(/<\/body>/i, '  <script src="/rb-pages.js"></script>\n</body>');
  }
  fs.writeFileSync(idxPath, html, 'utf8');
  console.log('OK: Updated public/index.html with dark 3D override and #rbMultiNav');
}
