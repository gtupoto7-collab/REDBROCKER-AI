const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const srcPng = path.join('public', 'assets', '5.png');
const outPng = path.join('public', 'assets', '5-house.png');

if (fs.existsSync(srcPng)) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(srcPng, path.join('backups', 'house-crop', `5-${stamp}.png`));

  // Opit 1: Python PIL crop (izrqzva gornite tabove i vzima centralnata kushta)
  try {
    execFileSync('python3', [
      '-c',
      `
from PIL import Image
im = Image.open("${srcPng}").convert("RGBA")
w, h = im.size
top = int(h * 0.24)
bottom = int(h * 0.86)
left = int(w * 0.14)
right = int(w * 0.82)
crop = im.crop((left, top, right, bottom))
crop.save("${outPng}", optimize=True)
print("PIL cropped:", crop.size)
`
    ], { stdio: 'inherit' });
  } catch (_) {
    // Opit 2: ffmpeg crop ako PIL lipsva
    try {
      execFileSync('ffmpeg', [
        '-y', '-i', srcPng,
        '-vf', 'crop=iw*0.68:ih*0.62:iw*0.14:ih*0.24',
        outPng
      ], { stdio: 'inherit' });
    } catch (_) {
      fs.copyFileSync(srcPng, outPng);
      console.log('Fallback copy 5.png -> 5-house.png');
    }
  }
}

const targets = [
  'public/index.html',
  'public/index-pro.html',
  'public/obyavi.html',
  'public/registraciya.html'
];

const cleanBlock = `
<style id="rb-top1-house-css">
  /* Mahame starite 4D/overlay sloeve, za da nqma zasichane s gornite tabove */
  #rbTop4dStage,
  #rbTop4dRoot,
  #rbTop4dOverlay,
  #rbTop4dBanner,
  #rbUnifiedTopBar::before,
  #rbUnifiedTopBar::after {
    display: none !important;
    content: none !important;
  }

  #rbUnifiedTopBar {
    position: relative;
    max-width: 1560px;
    margin: 8px auto 12px;
    padding: 14px 16px 16px;
    border-radius: 22px;
    overflow: hidden;
    border: 1px solid rgba(255, 23, 56, 0.65);
    box-shadow: 0 20px 52px rgba(0, 0, 0, 0.82), 0 0 32px rgba(255, 23, 56, 0.25);
    background:
      linear-gradient(180deg, rgba(6, 7, 12, 0.42) 0%, rgba(7, 10, 18, 0.72) 60%, rgba(6, 8, 14, 0.88) 100%),
      url('/assets/5-house.png?v=house1') center 45% / cover no-repeat,
      url('/assets/5.png?v=house1') center 55% / cover no-repeat;
  }

  #rbUnifiedTopBar > * {
    position: relative;
    z-index: 2;
  }

  #rbUnifiedTopBar header,
  #rbUnifiedTopBar .rb-topbar {
    background: rgba(8, 11, 20, 0.56) !important;
    backdrop-filter: blur(6px);
    border: 1px solid rgba(255, 255, 255, 0.14) !important;
    border-radius: 16px !important;
  }

  #rbUnifiedTopBar nav,
  #rbUnifiedTopBar .rb-nav {
    margin-top: 8px;
    background: rgba(10, 13, 24, 0.62) !important;
    border: 1px solid rgba(255, 23, 56, 0.36) !important;
    border-radius: 14px !important;
  }

  #rbUnifiedTopBar .rb-search-slot,
  #rbUnifiedTopBar #rbBannerSearchDock {
    margin-top: 8px;
    background: rgba(8, 11, 20, 0.68) !important;
    border: 1px solid rgba(255, 211, 107, 0.32) !important;
    border-radius: 15px !important;
  }
</style>
`;

for (const rel of targets) {
  if (!fs.existsSync(rel)) continue;
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(rel, path.join('backups', 'house-crop', `${path.basename(rel)}-${stamp}.html`));

  let html = fs.readFileSync(rel, 'utf8');
  html = html
    .replace(/<style id="rb-top1-house-css">[\s\S]*?<\/style>\s*/gi, '')
    .replace(/<script id="rb-top-4d-root-js">[\s\S]*?<\/script>\s*/gi, '');

  if (html.includes('</body>')) {
    html = html.replace('</body>', cleanBlock + '\n</body>');
  } else {
    html += cleanBlock;
  }
  fs.writeFileSync(rel, html, 'utf8');
  console.log('Updated top1 house banner:', rel);
}
