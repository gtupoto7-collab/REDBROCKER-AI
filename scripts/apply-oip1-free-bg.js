const fs = require('fs');
const path = require('path');

const assetsDir = path.join('public', 'assets');
const candidates = ['oip1-free.jpg', 'oip1-free.jpeg', 'oip1-free.png', 'oip1-free.webp'];
const found = candidates.find((f) => fs.existsSync(path.join(assetsDir, f))) || 'oip1-free.jpg';
const bgUrl = `/assets/${found}?v=oip1free`;

const htmlFiles = [
  'public/index.html',
  'public/index-pro.html',
  'public/obyavi.html'
];

const block = `
<style id="rb-oip1-free-bg-css">
  /* Prehvurlqme fona na vunshniq wrapper (ne vurhu input-ite), za da nqma prechene na teksta */
  #rbFreeUploadCard,
  .rb-free-upload-wrap,
  [data-free-upload-box],
  section:has(input[placeholder*="Dvustaen" i]),
  section:has(button:has-text("Kachi FREE obyava")) {
    position: relative;
    overflow: hidden;
    border-radius: 22px;
  }

  .rb-free-bg-host {
    position: relative !important;
    width: 100%;
    max-width: 1480px;
    margin: 14px auto;
    padding: clamp(12px, 2.2vw, 24px);
    border-radius: 22px;
    overflow: hidden;
    border: 1px solid rgba(255, 23, 56, 0.52);
    box-shadow: 0 20px 54px rgba(0, 0, 0, 0.78), 0 0 28px rgba(255, 23, 56, 0.18);
    background:
      linear-gradient(180deg, rgba(6, 8, 15, 0.80) 0%, rgba(8, 11, 20, 0.88) 55%, rgba(6, 8, 14, 0.94) 100%),
      url('${bgUrl}') center center / cover no-repeat;
  }

  .rb-free-bg-host > * {
    position: relative;
    z-index: 2;
  }

  /* Responsive mreja za Windows, Android, iOS i tableti */
  .rb-free-bg-host form,
  .rb-free-bg-host .rb-free-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12px;
    align-items: end;
  }

  .rb-free-bg-host input,
  .rb-free-bg-host select,
  .rb-free-bg-host textarea {
    width: 100%;
    min-width: 0;
    box-sizing: border-box;
    background: rgba(10, 14, 24, 0.88) !important;
    color: #f8f9fc !important;
    border: 1px solid rgba(255, 255, 255, 0.18) !important;
  }

  @media (max-width: 1024px) {
    .rb-free-bg-host {
      max-width: 98vw;
      padding: 14px;
      border-radius: 18px;
      background-position: center center;
    }
    .rb-free-bg-host form,
    .rb-free-bg-host .rb-free-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media (max-width: 640px) {
    .rb-free-bg-host {
      margin: 10px 8px;
      padding: 12px;
      border-radius: 16px;
      background-size: cover;
    }
    .rb-free-bg-host form,
    .rb-free-bg-host .rb-free-grid {
      grid-template-columns: minmax(0, 1fr);
      gap: 10px;
    }
    .rb-free-bg-host button {
      width: 100%;
    }
  }
</style>

<script id="rb-oip1-free-bg-js">
(function () {
  function attachOip1ToFreeSection() {
    const headings = Array.from(document.querySelectorAll('h1, h2, h3, h4, div, p'));
    const marker = headings.find((el) =>
      el.children.length <= 2 &&
      /bezplatno kachvane na imot|bezplatno kachvane na imot ot potrebitel/i.test((el.textContent || '').trim())
    );
    const form = Array.from(document.querySelectorAll('form')).find((f) =>
      /kachi free obyava|free/i.test(f.textContent || '')
    );

    const host =
      document.getElementById('rbFreeUploadCard') ||
      (marker && marker.closest('section, article, .card, .panel, div')) ||
      (form && form.closest('section, article, .card, .panel, div'));

    if (!host) return;
    host.classList.add('rb-free-bg-host');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', attachOip1ToFreeSection);
  } else {
    attachOip1ToFreeSection();
  }
})();
</script>
`;

for (const rel of htmlFiles) {
  if (!fs.existsSync(rel)) continue;
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(rel, path.join('backups', 'oip1-free', `${path.basename(rel)}-${stamp}.html`));

  let html = fs.readFileSync(rel, 'utf8');
  html = html
    .replace(/<style id="rb-oip1-free-bg-css">[\s\S]*?<\/style>\s*/gi, '')
    .replace(/<script id="rb-oip1-free-bg-js">[\s\S]*?<\/script>\s*/gi, '');

  if (html.includes('</body>')) {
    html = html.replace('</body>', block + '\n</body>');
  } else {
    html += block;
  }
  fs.writeFileSync(rel, html, 'utf8');
  console.log('Applied OIP1 responsive background to FREE upload:', rel, '->', bgUrl);
}
