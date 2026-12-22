const fs = require('fs');
const path = require('path');

const files = ['index.html', 'public/index.html'].filter((f) => fs.existsSync(f));
if (!files.length) {
  console.error('No index.html found');
  process.exit(1);
}

const cssBlock = `<style id="rb-hero-broker-v10-css">
  .hero,
  .hero.rb-hero-broker {
    min-height: 700px !important;
    position: relative;
    overflow: hidden;
    background:
      linear-gradient(100deg, rgba(6, 10, 18, 0.90) 0%, rgba(10, 15, 26, 0.58) 52%, rgba(6, 10, 18, 0.84) 100%),
      radial-gradient(circle at 78% 26%, rgba(233, 191, 112, 0.24), transparent 44%),
      url("https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=2400&q=90"),
      url("https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=2000&q=85"),
      url("/assets/hero-custom.jpg") !important;
    background-size: cover !important;
    background-position: center !important;
    background-repeat: no-repeat !important;
  }
  .hero::after {
    content: "";
    position: absolute;
    inset: 0;
    pointer-events: none;
    background: linear-gradient(0deg, #080b12 0%, transparent 34%);
  }
  .rb-broker-hero-tag {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 6px 13px;
    border-radius: 999px;
    border: 1px solid rgba(233, 191, 112, 0.65);
    background: rgba(9, 14, 24, 0.82);
    color: #e9bf70;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 1.8px;
    text-transform: uppercase;
    margin-bottom: 12px;
  }
</style>`;

const clientCode = String.raw`(function () {
  if (window.__rbHeroBrokerV10Ready) return;
  window.__rbHeroBrokerV10Ready = true;

  function applyBrokerHero() {
    const hero = document.querySelector(".hero");
    if (!hero) return;
    hero.classList.add("rb-hero-broker");

    const content = hero.querySelector(".hero-content");
    if (content && !document.getElementById("rbBrokerHeroTag")) {
      const tag = document.createElement("div");
      tag.id = "rbBrokerHeroTag";
      tag.className = "rb-broker-hero-tag";
      tag.textContent = "REDBROCKER-AI PRO • LUXURY BROKERAGE";
      content.prepend(tag);
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", applyBrokerHero);
  else applyBrokerHero();
  setTimeout(applyBrokerHero, 350);
})();`;

const jsBlock = `<script id="rb-hero-broker-v10-js">\n${clientCode}\n</script>`;

for (const file of files) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(file, path.join('backups', 'hero-broker-v10', `${path.basename(file)}-${stamp}.html`));
  let html = fs.readFileSync(file, 'utf8');
  html = html.replace(/<style[^>]*id=["']rb-hero-broker-v10-css["'][^>]*>[\s\S]*?<\/style>\s*/gi, '');
  html = html.replace(/<script[^>]*id=["']rb-hero-broker-v10-js["'][^>]*>[\s\S]*?<\/script>\s*/gi, '');
  html = html.includes('</head>') ? html.replace('</head>', `${cssBlock}\n</head>`) : `${cssBlock}\n${html}`;
  html = html.includes('</body>') ? html.replace('</body>', `${jsBlock}\n</body>`) : `${html}\n${jsBlock}`;
  fs.writeFileSync(file, html, 'utf8');
  console.log('Applied broker hero v10 to', file);
}
