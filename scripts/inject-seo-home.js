const fs = require('fs');
const path = require('path');

const file = 'public/index.html';
if (!fs.existsSync(file)) {
  console.error('Missing', file);
  process.exit(1);
}

const stamp = new Date().toISOString().replace(/[:.]/g, '-');
fs.copyFileSync(file, path.join('backups', 'seo-home', `index-${stamp}.html`));

let html = fs.readFileSync(file, 'utf8');
html = html
  .replace(/<style id="rb-seo-home-css">[\s\S]*?<\/style>\s*/gi, '')
  .replace(/<section id="rb-seo-home-copy"[\s\S]*?<\/section>\s*/gi, '')
  .replace(/<script id="rb-seo-home-js">[\s\S]*?<\/script>\s*/gi, '');

const seoBlock = `
<style id="rb-seo-home-css">
  #rb-seo-home-copy {
    margin: 18px auto 12px;
    max-width: 1480px;
    padding: 18px 22px;
    border-radius: 18px;
    border: 1px solid rgba(255, 255, 255, 0.14);
    background: rgba(8, 12, 24, 0.68);
    backdrop-filter: blur(5px);
    color: #eef2f8;
    line-height: 1.55;
  }
  #rb-seo-home-copy h1 {
    margin: 0 0 8px;
    font-size: clamp(20px, 2.2vw, 28px);
    font-weight: 800;
    color: #ffffff;
  }
  #rb-seo-home-copy h2 {
    margin: 14px 0 6px;
    font-size: 16px;
    font-weight: 700;
    color: #ffd36b;
  }
  #rb-seo-home-copy p {
    margin: 0 0 8px;
    font-size: 14px;
    color: #d6deeb;
  }
  #rb-seo-home-copy .rb-seo-links {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-top: 10px;
  }
  #rb-seo-home-copy .rb-seo-links a {
    display: inline-flex;
    align-items: center;
    padding: 7px 13px;
    border-radius: 999px;
    font-size: 13px;
    font-weight: 700;
    text-decoration: none;
    color: #fff;
    border: 1px solid rgba(255, 42, 75, 0.55);
    background: rgba(28, 12, 20, 0.78);
  }
</style>

<section id="rb-seo-home-copy" aria-labelledby="rb-seo-h1">
  <h1 id="rb-seo-h1">REDBROCKER-AI — Имоти за продажба и под наем в България</h1>
  <p>
    Търсете апартаменти, къщи, парцели и бизнес имоти в София, Пловдив, Варна, Бургас и цялата страна.
    Сравнявайте обяви директно от собственик без брокер и предложения от проверени агенции.
  </p>
  <h2>Продажби, наеми и директни сделки</h2>
  <p>
    Платформата обединява жилищни и търговски обяви с филтри по град, цена, площ и статус на строителството,
    както и AI съдействие за по-бързо ориентиране при избор на имот.
  </p>
  <nav class="rb-seo-links" aria-label="Популярни направления за имоти">
    <a href="/obyavi">Всички обяви</a>
    <a href="/registraciya">Регистрация за брокери и агенции</a>
  </nav>
</section>

<script id="rb-seo-home-js">
(function () {
  const sec = document.getElementById('rb-seo-home-copy');
  if (!sec) return;
  const footer = document.getElementById('rbTrustFooter');
  if (footer && footer.parentElement) {
    footer.parentElement.insertBefore(sec, footer);
  }
})();
</script>
`;

html = html.includes('</body>') ? html.replace('</body>', seoBlock + '\n</body>') : html + seoBlock;
fs.writeFileSync(file, html, 'utf8');
console.log('Injected SEO home copy into', file);
