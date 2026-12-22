const fs = require('fs');
const path = require('path');

const dirs = [];
if (fs.existsSync('/mnt/c/Users')) {
  for (const user of fs.readdirSync('/mnt/c/Users')) {
    const d = path.join('/mnt/c/Users', user, 'Downloads');
    if (fs.existsSync(d)) dirs.push(d);
  }
}
const homeDl = path.join(process.env.HOME || '', 'Downloads');
if (fs.existsSync(homeDl)) dirs.push(homeDl);

const exts = ['.jpg', '.jpeg', '.png', '.webp'];
let match = null;

for (const dir of dirs) {
  for (const f of fs.readdirSync(dir)) {
    const lower = f.toLowerCase();
    const ext = path.extname(lower);
    if (!exts.includes(ext)) continue;
    const base = lower.slice(0, -ext.length).replace(/[\s_-]+/g, '');
    if (base === 'oip1' || base.startsWith('oip1')) {
      match = path.join(dir, f);
      break;
    }
  }
  if (match) break;
}

if (!match) {
  console.error('Ne e nameren fail OIP1 v Downloads. Proveri imeto s: ls -la /mnt/c/Users/*/Downloads | grep -i oip');
  process.exit(1);
}

const ext = path.extname(match).toLowerCase() || '.jpg';
const outRel = `/assets/hero-oip1${ext}`;
const outFile = path.join('public', 'assets', `hero-oip1${ext}`);
fs.copyFileSync(match, outFile);
console.log(`Copied ${match} -> ${outFile}`);

const targets = ['index.html', 'public/index.html'].filter((f) => fs.existsSync(f));
const heroCss = `<style id="rb-hero-oip1-css">
  .hero{
    background:
      linear-gradient(90deg,rgba(5,8,15,.92),rgba(5,8,15,.45)),
      linear-gradient(0deg,#080b12,transparent 35%),
      url('${outRel}') center/cover !important;
  }
</style>`;

for (const rel of targets) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(rel, path.join('backups', 'hero-oip1', `${path.basename(rel)}-${stamp}.html`));

  let html = fs.readFileSync(rel, 'utf8');
  html = html.replace(/<style[^>]*id=["']rb-hero-oip1-css["'][^>]*>[\s\S]*?<\/style>\s*/gi, '');
  html = html.includes('</head>')
    ? html.replace('</head>', `${heroCss}\n</head>`)
    : `${heroCss}\n${html}`;
  fs.writeFileSync(rel, html, 'utf8');
  console.log('Updated hero image in', rel);
}
