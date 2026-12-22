const fs = require('fs');
const path = require('path');

const winDownloads = '/mnt/c/Users';
const candidates = [];

if (fs.existsSync(winDownloads)) {
  for (const user of fs.readdirSync(winDownloads)) {
    const dir = path.join(winDownloads, user, 'Downloads');
    if (fs.existsSync(dir)) candidates.push(dir);
  }
}
const homeDownloads = path.join(process.env.HOME || '', 'Downloads');
if (fs.existsSync(homeDownloads)) candidates.push(homeDownloads);

function findFile(num) {
  const exts = ['.jpg', '.jpeg', '.png', '.webp'];
  const names = [
    `${num}`, `vip-${num}`, `vip${num}`, `pro-${num}`, `pro${num}`,
    `download (${num})`, `image (${num})`, `100000${num}`, `img_${num}`
  ];
  for (const dir of candidates) {
    const files = fs.readdirSync(dir);
    for (const f of files) {
      const lower = f.toLowerCase();
      const ext = path.extname(lower);
      if (!exts.includes(ext)) continue;
      const base = lower.slice(0, -ext.length);
      if (
        base === String(num) ||
        base.endsWith(`-${num}`) ||
        base.endsWith(`_${num}`) ||
        base.endsWith(`(${num})`) ||
        names.includes(base)
      ) {
        return path.join(dir, f);
      }
    }
  }
  return null;
}

const targets = ['public/index.html', 'public/index-pro.html'];
const copied = [];

for (let i = 1; i <= 4; i++) {
  const src = findFile(i);
  const dest = path.join('public', 'assets', `vip-dl-${i}.jpg`);
  if (src) {
    fs.copyFileSync(src, dest);
    copied.push({ i, src, dest: `/assets/vip-dl-${i}.jpg` });
    console.log(`Copied VIP ${i}: ${src} -> ${dest}`);
  } else {
    console.log(`Not found in Downloads for slot ${i} (keeping existing /assets fallback)`);
  }
}

const fallbackImgs = [
  '/assets/vip-dl-1.jpg',
  '/assets/vip-dl-2.jpg',
  '/assets/vip-dl-3.jpg',
  '/assets/vip-dl-4.jpg'
];

for (const rel of targets) {
  if (!fs.existsSync(rel)) continue;
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(rel, path.join('backups', 'vip-downloads', `${path.basename(rel)}-${stamp}.html`));

  let html = fs.readFileSync(rel, 'utf8');
  html = html.replace(/<style[^>]*id=["']rb-vip-dl-css["'][^>]*>[\s\S]*?<\/style>\s*/gi, '');
  html = html.replace(/<script[^>]*id=["']rb-vip-dl-js["'][^>]*>[\s\S]*?<\/script>\s*/gi, '');

  const vipCss = `<style id="rb-vip-dl-css">
  #rb4VipCards .rb4-vip-card img,
  .rb-vip-strip img,
  .rb-vip-ribbon img {
    width: 100%;
    height: 138px;
    object-fit: cover;
    display: block;
  }
</style>`;

  const vipJs = `<script id="rb-vip-dl-js">
(function () {
  var imgs = ${JSON.stringify(fallbackImgs)};
  function applyVipDl() {
    var cards = document.querySelectorAll('#rb4VipCards .rb4-vip-card img, [data-rb-vip-slot] img, .rb-vip-card img');
    cards.forEach(function (img, idx) {
      var target = imgs[idx % imgs.length];
      if (!img.dataset.rbDlApplied) {
        img.dataset.rbDlApplied = '1';
        img.onerror = function () {
          if (img.src.indexOf('/assets/vip-villa.jpg') === -1) {
            img.src = '/assets/vip-villa.jpg';
          }
        };
        img.src = target;
      }
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyVipDl);
  } else {
    applyVipDl();
  }
  setTimeout(applyVipDl, 500);
})();
</script>`;

  html = html.includes('</head>') ? html.replace('</head>', `${vipCss}\n</head>`) : `${vipCss}\n${html}`;
  html = html.includes('</body>') ? html.replace('</body>', `${vipJs}\n</body>`) : `${html}\n${vipJs}`;

  fs.writeFileSync(rel, html, 'utf8');
  console.log('Updated VIP ribbon images in:', rel);
}
