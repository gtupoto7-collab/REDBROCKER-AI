const fs = require('fs');

// 1. V public/index.html: mahame tezhkite dolni blokove (abonamenti, monitoring, donate, admin tablica)
// i ostavyame samo TOP 100 VIP sekciya pod glavniya blok
const idxPath = 'public/index.html';
if (fs.existsSync(idxPath)) {
  let idx = fs.readFileSync(idxPath, 'utf8');

  // Premahvane na blokove po id/text markeri ako gi ima v HTML
  const dropPatterns = [
    /<section[^>]*id="(?:abonamenti|monitoring|donate|adminDonations|rbAdminDonations)Panel"[^>]*>[\s\S]*?<\/section>/gi,
    /<div[^>]*id="(?:abonamenti|monitoring|donate|adminDonations|rbAdminDonations)Panel"[^>]*>[\s\S]*?<\/div>/gi
  ];
  for (const re of dropPatterns) idx = idx.replace(re, '');

  if (!idx.includes('id="rbVip100Section"')) {
    const vipBlock = `
<section id="rbVip100Section" style="max-width:1100px;margin:20px auto;padding:14px;border:1px solid #cbd5e1;border-radius:10px;background:#fff;">
  <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:10px;">
    <h2 style="margin:0;">VIP TOP 100 obqvi (glavna stranica)</h2>
    <a class="rb-btn" href="/obyavi">Vsichki obqvi →</a>
  </div>
  <div id="rbVip100Grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px;"></div>
</section>
<script id="rb-vip100-loader">
(function () {
  const grid = document.getElementById('rbVip100Grid');
  if (!grid) return;

  function esc(v) {
    return String(v ?? '').replace(/[&<>"']/g, (m) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));
  }

  function pickImg(it) {
    const c = [it.image, it.imageUrl, it.photo, it.photoUrl, Array.isArray(it.images) ? it.images[0] : null].filter(Boolean);
    const s = String(c[0] || '').trim();
    return /^(https?:\/\/|\/|data:image\/)/i.test(s) ? s : '';
  }

  function readLocal() {
    for (const k of ['rb_listings', 'listings', 'imoti_listings', 'redbrocker_listings']) {
      try {
        const raw = localStorage.getItem(k);
        if (!raw) continue;
        const p = JSON.parse(raw);
        if (Array.isArray(p) && p.length) return p;
      } catch (_) {}
    }
    return [];
  }

  async function renderVip100() {
    let items = [];
    try {
      const r = await fetch('/api/listings', { cache: 'no-store' });
      if (r.ok) {
        const d = await r.json();
        items = Array.isArray(d) ? d : (d.listings || d.items || d.data || []);
      }
    } catch (_) {}
    if (!items.length) items = readLocal();

    const vip = items
      .filter((x) => Boolean(x && (x.vip || x.isVip || x.tier === 'vip' || x.plan === 'vip')))
      .slice(0, 100);
    const list = vip.length ? vip : items.slice(0, 100);

    if (!list.length) {
      grid.innerHTML = '<p style="color:#64748b;">Nqma VIP obqvi oshte. Ostanalite obqvi sa v <a href="/obyavi">Obyavi</a>.</p>';
      return;
    }

    grid.innerHTML = list.map((it) => {
      const img = pickImg(it);
      const title = esc(it.title || it.name || it.description || 'VIP Obqva');
      const meta = [it.city, it.type, it.price ? it.price + ' EUR' : ''].filter(Boolean).map(esc).join(' • ');
      return `
        <article style="border:1px solid #e2e8f0;border-radius:8px;padding:10px;background:#fff;">
          ${img ? `<img src="${esc(img)}" alt="${title}" loading="lazy" style="width:100%;height:160px;object-fit:cover;border-radius:6px;margin-bottom:8px;display:block;" />` : ''}
          <div style="font-size:11px;font-weight:700;color:#991b1b;margin-bottom:4px;">VIP TOP 100</div>
          <h3 style="margin:0 0 4px;font-size:15px;">${title}</h3>
          <p style="margin:0;color:#475569;font-size:13px;">${meta}</p>
        </article>
      `;
    }).join('');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderVip100);
  } else {
    renderVip100();
  }
})();
</script>`;
    idx = idx.includes('</body>') ? idx.replace('</body>', vipBlock + '\n</body>') : idx + vipBlock;
  }

  fs.writeFileSync(idxPath, idx, 'utf8');
  console.log('OK: Updated public/index.html with VIP TOP 100 section');
}

// 2. V public/obyavi.html: qsen mark za vsichki obqvi (izklyuchva purvite 100 VIP ako ima poveche ot 100, ili pokazva vsichki s filtr)
const obyaviPath = 'public/obyavi.html';
if (fs.existsSync(obyaviPath)) {
  let ob = fs.readFileSync(obyaviPath, 'utf8');
  if (!ob.includes('rbOnlyNonVip')) {
    ob = ob.replace(
      '<button type="button" id="rbReloadListings" class="rb-btn rb-btn-primary">Obnovi</button>',
      '<button type="button" id="rbReloadListings" class="rb-btn rb-btn-primary">Obnovi</button>\n      <label style="display:inline-flex;align-items:center;gap:6px;font-size:13px;"><input type="checkbox" id="rbOnlyNonVip" /> Samo ostanalite (bez VIP TOP 100)</label>'
    );
    ob = ob.replace(
      'const filtered = q',
      `const onlyNonVip = Boolean(document.getElementById('rbOnlyNonVip')?.checked);
        const baseList = onlyNonVip ? items.filter((x) => !(x && (x.vip || x.isVip || x.tier === 'vip' || x.plan === 'vip'))) : items;
        const filtered = q`
    );
    ob = ob.replace(
      'items.filter((x) => JSON.stringify(x).toLowerCase().includes(q))',
      'baseList.filter((x) => JSON.stringify(x).toLowerCase().includes(q))'
    );
    ob = ob.replace(
      "inp.addEventListener('input', load);",
      "inp.addEventListener('input', load);\n      document.getElementById('rbOnlyNonVip')?.addEventListener('change', load);"
    );
    fs.writeFileSync(obyaviPath, ob, 'utf8');
    console.log('OK: Updated public/obyavi.html filter');
  }
}
