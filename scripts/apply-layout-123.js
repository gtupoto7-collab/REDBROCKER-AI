const fs = require('fs');

// 1. public/index.html: chist topbar + vtoro vutreshno menyu + VIP 1000 pod nego
const idxPath = 'public/index.html';
if (fs.existsSync(idxPath)) {
  let idx = fs.readFileSync(idxPath, 'utf8');

  // Premahvane na dolnite blokove (abonamenti/monitoring/donate/admin) ot glavniya ekran
  idx = idx
    .replace(/<section[^>]*id="(?:abonamenti|monitoring|donate|adminDonations|rbAdminDonations)Panel"[^>]*>[\s\S]*?<\/section>/gi, '')
    .replace(/<div[^>]*id="(?:abonamenti|monitoring|donate|adminDonations|rbAdminDonations)Panel"[^>]*>[\s\S]*?<\/div>/gi, '');

  // Vtoro vutreshno menyu (Publikuvane / Tursene / FREE) + edin buton v Zona 1 kum /obyavi
  if (!idx.includes('id="rbInnerMenu123"')) {
    const innerMenu = [
      '<nav id="rbInnerMenu123" style="max-width:1100px;margin:10px auto 0;padding:8px 12px;border:1px solid #cbd5e1;border-radius:10px;background:#fff;display:flex;gap:8px;flex-wrap:wrap;align-items:center;">',
      '  <a class="rb-btn rb-btn-primary" href="/obyavi">Obyavi & VIP (1)</a>',
      '  <button type="button" class="rb-btn" onclick="document.getElementById(\x27freeForm\x27)?.scrollIntoView({behavior:\x27smooth\x27})">Publikuvane</button>',
      '  <button type="button" class="rb-btn" onclick="document.getElementById(\x27rbQuickSearchInput\x27)?.focus()">Tursene</button>',
      '  <button type="button" class="rb-btn rb-btn-soft" onclick="document.getElementById(\x27freeForm\x27)?.scrollIntoView({behavior:\x27smooth\x27})">FREE</button>',
      '</nav>'
    ].join('\n');
    idx = idx.includes('</header>') ? idx.replace('</header>', '</header>\n' + innerMenu) : innerMenu + '\n' + idx;
  }

  // Uverenost che VIP 1000 stoi pod glavniya blok
  if (!idx.includes('id="rbVip1000AgencySection"')) {
    const vip1000 = [
      '<section id="rbVip1000AgencySection" style="max-width:1100px;margin:18px auto;padding:14px;border:1px solid #cbd5e1;border-radius:10px;background:#fff;">',
      '  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;">',
      '    <h2 style="margin:0;">VIP 1000 obqvi na agencii</h2>',
      '    <a class="rb-btn" href="/obyavi">Obiknoveni i VIP v /obyavi →</a>',
      '  </div>',
      '  <div id="rbVip1000AgencyGrid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px;"></div>',
      '</section>',
      '<script id="rb-vip1000-agency-js">',
      '(function(){',
      '  const g = document.getElementById("rbVip1000AgencyGrid");',
      '  if (!g) return;',
      '  function esc(v){ return String(v==null?"":v).replace(/[&<>"\x27]/g,function(m){return{"&":"&amp;","<":"&lt;",">":"&gt;","\\\"":"&quot;","\x27":"&#39;"}[m];}); }',
      '  function pickImg(it){ const c=[it.image,it.imageUrl,it.photo,it.photoUrl,Array.isArray(it.images)?it.images[0]:null].filter(Boolean); const s=String(c[0]||"").trim(); return /^(https?:\\/\\/|\\/|data:image\\/)/i.test(s)?s:""; }',
      '  fetch("/api/listings",{cache:"no-store"}).then(r=>r.ok?r.json():[]).then(d=>{',
      '    const items = Array.isArray(d)?d:(d.listings||d.items||d.data||[]);',
      '    const vip = items.filter(x=>x&&(x.vip||x.isVip||x.tier==="vip"||x.plan==="vip")).slice(0,1000);',
      '    const list = vip.length?vip:items.slice(0,1000);',
      '    if (!list.length){ g.innerHTML="<p style=\\"color:#64748b;\\">Nqma VIP 1000 obqvi. Obiknovenite sa v <a href=\\"/obyavi\\">Obyavi</a>.</p>"; return; }',
      '    g.innerHTML = list.map(it=>{',
      '      const img=pickImg(it); const t=esc(it.title||it.name||"VIP Obqva");',
      '      const m=[it.city,it.type,it.price?it.price+" EUR":""].filter(Boolean).map(esc).join(" • ");',
      '      const im=img?"<img src=\\""+esc(img)+"\\" alt=\\""+t+"\\" loading=\\"lazy\\" style=\\"width:100%;height:150px;object-fit:cover;border-radius:6px;margin-bottom:8px;display:block;\\" />":"";',
      '      return "<article style=\\"border:1px solid #e2e8f0;border-radius:8px;padding:10px;background:#fff;\\">"+im+"<div style=\\"font-size:11px;font-weight:700;color:#991b1b;\\">VIP 1000</div><h3 style=\\"margin:4px 0;font-size:15px;\\">"+t+"</h3><p style=\\"margin:0;color:#475569;font-size:13px;\\">"+m+"</p></article>";',
      '    }).join("");',
      '  }).catch(()=>{});',
      '})();',
      '</script>'
    ].join('\n');
    idx = idx.includes('</body>') ? idx.replace('</body>', vip1000 + '\n</body>') : idx + vip1000;
  }

  fs.writeFileSync(idxPath, idx, 'utf8');
  console.log('OK: Updated public/index.html');
}

// 2. public/obyavi.html: opciite ot 3 + VIP 1000 + obiknovenite obqvi
const obPath = 'public/obyavi.html';
if (fs.existsSync(obPath)) {
  let ob = fs.readFileSync(obPath, 'utf8');
  if (!ob.includes('id="rbZone3Panel"')) {
    const zone3 = [
      '<section id="rbZone3Panel" style="max-width:1100px;margin:16px auto;padding:14px;border:1px solid #cbd5e1;border-radius:10px;background:#f8fafc;">',
      '  <h2 style="margin:0 0 8px;">Abonamenti, Monitoring, Dareniq i Admin (Zona 3)</h2>',
      '  <div style="display:flex;gap:8px;flex-wrap:wrap;">',
      '    <a class="rb-btn rb-btn-primary" href="/abonamenti">Abonamenti</a>',
      '    <a class="rb-btn" href="/podkrepa">Podkrepa / Dareniq</a>',
      '    <a class="rb-btn" href="/registraciya">Admin Panel</a>',
      '  </div>',
      '</section>'
    ].join('\n');
    ob = ob.includes('</main>') ? ob.replace('</main>', zone3 + '\n</main>') : ob + zone3;
    fs.writeFileSync(obPath, ob, 'utf8');
    console.log('OK: Updated public/obyavi.html with Zone 3 options');
  }
}
