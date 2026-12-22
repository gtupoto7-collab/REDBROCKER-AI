const fs = require('fs');
const path = require('path');

const files = ['index.html', 'public/index.html'].filter((f) => fs.existsSync(f));
if (!files.length) {
  console.error('No index.html found');
  process.exit(1);
}

const cssBlock = `<style id="rb-payments-v7-css">
  .rb-pay-wrap{max-width:1040px;margin:18px auto;padding:20px;background:#0c121e;border:1px solid rgba(233,191,112,.4);border-radius:16px;color:#f6f3ee;display:grid;gap:14px}
  .rb-pay-tabs{display:flex;gap:8px;flex-wrap:wrap}
  .rb-pay-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
  .rb-pay-card{background:#121b2d;border:1px solid #2b3852;border-radius:12px;padding:16px;display:grid;gap:10px}
  .rb-pay-card h4{margin:0;color:#e9bf70}
  .rb-pay-note{font-size:12px;color:#9fb0c8;line-height:1.5}
  @media(max-width:760px){.rb-pay-grid{grid-template-columns:1fr}}
</style>`;

const paypalSdkBlock = `<script id="rb-paypal-hosted-sdk" src="https://www.paypal.com/sdk/js?client-id=BAAVJ72E-k_ke75KHgrkprAFy2UMoSYWvPtSXfSxEqMwSVhAt5HKpJAlP_1CUGt2GNQP-J7Y-V8k8FHKyo&components=hosted-buttons&disable-funding=venmo&currency=EUR"></script>`;

const clientCode = String.raw`(function () {
  if (window.__rbPaymentsV7Ready) return;
  window.__rbPaymentsV7Ready = true;

  function renderPaypalHosted(targetId) {
    const el = document.getElementById(targetId);
    if (!el || el.dataset.rbRendered) return;
    if (window.paypal && typeof window.paypal.HostedButtons === "function") {
      el.dataset.rbRendered = "1";
      window.paypal.HostedButtons({ hostedButtonId: "MF7QQZCLSA94A" }).render("#" + targetId);
    }
  }

  function buildPaymentsSection() {
    if (document.getElementById("rbPaymentsHub")) return;
    const sec = document.createElement("section");
    sec.id = "rbPaymentsHub";
    sec.className = "rb-pay-wrap";
    sec.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">' +
        '<div><div class="eyebrow">REDBROCKER-AI PRO</div><h3 style="margin:2px 0 0;color:#e9bf70">Абонаменти, дарения и канали за плащане</h3></div>' +
        '<div class="rb-pay-tabs">' +
          '<button type="button" class="btn primary" data-pay-tab="sub">Абонамент (PayPal)</button>' +
          '<button type="button" class="btn" data-pay-tab="donate">Дарения</button>' +
          '<button type="button" class="btn" data-pay-tab="bank">Банков превод (IBAN)</button>' +
          '<button type="button" class="btn" data-pay-tab="stars">Telegram Stars & Google Play</button>' +
        '</div>' +
      '</div>' +
      '<div id="rbPayPaneSub" class="rb-pay-grid">' +
        '<div class="rb-pay-card">' +
          '<h4>Официален PayPal бутон (EUR)</h4>' +
          '<div id="paypal-container-MF7QQZCLSA94A"></div>' +
          '<div class="rb-pay-note">Поддържа PayPal баланс и директно плащане с дебитна/кредитна карта през защитената форма на PayPal (без да съхраняваме номер/CVV в сайта).</div>' +
        '</div>' +
        '<div class="rb-pay-card">' +
          '<h4>Нива и лимити</h4>' +
          '<div class="rb-pay-note">FREE: до 3 медийни обяви, после текстови в HOME.<br>STANDARD 3€: 20 обяви/мес.<br>NORMAL 7€: 60 обяви/мес.<br>FULL 12€: 500 обяви/мес. + приоритет.</div>' +
        '</div>' +
      '</div>' +
      '<div id="rbPayPaneDonate" class="rb-pay-grid" style="display:none">' +
        '<div class="rb-pay-card">' +
          '<h4>Подкрепи REDBROCKER-AI PRO</h4>' +
          '<div id="paypal-donate-container"></div>' +
          '<div class="rb-pay-note">Използва същия сертифициран PayPal Hosted checkout за еднократна подкрепа.</div>' +
        '</div>' +
      '</div>' +
      '<div id="rbPayPaneBank" class="rb-pay-grid" style="display:none">' +
        '<div class="rb-pay-card">' +
          '<h4>Банков превод / SEPA</h4>' +
          '<div class="rb-pay-note">Посочи IBAN на фирмата (REDSOFTWARETEAM-LTD) и основание с ID на обявата/акаунта. Клиентът прави реалния превод в своето банкиране.</div>' +
        '</div>' +
      '</div>' +
      '<div id="rbPayPaneStars" class="rb-pay-grid" style="display:none">' +
        '<div class="rb-pay-card">' +
          '<h4>Telegram Stars (@redsecred_bot)</h4>' +
          '<a class="btn primary" href="https://t.me/redsecred_bot" target="_blank" rel="noopener">Отвори бота за Stars</a>' +
          '<div class="rb-pay-note">Stars плащанията се обработват в Telegram (`sendInvoice` / `pre_checkout_query` на сървъра).</div>' +
        '</div>' +
        '<div class="rb-pay-card">' +
          '<h4>Google Play Billing</h4>' +
          '<div class="rb-pay-note">Работи само в публикувано Android приложение (Play Billing Library), не като директен браузърен бутон.</div>' +
        '</div>' +
      '</div>';

    const target = document.getElementById("rbV6SearchBox") || document.querySelector("footer") || document.body;
    target === document.body ? document.body.appendChild(sec) : target.insertAdjacentElement("afterend", sec);

    const panes = {
      sub: document.getElementById("rbPayPaneSub"),
      donate: document.getElementById("rbPayPaneDonate"),
      bank: document.getElementById("rbPayPaneBank"),
      stars: document.getElementById("rbPayPaneStars")
    };

    sec.querySelectorAll("[data-pay-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.payTab;
        Object.entries(panes).forEach(([k, el]) => { if (el) el.style.display = k === key ? "" : "none"; });
        sec.querySelectorAll("[data-pay-tab]").forEach((b) => b.classList.toggle("primary", b === btn));
        if (key === "donate") renderPaypalHosted("paypal-donate-container");
        if (key === "sub") renderPaypalHosted("paypal-container-MF7QQZCLSA94A");
      });
    });

    let tries = 0;
    const timer = setInterval(() => {
      tries++;
      renderPaypalHosted("paypal-container-MF7QQZCLSA94A");
      if (document.getElementById("paypal-container-MF7QQZCLSA94A")?.dataset.rbRendered || tries > 30) {
        clearInterval(timer);
      }
    }, 300);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", buildPaymentsSection);
  else buildPaymentsSection();
})();`;

const jsBlock = `<script id="rb-payments-v7-js">\n${clientCode}\n</script>`;

for (const file of files) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(file, path.join('backups', 'payments-v7', `${path.basename(file)}-${stamp}.html`));
  let html = fs.readFileSync(file, 'utf8');
  html = html.replace(/<style[^>]*id=["']rb-payments-v7-css["'][^>]*>[\s\S]*?<\/style>\s*/gi, '');
  html = html.replace(/<script[^>]*id=["']rb-paypal-hosted-sdk["'][^>]*><\/script>\s*/gi, '');
  html = html.replace(/<script[^>]*id=["']rb-payments-v7-js["'][^>]*>[\s\S]*?<\/script>\s*/gi, '');
  html = html.includes('</head>') ? html.replace('</head>', `${cssBlock}\n${paypalSdkBlock}\n</head>`) : `${cssBlock}\n${paypalSdkBlock}\n${html}`;
  html = html.includes('</body>') ? html.replace('</body>', `${jsBlock}\n</body>`) : `${html}\n${jsBlock}`;
  fs.writeFileSync(file, html, 'utf8');
  console.log('Enabled payments v7 in', file);
}
