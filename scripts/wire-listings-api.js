const fs = require('fs');
const path = require('path');

const files = ['index.html', 'public/index.html'].filter((f) => fs.existsSync(f));
if (!files.length) {
  console.error('No index.html found');
  process.exit(1);
}

const hook = `<script id="rb-api-listings-hook">
(function () {
  if (window.__rbApiHooked) return;
  window.__rbApiHooked = true;

  function normalizeItem(row, idx) {
    if (!row || typeof row !== 'object') return null;
    const priceNum = Number(row.price ?? row.price_eur ?? row.priceEur ?? 0);
    const areaNum = Number(row.area ?? row.area_sqm ?? row.sqm ?? 0);
    const bedsNum = Number(row.beds ?? row.rooms ?? 0);
    return {
      id: row.id ?? (idx + 100),
      title: String(row.title || row.name || 'Имот'),
      city: String(row.city || 'София'),
      district: String(row.district || row.neighborhood || 'Център'),
      type: String(row.type || row.category || 'Апартамент'),
      price: Number.isFinite(priceNum) ? priceNum : 0,
      area: Number.isFinite(areaNum) ? areaNum : 0,
      beds: Number.isFinite(bedsNum) ? bedsNum : 0,
      vip: Boolean(row.vip ?? row.is_vip ?? false),
      image: String(
        row.image ||
        row.image_url ||
        (Array.isArray(row.images) && row.images[0]) ||
        'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1000&q=85'
      ),
      desc: String(row.desc || row.description || 'Актуална обява от REDBROCKER-AI.')
    };
  }

  async function hydrateFromApi() {
    try {
      const res = await fetch('/api/listings', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      const rawList = Array.isArray(data) ? data : (Array.isArray(data.listings) ? data.listings : []);
      if (!rawList.length || !Array.isArray(window.properties)) return;

      const mapped = rawList.map(normalizeItem).filter(Boolean);
      if (!mapped.length) return;

      window.properties.splice(0, window.properties.length, ...mapped);
      if (typeof window.render === 'function') {
        window.render();
      }
    } catch (_) {
      // Оставяме локалния демо масив при липса на API или мрежова грешка
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', hydrateFromApi);
  } else {
    hydrateFromApi();
  }
})();
</script>`;

for (const file of files) {
  let html = fs.readFileSync(file, 'utf8');
  html = html.replace(/<script[^>]*id=["']rb-api-listings-hook["'][^>]*>[\s\S]*?<\/script>\s*/gi, '');
  html = html.replace(
    /const properties=\[/,
    'window.properties=['
  ).replace(
    /function render\(\)\{/,
    'window.render=function render(){'
  );
  html = html.includes('</body>')
    ? html.replace('</body>', `${hook}\n</body>`)
    : `${html}\n${hook}`;
  fs.writeFileSync(file, html, 'utf8');
  console.log('Wired /api/listings hook in', file);
}
