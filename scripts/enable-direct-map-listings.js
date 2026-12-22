const fs = require('fs');

function buildMapUrl(lat, lng, locText) {
  if (lat && lng) {
    return 'https://www.google.com/maps?q=' + encodeURIComponent(lat + ',' + lng);
  }
  if (locText) {
    return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(locText);
  }
  return '';
}

// 1. public/index.html: pickGpsLocation otvara karta vednaga + link pod poleto
const idxPath = 'public/index.html';
if (fs.existsSync(idxPath)) {
  let idx = fs.readFileSync(idxPath, 'utf8');
  const helper = `
<script id="rb-direct-map-helper">
(function () {
  function mapHref(lat, lng, text) {
    if (lat && lng) return 'https://www.google.com/maps?q=' + encodeURIComponent(lat + ',' + lng);
    if (text) return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(text);
    return '';
  }
  window.rbOpenListingMap = function (lat, lng, text) {
    const url = mapHref(lat, lng, text);
    if (url) window.open(url, '_blank', 'noopener,noreferrer');
  };
  const origPick = window.pickGpsLocation;
  window.pickGpsLocation = function (prefix) {
    const p = prefix || 'f';
    const locInp = document.getElementById(p + 'Location');
    const latInp = document.getElementById(p + 'Lat');
    const lngInp = document.getElementById(p + 'Lng');
    const st = document.getElementById(p + 'LocStatus');
    if (!navigator.geolocation) {
      if (locInp && locInp.value.trim()) window.rbOpenListingMap('', '', locInp.value.trim());
      return;
    }
    if (st) st.textContent = 'Vzimam lokaciya i otvaryam karta...';
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(6);
        const lng = pos.coords.longitude.toFixed(6);
        if (latInp) latInp.value = lat;
        if (lngInp) lngInp.value = lng;
        if (locInp && !locInp.value.trim()) locInp.value = lat + ', ' + lng;
        const url = mapHref(lat, lng, locInp ? locInp.value.trim() : '');
        if (st && url) {
          st.innerHTML = 'Lokaciya: ' + lat + ', ' + lng + ' — <a href="' + url + '" target="_blank" rel="noopener noreferrer">Otvori karta</a>';
        }
        if (url) window.open(url, '_blank', 'noopener,noreferrer');
      },
      () => {
        if (typeof origPick === 'function') origPick(prefix);
        const url = mapHref(latInp?.value, lngInp?.value, locInp?.value?.trim());
        if (url) window.open(url, '_blank', 'noopener,noreferrer');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };
})();
</script>`;
  if (!idx.includes('id="rb-direct-map-helper"')) {
    idx = idx.includes('</body>') ? idx.replace('</body>', helper + '\n</body>') : idx + helper;
    fs.writeFileSync(idxPath, idx, 'utf8');
    console.log('OK: Updated public/index.html with direct map open');
  }
}

// 2. public/obyavi.html: kum vsqka obyava (potrebiteli / brokeri / agencii) dobavqme buton "Otvori karta"
const obPath = 'public/obyavi.html';
if (fs.existsSync(obPath)) {
  let ob = fs.readFileSync(obPath, 'utf8');
  if (!ob.includes('rbOpenMapCard')) {
    const patch = `
<script id="rb-obyavi-map-buttons">
(function () {
  function attachMapButtons() {
    const cards = document.querySelectorAll('#rbListingsGrid article, #listingsList .listing, #listingsList article');
    cards.forEach((card) => {
      if (card.querySelector('.rb-map-btn')) return;
      const lat = card.dataset.lat || '';
      const lng = card.dataset.lng || '';
      const loc = card.dataset.location || card.textContent || '';
      const q = (lat && lng) ? (lat + ',' + lng) : loc.replace(/\\s+/g, ' ').trim().slice(0, 120);
      const url = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
      const a = document.createElement('a');
      a.className = 'rb-btn rb-map-btn';
      a.href = url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.textContent = 'Otvori karta';
      a.style.marginTop = '8px';
      a.style.display = 'inline-block';
      card.appendChild(a);
    });
  }
  const obs = new MutationObserver(attachMapButtons);
  obs.observe(document.body, { childList: true, subtree: true });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', attachMapButtons);
  else attachMapButtons();
})();
</script>`;
    ob = ob.includes('</body>') ? ob.replace('</body>', patch + '\n</body>') : ob + patch;
    fs.writeFileSync(obPath, ob, 'utf8');
    console.log('OK: Added direct map buttons to all listings on /obyavi');
  }
}

// 3. public/registraciya.html: buton "Otvori karta" i pri brokerskite/agenciynite imoti
const regPath = 'public/registraciya.html';
if (fs.existsSync(regPath)) {
  let reg = fs.readFileSync(regPath, 'utf8');
  if (!reg.includes('rb-reg-map-btn')) {
    const regPatch = `
<script id="rb-reg-map-buttons">
(function () {
  function attach() {
    document.querySelectorAll('#rbMyListingsGrid article').forEach((card) => {
      if (card.querySelector('.rb-reg-map-btn')) return;
      const txt = card.textContent.replace(/\\s+/g, ' ').trim().slice(0, 120);
      const a = document.createElement('a');
      a.className = 'rb-btn rb-reg-map-btn';
      a.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(txt);
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.textContent = 'Otvori karta';
      a.style.marginLeft = '6px';
      card.appendChild(a);
    });
  }
  const obs = new MutationObserver(attach);
  obs.observe(document.body, { childList: true, subtree: true });
  attach();
})();
</script>`;
    reg = reg.includes('</body>') ? reg.replace('</body>', regPatch + '\n</body>') : reg + regPatch;
    fs.writeFileSync(regPath, reg, 'utf8');
    console.log('OK: Added direct map buttons to broker/agency listings on /registraciya');
  }
}
