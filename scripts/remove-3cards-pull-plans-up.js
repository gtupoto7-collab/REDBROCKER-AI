const fs = require('fs');
const path = require('path');

const htmlFiles = [
  'public/index.html',
  'public/index-pro.html',
  'public/obyavi.html'
];

const block = `
<style id="rb-pull-plans-up-css">
  /* 1. Mahame 3-te prazni demo karti napulno ot layout-a */
  .rb-demo-3cards,
  .rb-showcase-3cards,
  [data-rb-demo-cards],
  .rb-removed-3cards {
    display: none !important;
    height: 0 !important;
    margin: 0 !important;
    padding: 0 !important;
    overflow: hidden !important;
  }

  /* 2. Po-chist OIP 3 fon zad dolnite sekcii, bez prazni zakriwashti kutii */
  #rbLowerSiteBgWrap,
  .rb-lower-site-bg {
    background:
      linear-gradient(180deg, rgba(6, 9, 18, 0.22) 0%, rgba(7, 11, 22, 0.34) 55%, rgba(5, 8, 16, 0.54) 100%),
      url('/assets/oip3-lower.webp?v=pullup1') center top / cover fixed no-repeat !important;
  }

  @media (max-width: 1024px) {
    #rbLowerSiteBgWrap,
    .rb-lower-site-bg {
      background-attachment: scroll !important;
    }
  }

  /* 3. Kompaktna distantsiya mejdu chata i abonamentite, za da sa vednaga na mqstoto */
  .rb-pulled-plans-section {
    margin-top: 10px !important;
  }
</style>

<script id="rb-pull-plans-up-js">
(function () {
  function removeThreeCardsAndPullPlans() {
    const terms = ['luksozna vila s baseyn', 'moderna biznes sgrada', 'sveta interiorna chast'];
    const removedMarkers = [];

    document.querySelectorAll('section, div, article').forEach((el) => {
      if (el.id === 'rbLowerSiteBgWrap' || el.id === 'rbTrustFooter') return;
      if (el.querySelector('form') || /абонаменти за регистрирани брокери/i.test(el.textContent || '')) return;
      const t = (el.textContent || '').toLowerCase();
      const hits = terms.filter((k) => t.includes(k)).length;
      if (hits >= 2 && el.offsetHeight < 380) {
        el.classList.add('rb-removed-3cards');
        removedMarkers.push(el);
      }
    });

    removedMarkers.forEach((el) => {
      try { el.remove(); } catch (_) {}
    });

    const plansHeading = Array.from(document.querySelectorAll('h1, h2, h3, h4, div, section')).find((el) =>
      el.children.length <= 3 &&
      /абонаменти за регистрирани брокери/i.test((el.textContent || '').trim())
    );
    const plansSection = plansHeading && plansHeading.closest('section, .card, .panel, div');
    if (plansSection) {
      plansSection.classList.add('rb-pulled-plans-section');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', removeThreeCardsAndPullPlans);
  } else {
    removeThreeCardsAndPullPlans();
  }
})();
</script>
`;

for (const rel of htmlFiles) {
  if (!fs.existsSync(rel)) continue;
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(rel, path.join('backups', 'pull-plans-up', `${path.basename(rel)}-${stamp}.html`));

  let html = fs.readFileSync(rel, 'utf8');
  html = html
    .replace(/<style id="rb-pull-plans-up-css">[\s\S]*?<\/style>\s*/gi, '')
    .replace(/<script id="rb-pull-plans-up-js">[\s\S]*?<\/script>\s*/gi, '');

  if (html.includes('</body>')) {
    html = html.replace('</body>', block + '\n</body>');
  } else {
    html += block;
  }
  fs.writeFileSync(rel, html, 'utf8');
  console.log('Removed 3 demo cards & pulled plans up:', rel);
}
