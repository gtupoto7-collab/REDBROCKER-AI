const fs = require('fs');
const path = require('path');

const backupDir = path.join('backups', 'vip-obyavi');
fs.mkdirSync(backupDir, { recursive: true });

const candidates = [
  'public/obyavi.html',
  'public/obyavi/index.html',
  'public/index.html'
];

const block = `
<style id="rb-vip-obyavi-css">
  #rbVipShowcaseBox {
    margin: 16px 0 22px;
    padding: 18px;
    border-radius: 18px;
    background: linear-gradient(160deg, rgba(20, 24, 38, 0.96), rgba(9, 12, 20, 0.98));
    border: 1px solid rgba(255, 211, 107, 0.55);
  }
  .rb-vip-demo-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 14px;
    margin-top: 12px;
  }
  .rb-vip-demo-card {
    border-radius: 15px;
    overflow: hidden;
    background: #0f1422;
    border: 1px solid rgba(255, 211, 107, 0.45);
  }
  .rb-vip-demo-card img {
    width: 100%;
    height: 155px;
    object-fit: cover;
    display: block;
  }
  .rb-vip-demo-body {
    padding: 10px 12px;
    font-size: 13px;
  }
  .rb-vip-badge-inline {
    display: inline-block;
    padding: 2px 8px;
    border-radius: 6px;
    background: linear-gradient(135deg, #ffe69a, #b98728);
    color: #1b1204;
    font-weight: 900;
    font-size: 11px;
    margin-bottom: 6px;
  }
  #rbAgencyFreeUploadBox {
    margin-top: 18px;
    padding: 16px;
    border-radius: 16px;
    background: rgba(11, 15, 26, 0.95);
    border: 1px solid rgba(255, 23, 56, 0.5);
  }
  .rb-upload-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
    gap: 10px;
    margin-top: 10px;
  }
  .rb-preview-row {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
    margin-top: 10px;
  }
  .rb-preview-row img {
    width: 96px;
    height: 72px;
    object-fit: cover;
    border-radius: 10px;
    border: 1px solid rgba(255, 211, 107, 0.5);
  }
  @media (max-width: 1024px) {
    .rb-vip-demo-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @media (max-width: 600px) {
    .rb-vip-demo-grid { grid-template-columns: 1fr; }
  }
</style>

<script id="rb-vip-obyavi-script">
(function () {
  const isVipPage = /obyavi/i.test(location.pathname) && new URLSearchParams(location.search).get('vip') === '1';
  if (!isVipPage) return;

  const SAMPLES = [
    { title: 'Luksozna kushta — Boyana', city: 'Sofia, Boyana • 320 kv.m', price: '760 000 €', img: '/assets/vip-villa.jpg' },
    { title: 'Premium apartament', city: 'Sofia, Lozenec • 180 kv.m', price: '420 000 €', img: '/assets/vip-apartment.jpg' },
    { title: 'Novo stroitelstvo', city: 'Sofia, Mladost 4 • 98 kv.m', price: '210 000 €', img: '/assets/bg-1.jpg' },
    { title: 'Investicionen imot', city: 'Sofia, Centur • 450 kv.m', price: '1 250 000 €', img: '/assets/vip-office.jpg' }
  ];

  function mountVipHub() {
    if (document.getElementById('rbVipShowcaseBox')) return;
    const host = document.querySelector('main') || document.body;
    const box = document.createElement('section');
    box.id = 'rbVipShowcaseBox';
    box.innerHTML = \`
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
        <div>
          <h2 style="margin:0;color:#ffd36b;">VIP Obyavi — Primerni proekti i agencii</h2>
          <div style="color:#aab1c2;font-size:13px;">Registrirani potrebiteli i brokerski agencii mogat da publikuvat do 3 FREE VIP snimki.</div>
        </div>
        <a class="rb-btn" href="/registraciya">Vhod / Registraciya</a>
      </div>

      <div class="rb-vip-demo-grid" id="rbVipSamplesGrid">
        \${SAMPLES.map((s) => \`
          <article class="rb-vip-demo-card">
            <img src="\${s.img}" alt="\${s.title}" onerror="this.src='/assets/hero-villa.jpg'">
            <div class="rb-vip-demo-body">
              <span class="rb-vip-badge-inline">VIP</span>
              <div><strong>\${s.title}</strong></div>
              <div style="color:#aab1c2;">\${s.city}</div>
              <div style="color:#ffd36b;font-weight:900;">\${s.price}</div>
            </div>
          </article>
        \`).join('')}
      </div>

      <form id="rbAgencyFreeUploadBox" enctype="multipart/form-data">
        <strong style="color:#fff;">Publikuvane na brokerska agenciya (do 3 FREE VIP snimki)</strong>
        <div class="rb-upload-grid">
          <input name="title" type="text" placeholder="Zaglavie na imota" required>
          <input name="city" type="text" placeholder="Grad / kvartal" required>
          <input name="price" type="number" placeholder="Cena EUR" required>
          <input id="rbVipPhotosInput" name="photos" type="file" accept="image/*" multiple required>
        </div>
        <div class="rb-preview-row" id="rbVipPreviewRow"></div>
        <div style="margin-top:12px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
          <button type="submit" class="rb-btn rb-btn-primary">Publikuvay 3 FREE VIP snimki</button>
          <span id="rbVipUploadStatus" style="font-size:13px;color:#ffd36b;"></span>
        </div>
      </form>
    \`;
    host.prepend(box);

    const fileInp = document.getElementById('rbVipPhotosInput');
    const prevRow = document.getElementById('rbVipPreviewRow');
    const statusEl = document.getElementById('rbVipUploadStatus');
    const form = document.getElementById('rbAgencyFreeUploadBox');

    fileInp.addEventListener('change', () => {
      prevRow.innerHTML = '';
      const files = Array.from(fileInp.files || []);
      if (files.length > 3) {
        statusEl.textContent = 'Maksimum 3 FREE snimki na publikaciya — vzeti sa purvite 3.';
      } else {
        statusEl.textContent = 'Izbrani snimki: ' + files.length + ' / 3';
      }
      files.slice(0, 3).forEach((f) => {
        const img = document.createElement('img');
        img.src = URL.createObjectURL(f);
        prevRow.appendChild(img);
      });
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const files = Array.from(fileInp.files || []).slice(0, 3);
      if (!files.length) return;
      const fd = new FormData();
      fd.append('title', form.title.value.trim());
      fd.append('city', form.city.value.trim());
      fd.append('price', form.price.value.trim());
      fd.append('vip', '1');
      fd.append('freePromo', '1');
      files.forEach((f) => fd.append('photos', f));

      statusEl.textContent = 'Izprashtane...';
      try {
        const res = await fetch('/api/listings', { method: 'POST', body: fd, credentials: 'include' });
        if (res.status === 401 || res.status === 403) {
          statusEl.textContent = 'Samo registrirani potrebiteli / agencii mogat da publikuvat. Vlez prez /registraciya.';
          return;
        }
        if (!res.ok) {
          statusEl.textContent = 'Greshka pri publikuvane (' + res.status + ').';
          return;
        }
        statusEl.textContent = 'Uspeshno publikuvano (VIP FREE)!';
        form.reset();
        prevRow.innerHTML = '';
      } catch (_) {
        statusEl.textContent = 'Mrejova greshka pri svurzvaneto sus survura.';
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountVipHub);
  } else {
    mountVipHub();
  }
})();
</script>
`;

for (const rel of candidates) {
  if (!fs.existsSync(rel)) continue;
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(rel, path.join(backupDir, `${path.basename(rel)}-${stamp}.html`));
  let html = fs.readFileSync(rel, 'utf8');
  if (!html.includes('rb-vip-obyavi-script') && html.includes('</body>')) {
    html = html.replace('</body>', block + '\n</body>');
    fs.writeFileSync(rel, html, 'utf8');
    console.log('Patched:', rel);
  }
}
