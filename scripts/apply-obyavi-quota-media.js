const fs = require('fs');

// 1. public/obyavi.html: forma za kachvane (3 FREE / abonament + snimki + videa) i sekciya nai-dolu
const obPath = 'public/obyavi.html';
if (fs.existsSync(obPath)) {
  let ob = fs.readFileSync(obPath, 'utf8');

  if (!ob.includes('id="rbObyaviUploadBox"')) {
    const uploadBox = [
      '<section id="rbObyaviUploadBox" style="max-width:1100px;margin:16px auto;padding:14px;border:1px solid #cbd5e1;border-radius:10px;background:#fff;">',
      '  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">',
      '    <h2 style="margin:0;">Kachvane na obyava (3 FREE / spored abonament)</h2>',
      '    <span id="rbObyaviQuotaInfo" style="font-size:13px;color:#475569;">Kvota: proverka...</span>',
      '  </div>',
      '  <form id="rbObyaviForm" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px;margin-top:10px;">',
      '    <input name="title" placeholder="Zaglavie" required />',
      '    <input name="city" placeholder="Grad" value="Sofia" required />',
      '    <select name="type"><option value="prodajba">prodajba</option><option value="naem">naem</option></select>',
      '    <input name="price" type="number" placeholder="Cena EUR" required />',
      '    <input name="sqm" type="number" placeholder="Kv.m" required />',
      '    <input name="phone" placeholder="Telefon" required />',
      '    <input name="photos" type="file" accept="image/*" multiple />',
      '    <input name="videos" type="file" accept="video/*" multiple />',
      '    <input name="videoUrl" placeholder="Video URL (mp4 / YouTube)" />',
      '    <label style="display:inline-flex;align-items:center;gap:6px;font-size:13px;"><input type="checkbox" name="vip" /> VIP obyava</label>',
      '    <button type="submit" class="rb-btn rb-btn-primary">Kachi obyava</button>',
      '  </form>',
      '  <p id="rbObyaviFormMsg" style="margin:8px 0 0;font-size:13px;"></p>',
      '</section>'
    ].join('\n');

    ob = ob.includes('</main>')
      ? ob.replace('</main>', uploadBox + '\n</main>')
      : ob + uploadBox;
  }

  if (!ob.includes('id="rbBottomMediaListings"')) {
    const bottomMedia = [
      '<section id="rbBottomMediaListings" style="max-width:1100px;margin:24px auto 40px;padding:16px;border:2px solid #0f172a;border-radius:12px;background:#fff;">',
      '  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;">',
      '    <h2 style="margin:0;">Obyavi sus snimki i videa (nai-dolu)</h2>',
      '    <button type="button" class="rb-btn" onclick="rbRenderBottomMedia()">Obnovi media</button>',
      '  </div>',
      '  <div id="rbBottomMediaGrid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:12px;"></div>',
      '</section>',
      '<script id="rb-obyavi-quota-media-js">',
      '(function () {',
      '  function esc(v) { return String(v ?? "").replace(/[&<>"\x27]/g, m => ({"&":"&amp;","<":"&lt;",">":"&gt;","\\"":"&quot;","\x27":"&#39;"}[m])); }',
      '  function ytEmbed(url) {',
      '    const m = String(url || "").match(/(?:youtu\\.be\\/|v=)([A-Za-z0-9_-]{6,})/);',
      '    return m ? "https://www.youtube.com/embed/" + m[1] : "";',
      '  }',
      '  async function loadQuota() {',
      '    const el = document.getElementById("rbObyaviQuotaInfo");',
      '    if (!el) return;',
      '    try {',
      '      const r = await fetch("/api/subscriptions/quota", { credentials: "include", cache: "no-store" });',
      '      if (!r.ok) return;',
      '      const q = await r.json();',
      '      el.textContent = "Plan: " + (q.quota?.plan || "free_promo") + " • Tvoite: " + (q.ownerCount ?? 0) + " / " + (q.quota?.maxListings ?? 3) + " • Pool: " + (q.totalPromoCount ?? 0) + "/1000";',
      '    } catch (_) {}',
      '  }',
      '  window.rbRenderBottomMedia = async function () {',
      '    const grid = document.getElementById("rbBottomMediaGrid");',
      '    if (!grid) return;',
      '    let items = [];',
      '    try {',
      '      const r = await fetch("/api/listings", { cache: "no-store" });',
      '      if (r.ok) { const d = await r.json(); items = Array.isArray(d) ? d : (d.listings || d.items || d.data || []); }',
      '    } catch (_) {}',
      '    if (!items.length) { grid.innerHTML = "<p style=\\"color:#64748b;\\">Nqma obyavi sus snimki ili videa.</p>"; return; }',
      '    grid.innerHTML = items.map(it => {',
      '      const imgs = Array.isArray(it.images) ? it.images : [it.image, it.photo].filter(Boolean);',
      '      const vids = Array.isArray(it.videos) ? it.videos : [it.video, it.videoUrl].filter(Boolean);',
      '      const imgHtml = imgs.slice(0, 3).map(u => `<img src="${esc(u)}" alt="${esc(it.title||"Imot")}" loading="lazy" style="width:100%;height:150px;object-fit:cover;border-radius:6px;margin-bottom:6px;display:block;" />`).join("");',
      '      const vidHtml = vids.slice(0, 2).map(u => {',
      '        const emb = ytEmbed(u);',
      '        if (emb) return `<iframe src="${esc(emb)}" style="width:100%;height:170px;border:0;border-radius:6px;margin-bottom:6px;" allowfullscreen loading="lazy"></iframe>`;',
      '        return `<video src="${esc(u)}" controls preload="metadata" style="width:100%;height:170px;border-radius:6px;margin-bottom:6px;background:#000;"></video>`;',
      '      }).join("");',
      '      const mapUrl = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(it.location || it.city || it.title || "Bulgaria");',
      '      return `<article style="border:1px solid #cbd5e1;border-radius:10px;padding:10px;background:#f8fafc;">${imgHtml}${vidHtml}<strong>${esc(it.title||"Imot")}</strong><div style="font-size:13px;color:#475569;margin:4px 0;">${esc(it.city||"")} • ${esc(it.price||"")} EUR • Plan: ${esc(it.plan||"FREE")}</div><a class="rb-btn" href="${mapUrl}" target="_blank" rel="noopener noreferrer">Otvori karta</a></article>`;',
      '    }).join("");',
      '  };',
      '  const form = document.getElementById("rbObyaviForm");',
      '  if (form) form.addEventListener("submit", async (e) => {',
      '    e.preventDefault();',
      '    const msg = document.getElementById("rbObyaviFormMsg");',
      '    const fd = new FormData(form);',
      '    const r = await fetch("/api/listings", { method: "POST", credentials: "include", body: fd });',
      '    const d = await r.json().catch(() => ({}));',
      '    if (r.status === 402) { msg.innerHTML = "Limitqt e izcherpan. <a href=\\"/abonamenti\\">Aktivira abonament</a>"; return; }',
      '    msg.textContent = r.ok ? "Obyavata e kachena." : (d.error || "Greshka pri kachvane.");',
      '    if (r.ok) { form.reset(); loadQuota(); rbRenderBottomMedia(); }',
      '  });',
      '  loadQuota();',
      '  rbRenderBottomMedia();',
      '})();',
      '</script>'
    ].join('\n');

    ob = ob.includes('</body>') ? ob.replace('</body>', bottomMedia + '\n</body>') : ob + bottomMedia;
  }

  fs.writeFileSync(obPath, ob, 'utf8');
  console.log('OK: Added quota upload form and bottom photo/video gallery to public/obyavi.html');
}

// 2. server.js: plan limits (3 EUR / 6 EUR / 8 EUR) v rbGetSubscriptionQuota
const srvPath = 'server.js';
if (fs.existsSync(srvPath)) {
  let srv = fs.readFileSync(srvPath, 'utf8');
  if (!srv.includes('RB_PLAN_PRICES_EUR')) {
    const cfg = '\nconst RB_PLAN_PRICES_EUR = { standard: 3, monitoring: 6, vip: 8 };\n';
    srv = srv.includes('const RB_PROMO_CAP')
      ? srv.replace('const RB_PROMO_CAP', cfg + 'const RB_PROMO_CAP')
      : cfg + srv;
    fs.writeFileSync(srvPath, srv, 'utf8');
    console.log('OK: Added RB_PLAN_PRICES_EUR (3/6/8 EUR) to server.js');
  }
}
