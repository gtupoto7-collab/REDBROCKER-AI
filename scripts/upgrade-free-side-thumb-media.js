const fs = require('fs');
const path = require('path');

const targets = [
  'public/index.html',
  'public/obyavi.html',
  'public/obyavi/index.html'
];

const cssBlock = `
<style id="rb-free-side-thumb-css">
  .rb-free-side-card {
    display: grid;
    grid-template-columns: 112px minmax(0, 1fr);
    gap: 12px;
    align-items: start;
    padding: 12px;
    border-radius: 15px;
    background: linear-gradient(155deg, rgba(21, 27, 44, 0.96), rgba(9, 13, 24, 0.98));
    border: 1px solid rgba(255, 211, 107, 0.34);
    color: #f8f9fc;
  }
  .rb-free-side-thumb {
    width: 112px;
    height: 92px;
    border-radius: 11px;
    overflow: hidden;
    border: 1px solid rgba(255, 23, 56, 0.45);
    background: #070a12;
    flex-shrink: 0;
  }
  .rb-free-side-thumb img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
  .rb-free-side-body {
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .rb-free-side-title {
    font-weight: 800;
    font-size: 14px;
    line-height: 1.25;
  }
  .rb-free-side-meta {
    font-size: 12px;
    color: #b4bccd;
  }
  .rb-free-side-video {
    margin-top: 4px;
    width: 100%;
    max-width: 280px;
    aspect-ratio: 16 / 9;
    border-radius: 10px;
    overflow: hidden;
    border: 1px solid rgba(255, 255, 255, 0.14);
    background: #05070d;
  }
  .rb-free-side-video iframe,
  .rb-free-side-video video {
    width: 100%;
    height: 100%;
    border: 0;
    display: block;
  }
  .rb-free-side-links {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
    margin-top: 2px;
  }
  .rb-free-side-links a {
    font-size: 11px;
    font-weight: 700;
    text-decoration: none;
    padding: 4px 8px;
    border-radius: 8px;
    color: #f8f9fc;
    background: #1a2236;
    border: 1px solid rgba(255, 255, 255, 0.18);
  }
  @media (max-width: 560px) {
    .rb-free-side-card {
      grid-template-columns: 88px minmax(0, 1fr);
      gap: 10px;
    }
    .rb-free-side-thumb {
      width: 88px;
      height: 76px;
    }
  }
</style>
`;

const jsBlock = `
<script id="rb-free-side-thumb-js">
(function () {
  const LOCAL_KEY = 'rb_free_local_fallback_v1';

  function esc(v) {
    return String(v || '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function detectPlatform(url) {
    const u = String(url || '').toLowerCase();
    if (u.includes('youtube.com') || u.includes('youtu.be')) return 'YouTube';
    if (u.includes('tiktok.com')) return 'TikTok';
    if (u.includes('facebook.com') || u.includes('fb.watch')) return 'Facebook';
    if (u.includes('instagram.com')) return 'Instagram';
    return 'Link';
  }

  function extractYouTubeId(url) {
    const m = String(url || '').match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
    return m ? m[1] : '';
  }

  function collectUrls(item) {
    const out = [];
    const push = (v) => {
      if (!v) return;
      if (Array.isArray(v)) v.forEach(push);
      else String(v).split(/[\s,]+/).forEach((part) => {
        const t = part.trim();
        if (/^https?:\/\//i.test(t) || t.startsWith('/')) out.push(t);
      });
    };
    push(item.links);
    push(item.link1);
    push(item.link2);
    push(item.link3);
    push(item.videoUrl);
    return Array.from(new Set(out));
  }

  function renderSideCard(item) {
    const title = esc(item.title || 'FREE obyava');
    const city = esc(item.city || '');
    const type = esc(item.type || '');
    const price = item.price ? esc(item.price) + ' EUR' : '';
    const sqm = item.sqm ? esc(item.sqm) + ' kv.m' : '';
    const phone = esc(item.phone || '');
    const loc = esc(item.location || '');

    const photo = item.photoDataUrl || item.photoUrl || item.imageUrl || item.image || '/assets/5-house.png';
    const urls = collectUrls(item);
    const ytId = urls.map(extractYouTubeId).find(Boolean);
    const mp4 = urls.find((u) => /\.(mp4|webm|ogg)(\?|$)/i.test(u));

    let mediaEmbed = '';
    if (ytId) {
      mediaEmbed = '<div class="rb-free-side-video"><iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(ytId) + '" title="' + title + '" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>';
    } else if (mp4) {
      mediaEmbed = '<div class="rb-free-side-video"><video src="' + esc(mp4) + '" controls preload="metadata"></video></div>';
    }

    const socialLinks = urls.slice(0, 4).map((u) =>
      '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(detectPlatform(u)) + '</a>'
    ).join('');

    const meta = [city, type, price, sqm].filter(Boolean).join(' • ');

    return (
      '<article class="rb-free-side-card">' +
        '<div class="rb-free-side-thumb">' +
          '<img src="' + esc(photo) + '" alt="' + title + '" loading="lazy" onerror="this.src=\\'/assets/5-house.png\\'">' +
        '</div>' +
        '<div class="rb-free-side-body">' +
          '<div class="rb-free-side-title">' + title + '</div>' +
          (meta ? '<div class="rb-free-side-meta">' + meta + '</div>' : '') +
          (loc ? '<div class="rb-free-side-meta" style="color:#ffd36b;">' + loc + '</div>' : '') +
          (phone ? '<div class="rb-free-side-meta">Tel: ' + phone + '</div>' : '') +
          mediaEmbed +
          '<div class="rb-free-side-links">' +
            (phone ? '<a href="tel:' + esc(phone.replace(/[^+\d]/g, '')) + '">Obadi se</a>' : '') +
            socialLinks +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  function loadLocalFallback() {
    try { return JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]'); } catch (_) { return []; }
  }

  function saveLocalFallback(entry) {
    const arr = loadLocalFallback();
    arr.unshift(entry);
    localStorage.setItem(LOCAL_KEY, JSON.stringify(arr.slice(0, 20)));
  }

  async function renderAllRegular() {
    const feed = document.getElementById('rbFreeListingsFeed') || document.getElementById('listingsFeed');
    if (!feed) return;

    let remote = [];
    try {
      const res = await fetch('/api/listings', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        const raw = Array.isArray(data.internal) ? data.internal : (Array.isArray(data.listings) ? data.listings : []);
        remote = raw.filter((x) => !x.isVip && !x.vip);
      }
    } catch (_) {}

    const local = loadLocalFallback();
    const combined = [...remote, ...local];
    if (!combined.length) return;
    feed.innerHTML = combined.map(renderSideCard).join('');
  }

  function hookFreeFormFallback() {
    const forms = Array.from(document.querySelectorAll('form'));
    const freeForm = forms.find((f) => /free|obyava|kachvane/i.test(f.id + ' ' + f.textContent) && f.querySelector('input[type="file"]'));
    if (!freeForm || freeForm.dataset.rbSideHooked) return;
    freeForm.dataset.rbSideHooked = '1';

    freeForm.addEventListener('submit', async () => {
      const fileInp = freeForm.querySelector('input[type="file"]');
      const file = fileInp && fileInp.files && fileInp.files[0];
      let photoDataUrl = '';
      if (file && file.size < 1400000) {
        photoDataUrl = await new Promise((resolve) => {
          const r = new FileReader();
          r.onload = () => resolve(String(r.result || ''));
          r.onerror = () => resolve('');
          r.readAsDataURL(file);
        });
      }

      const inputs = Array.from(freeForm.querySelectorAll('input[type="text"], input[type="number"], input[type="url"], select'));
      const links = inputs
        .map((i) => (i.value || '').trim())
        .filter((v) => /^https?:\/\//i.test(v));

      const draft = {
        title: (freeForm.querySelector('[name*="title" i], input[placeholder*="33"], input[type="text"]')?.value || 'FREE obyava').trim(),
        city: (freeForm.querySelector('[name*="city" i], input[value*="Sofia"]')?.value || 'Sofia').trim(),
        type: (freeForm.querySelector('select')?.value || 'naem').trim(),
        price: (freeForm.querySelector('[name*="price" i], input[type="number"]')?.value || '').trim(),
        phone: (freeForm.querySelector('[name*="phone" i], [name*="tel" i]')?.value || '').trim(),
        location: (freeForm.querySelector('[name*="loc" i], [name*="addr" i]')?.value || '').trim(),
        links,
        photoDataUrl
      };

      setTimeout(() => {
        const txt = (freeForm.parentElement?.textContent || '').toLowerCase();
        if (txt.includes('greshka pri kachvane')) {
          saveLocalFallback(draft);
          renderAllRegular();
        }
      }, 900);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { renderAllRegular(); hookFreeFormFallback(); });
  } else {
    renderAllRegular();
    hookFreeFormFallback();
  }
  window.addEventListener('rb:listings-updated', renderAllRegular);
})();
</script>
`;

for (const rel of targets) {
  if (!fs.existsSync(rel)) continue;
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(rel, path.join('backups', 'free-side-thumb', `${path.basename(rel)}-${stamp}.html`));

  let html = fs.readFileSync(rel, 'utf8');
  html = html
    .replace(/<style id="rb-free-side-thumb-css">[\s\S]*?<\/style>\s*/gi, '')
    .replace(/<script id="rb-free-side-thumb-js">[\s\S]*?<\/script>\s*/gi, '');

  if (html.includes('</head>')) html = html.replace('</head>', cssBlock + '\n</head>');
  if (html.includes('</body>')) html = html.replace('</body>', jsBlock + '\n</body>');
  fs.writeFileSync(rel, html, 'utf8');
  console.log('Updated free side-thumb media:', rel);
}
