const BASE_URL = process.env.SITE_URL || 'https://redbrocker-ai.onrender.com';
const ROUTES = ['/', '/obyavi', '/registraciya', '/admin'];

async function checkRoutesHttp() {
  console.log('=== 1. HTTP ROUTE & ASSET CHECK ===');
  for (const r of ROUTES) {
    const url = `${BASE_URL}${r}`;
    try {
      const res = await fetch(url, { redirect: 'follow' });
      console.log(`${res.status}  ${url}`);
    } catch (err) {
      console.log(`ERR  ${url} -> ${err.message}`);
    }
  }

  const assets = [
    '/assets/oip-top1.png',
    '/assets/oip1-free.jpg',
    '/assets/oip3-lower.webp',
    '/assets/5-house.png'
  ];
  for (const a of assets) {
    const url = `${BASE_URL}${a}`;
    try {
      const res = await fetch(url, { method: 'HEAD' });
      console.log(`${res.status}  ${url}`);
    } catch (err) {
      console.log(`ERR  ${url} -> ${err.message}`);
    }
  }
}

async function checkWithPlaywright() {
  let playwright;
  try {
    playwright = require('playwright');
  } catch (_) {
    console.log('\nPlaywright не е инсталиран. За пълен клик-тест на всеки бутон пусни:');
    console.log('  npm i -D playwright && npx playwright install chromium');
    return;
  }

  console.log('\n=== 2. PLAYWRIGHT BUTTON & LINK AUDIT ===');
  const browser = await playwright.chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1366, height: 820 } });
  const page = await context.newPage();

  const consoleErrors = [];
  const failedRequests = [];
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
  page.on('pageerror', (e) => consoleErrors.push(e.message));
  page.on('response', (res) => {
    if (res.status() >= 400 && !res.url().includes('favicon')) {
      failedRequests.push(`${res.status()} ${res.url()}`);
    }
  });

  for (const route of ROUTES) {
    const url = `${BASE_URL}${route}`;
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(1200);

    const report = await page.evaluate(() => {
      const isVisible = (el) => {
        const s = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        return s.display !== 'none' && s.visibility !== 'hidden' && r.width > 0 && r.height > 0;
      };

      const buttons = Array.from(document.querySelectorAll('button, [role="button"], input[type="submit"]')).map((el) => ({
        text: (el.innerText || el.value || el.getAttribute('aria-label') || '').trim().slice(0, 50),
        disabled: !!el.disabled,
        visible: isVisible(el)
      }));

      const links = Array.from(document.querySelectorAll('a[href]')).map((a) => ({
        text: (a.innerText || '').trim().slice(0, 40),
        href: a.getAttribute('href'),
        visible: isVisible(a)
      }));

      const brokenImgs = Array.from(document.querySelectorAll('img'))
        .filter((img) => !img.complete || img.naturalWidth === 0)
        .map((img) => img.getAttribute('src'));

      return { buttons, links, brokenImgs };
    });

    const hiddenBtns = report.buttons.filter((b) => !b.visible);
    const disabledBtns = report.buttons.filter((b) => b.disabled);
    console.log(`\nRoute ${route}: buttons=${report.buttons.length}, hidden=${hiddenBtns.length}, disabled=${disabledBtns.length}, brokenImgs=${report.brokenImgs.length}`);
    if (disabledBtns.length) console.log('  Disabled:', disabledBtns.map((b) => b.text));
    if (report.brokenImgs.length) console.log('  Broken imgs:', report.brokenImgs);
  }

  console.log('\nConsole/Page errors:', consoleErrors.length);
  consoleErrors.slice(0, 15).forEach((e) => console.log('  ERR:', e));

  console.log('Failed network responses (>=400):', failedRequests.length);
  failedRequests.slice(0, 15).forEach((e) => console.log('  NET:', e));

  await browser.close();
}

(async () => {
  await checkRoutesHttp();
  await checkWithPlaywright();
})();
