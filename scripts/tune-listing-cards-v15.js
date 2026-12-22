const fs = require('fs');
const path = require('path');

const files = ['index.html', 'public/index.html'].filter((f) => fs.existsSync(f));
if (!files.length) {
  console.error('No index.html found');
  process.exit(1);
}

const cssBlock = `<style id="rb-cards-v15-css">
  /* Samo obiknovenite karti za obqvi i tehnite butoni */
  #listingsGrid .card,
  #listingsGrid .listing-card,
  .listings-grid .card,
  .listings-grid .listing-card,
  .rb-listing-card,
  .listing-item {
    position: relative;
    border-radius: 14px !important;
    background:
      linear-gradient(160deg, rgba(16, 23, 41, 0.96) 0%, rgba(7, 11, 20, 0.98) 100%) !important;
    border: 1px solid rgba(255, 209, 102, 0.28) !important;
    box-shadow: 0 10px 26px rgba(0, 0, 0, 0.55) !important;
    transition: transform 0.16s ease, border-color 0.2s ease, box-shadow 0.2s ease !important;
  }

  #listingsGrid .card:hover,
  #listingsGrid .listing-card:hover,
  .listings-grid .card:hover,
  .listings-grid .listing-card:hover,
  .rb-listing-card:hover,
  .listing-item:hover {
    transform: translateY(-3px) !important;
    border-color: rgba(255, 209, 102, 0.85) !important;
    box-shadow: 0 14px 32px rgba(0, 0, 0, 0.72), 0 0 18px rgba(255, 209, 102, 0.18) !important;
  }

  /* Zaglavie / nomer na obqvata */
  #listingsGrid .card h3,
  #listingsGrid .listing-card h3,
  .listings-grid .card h3,
  .listings-grid .listing-card h3,
  .rb-listing-title {
    color: #fff8dc !important;
    font-weight: 800 !important;
    letter-spacing: 0.02em;
  }

  /* Tunirani butoni samo v kartite na obqvite */
  #listingsGrid .card button,
  #listingsGrid .card a.btn,
  #listingsGrid .listing-card button,
  #listingsGrid .listing-card a.btn,
  .listings-grid .card button,
  .listings-grid .card a.btn,
  .listings-grid .listing-card button,
  .listings-grid .listing-card a.btn,
  .rb-listing-card button,
  .rb-listing-card a.btn,
  .listing-item button {
    width: 100%;
    margin-top: 12px;
    padding: 10px 14px !important;
    border-radius: 10px !important;
    border: 1px solid rgba(255, 209, 102, 0.65) !important;
    background: linear-gradient(135deg, #162038 0%, #26192c 55%, #3a1423 100%) !important;
    color: #ffd166 !important;
    font-weight: 800 !important;
    font-size: 13px !important;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.12), 0 6px 16px rgba(0, 0, 0, 0.45) !important;
    transition: transform 0.15s ease, box-shadow 0.2s ease, background 0.2s ease, color 0.2s ease !important;
  }

  #listingsGrid .card button:hover,
  #listingsGrid .card a.btn:hover,
  .listings-grid .card button:hover,
  .listings-grid .listing-card button:hover,
  .rb-listing-card button:hover,
  .listing-item button:hover {
    background: linear-gradient(135deg, #ffd166 0%, #f59e0b 65%, #ff3b5c 100%) !important;
    color: #060911 !important;
    border-color: #fff3c4 !important;
    box-shadow: 0 0 18px rgba(255, 209, 102, 0.45) !important;
    transform: translateY(-1px);
  }

  /* Razlichen akcent za "Naem / rent" kartite */
  .rb-card-rent {
    border-color: rgba(34, 211, 238, 0.5) !important;
  }
  .rb-card-rent button {
    border-color: rgba(34, 211, 238, 0.75) !important;
    color: #67e8f9 !important;
  }
</style>`;

const clientCode = `(function () {
  if (window.__rbCardsV15Ready) return;
  window.__rbCardsV15Ready = true;

  function tuneListingCards() {
    var containers = document.querySelectorAll("#listingsGrid, .listings-grid, .rb-listings, main");
    containers.forEach(function (box) {
      box.querySelectorAll("article, .card, .listing-card, .rb-listing-card, .listing-item").forEach(function (card) {
        if (!card.querySelector("button, a.btn")) return;
        var txt = (card.textContent || "").toLowerCase();
        if (txt.indexOf("наем") >= 0 || txt.indexOf("rent") >= 0) {
          card.classList.add("rb-card-rent");
        }
      });
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", tuneListingCards);
  else tuneListingCards();
  setTimeout(tuneListingCards, 500);
})();`;

const jsBlock = `<script id="rb-cards-v15-js">\n${clientCode}\n</script>`;

for (const file of files) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(file, path.join('backups', 'cards-v15', `${path.basename(file)}-${stamp}.html`));
  let html = fs.readFileSync(file, 'utf8');
  html = html.replace(/<style[^>]*id=["']rb-cards-v15-css["'][^>]*>[\s\S]*?<\/style>\s*/gi, '');
  html = html.replace(/<script[^>]*id=["']rb-cards-v15-js["'][^>]*>[\s\S]*?<\/script>\s*/gi, '');
  html = html.includes('</head>') ? html.replace('</head>', `${cssBlock}\n</head>`) : `${cssBlock}\n${html}`;
  html = html.includes('</body>') ? html.replace('</body>', `${jsBlock}\n</body>`) : `${html}\n${jsBlock}`;
  fs.writeFileSync(file, html, 'utf8');
  console.log('Tuned listing cards in', file);
}
