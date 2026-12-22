const fs = require('fs');
const path = require('path');

const backupDir = path.join('backups', 'regular-media');
fs.mkdirSync(backupDir, { recursive: true });

const targets = ['public/index.html', 'public/obyavi.html', 'public/obyavi/index.html'];

const styleBlock = `
<style id="rb-regular-media-css">
  .rb-media-card {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 14px;
    border-radius: 16px;
    background: linear-gradient(160deg, #151b2c, #090d18);
    border: 1px solid rgba(255, 211, 107, 0.35);
    color: #f8f9fc;
  }
  .rb-media-card img.rb-listing-photo {
    width: 100%;
    height: 170px;
    object-fit: cover;
    border-radius: 12px;
    display: block;
    border: 1px solid rgba(255, 255, 255, 0.14);
  }
  .rb-video-frame {
    position: relative;
    width: 100%;
    aspect-ratio: 16 / 9;
    border-radius: 12px;
    overflow: hidden;
    background: #06080e;
    border: 1px solid rgba(255, 23, 56, 0.45);
  }
  .rb-video-frame iframe,
  .rb-video-frame video {
    width: 100%;
    height: 100%;
    border: 0;
    display: block;
  }
  .rb-media-actions {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    margin-top: auto;
  }
  .rb-media-actions a {
    text-decoration: none;
    padding: 6px 10px;
    border-radius: 9px;
    font-size: 12px;
    font-weight: 700;
    background: #1c2438;
    color: #f8f9fc;
    border: 1px solid rgba(255, 255, 255, 0.22);
  }
</style>
`;

const rendererScript = `
<script id="rb-regular-media-renderer">
(function () {
  function esc(v) {
    return String(v || '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function extractYouTubeId(url) {
    const s = String(url || '').trim();
    const m = s.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
    return m ? m[1] : '';
  }

  function collectUrls(item) {
    const out = [];
    const pushVal = (v) => {
      if (!v) return;
      if (Array.isArray(v)) v.forEach(pushVal);
      else String(v).split(/[\s,]+/).forEach((part) => {
        const t = part.trim();
        if (/^https?:\/\//i.test(t) || t.startsWith('/')) out.push(t);
      });
    };
    pushVal(item.links);
    pushVal(item.socialLinks);
    pushVal(item.link1);
    pushVal(item.link2);
    pushVal(item.link3);
    pushVal(item.videoUrl);
    return Array.from(new Set(out));
  }

  function renderRegularCard(item) {
    const title = esc(item.title || item.name || 'Obiknovena obyava');
    const city = esc(item.city || '');
    const kind = esc(item.type || item.kind || '');
    const price = item.price ? esc(item.price) + ' EUR' : '';
    const sqm = item.sqm ? esc(item.sqm) + ' kv.m' : '';
    const phone = esc(item.phone || '');
    const loc = esc(item.location || item.address || '');

    const photo = item.photoUrl || item.imageUrl || item.image || (Array.isArray(item.photos) && item.photos[0]) || '';
    const urls = collectUrls(item);

    let videoHtml = '';
    const ytId = urls.map(extractYouTubeId).find(Boolean);
    const mp4Url = urls.find((u) => /\.(mp4|webm|ogg)(\?|$)/i.test(u));

    if (ytId) {
      videoHtml = '<div class="rb-video-frame"><iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(ytId) + '" title="' + title + '" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>';
    } else if (mp4Url) {
      videoHtml = '<div class="rb-video-frame"><video src="' + esc(mp4Url) + '" controls preload="metadata"></video></div>';
    }

    const photoHtml = photo
      ? '<img class="rb-listing-photo" src="' + esc(photo) + '" alt="' + title + '" loading="lazy" onerror="this.style.display=\\'none\\'">'
      : '';

    const metaLine = [city, kind, price, sqm].filter(Boolean).join(' • ');
    const phoneClean = phone.replace(/[^+\d]/g, '');

    const linksHtml = urls.slice(0, 3).map((u, i) =>
      '<a href="' + esc(u) + '" target="_blank" rel="noopener">Link ' + (i + 1) + '</a>'
    ).join('');

    return (
      '<article class="rb-media-card">' +
        photoHtml +
        videoHtml +
        '<div><strong>' + title + '</strong></div>' +
        (metaLine ? '<div style="color:#aab1c2;font-size:13px;">' + metaLine + '</div>' : '') +
        (loc ? '<div style="color:#ffd36b;font-size:12px;">' + loc + '</div>' : '') +
        (phone ? '<div style="font-size:13px;">Tel: ' + phone + '</div>' : '') +
        '<div class="rb-media-actions">' +
          (phoneClean ? '<a href="tel:' + esc(phoneClean) + '">Obadi se</a>' : '') +
          (phoneClean ? '<a href="https://t.me/+' + esc(phoneClean.replace(/^\+/, '')) + '" target="_blank" rel="noopener">Telegram</a>' : '') +
          (phoneClean ? '<a href="viber://chat?number=' + esc(encodeURIComponent(phoneClean)) + '">Viber</a>' : '') +
          linksHtml +
        '</div>' +
      '</article>'
    );
  }

  async function hydrateRegularFeed() {
    const feed = document.getElementById('rbFreeListingsFeed') || document.getElementById('listingsFeed');
    if (!feed) return;
    try {
      const res = await fetch('/api/listings', { credentials: 'include' });
      if (!res.ok) return;
      const data = await res.json();
      const all = Array.isArray(data.internal) ? data.internal : (Array.isArray(data.listings) ? data.listings : []);
      const regular = all.filter((x) => !x.isVip && !x.vip);
      if (!regular.length) return;
      feed.innerHTML = regular.map(renderRegularCard).join('');
    } catch (_) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', hydrateRegularFeed);
  } else {
    hydrateRegularFeed();
  }
  window.addEventListener('rb:listings-updated', hydrateRegularFeed);
})();
</script>
`;

for (const rel of targets) {
  if (!fs.existsSync(rel)) continue;
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(rel, path.join(backupDir, `${path.basename(rel)}-${stamp}.html`));

  let html = fs.readFileSync(rel, 'utf8');
  if (!html.includes('rb-regular-media-css') && html.includes('</head>')) {
    html = html.replace('</head>', styleBlock + '\n</head>');
  }
  if (!html.includes('rb-regular-media-renderer') && html.includes('</body>')) {
    html = html.replace('</body>', rendererScript + '\n</body>');
  }
  fs.writeFileSync(rel, html, 'utf8');
  console.log('Updated:', rel);
}
