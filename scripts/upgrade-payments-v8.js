const fs = require('fs');
const path = require('path');

const files = ['index.html', 'public/index.html'].filter((f) => fs.existsSync(f));
if (!files.length) {
  console.error('No index.html found');
  process.exit(1);
}

const cssBlock = `<style id="rb-payments-v8-css">
  .rb-pay-v8-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:12px}
  .rb-pay-v8-card{background:#121b2d;border:1px solid #2d3b57;border-radius:12px;padding:14px;display:grid;gap:8px}
  .rb-pay-v8-card h4{margin:0;color:#e9bf70}
  .rb-pay-v8-code{font-size:12px;background:#080d17;padding:8px 10px;border-radius:8px;border:1px solid #263248;word-break:break-all}
  @media(max-width:720px){.rb-pay-v8-grid{grid-template-columns:1fr}}
</style>`;

const clientCode = String.raw`(function () {
  if (window.__rbPaymentsV8Ready) return;
  window.__rbPaymentsV8Ready = true;

  const TON_ADDR = "UQBOxLg-Vq86U_y1oJyUFTmvn6tedptaPQ4d3CDUq4O2T_7H";
  const KEEPER_ID = "#2RST5X8ZET24W";
  const PAYPAL_HOSTED_ID = "MF7QQZCLSA94A";
  const PLAN_TON_NANO = { 3: "3000000000", 7: "7000000000", 12: "12000000000" };
  const PLAN_STARS = { 3: 180, 7: 420, 12: 720 };

  function mountPaypal(containerId) {
    const el = document.getElementById(containerId);
    if (!el || el.dataset.rbMounted) return;
    if (window.paypal && typeof window.paypal.HostedButtons === "function") {
      el.dataset.rbMounted = "1";
      window.paypal.HostedButtons({ hostedButtonId: PAYPAL_HOSTED_ID }).render("#" + containerId);
    }
  }

  function enhancePlansModal() {
    const dlg = document.getElementById("rbV6Dlg");
    const body = document.getElementById("rbV6DlgBody");
    const title = document.getElementById("rbV6DlgTitle");
    if (!dlg || !body || !title) return;
    if (!title.textContent.includes("Абонаменти")) return;
    if (document.getElementById("rbPayV8Channels")) return;

    const wrap = document.createElement("div");
    wrap.id = "rbPayV8Channels";
    wrap.className = "rb-pay-v8-grid";
    wrap.innerHTML =
      '<div class="rb-pay-v8-card">' +
        '<h4>1. PayPal (Карта / Баланс, EUR)</h4>' +
        '<div id="rb-v8-paypal-box"></div>' +
        '<button type="button" class="btn" id="rbV8CheckPayPal">Провери статус от сървъра</button>' +
      '</div>' +
      '<div class="rb-pay-v8-card">' +
        '<h4>2. TON Keeper / Крипто</h4>' +
        '<div class="rb-pay-v8-code">ID: ' + KEEPER_ID + '<br>Addr: ' + TON_ADDR + '</div>' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap">' +
          '<a class="btn primary" href="ton://transfer/' + TON_ADDR + '?amount=' + PLAN_TON_NANO[3] + '&text=RB-PLAN-3">Keeper 3€</a>' +
          '<a class="btn" href="ton://transfer/' + TON_ADDR + '?amount=' + PLAN_TON_NANO[7] + '&text=RB-PLAN-7">Keeper 7€</a>' +
          '<a class="btn" href="ton://transfer/' + TON_ADDR + '?amount=' + PLAN_TON_NANO[12] + '&text=RB-PLAN-12">Keeper 12€</a>' +
        '</div>' +
      '</div>' +
      '<div class="rb-pay-v8-card">' +
        '<h4>3. Telegram Stars (@redsecred_bot)</h4>' +
        '<div class="rb-pay-v8-code">3€ ≈ ' + PLAN_STARS[3] + ' ★ • 7€ ≈ ' + PLAN_STARS[7] + ' ★ • 12€ ≈ ' + PLAN_STARS[12] + ' ★</div>' +
        '<button type="button" class="btn primary" id="rbV8StarsInvoice">Генерирай Stars фактура</button>' +
      '</div>' +
      '<div class="rb-pay-v8-card">' +
        '<h4>4. Банков превод / IBAN</h4>' +
        '<div class="rb-pay-v8-code">Получател: REDSOFTWARETEAM-LTD<br>Основание: RB-SUB-[3/7/12] + имейл/ID</div>' +
        '<input id="rbV8BankRef" placeholder="Въведи референция от превода" style="padding:9px;background:#080d17;color:#fff;border:1px solid #334057;border-radius:8px">' +
        '<button type="button" class="btn" id="rbV8BankSubmit">Изпрати за проверка</button>' +
      '</div>' +
      '<div id="rbV8PayStatus" class="rb-pay-v8-code" style="grid-column:1/-1;color:#6ef2b2">Избери метод за реално потвърждение.</div>';

    body.appendChild(wrap);

    let tries = 0;
    const t = setInterval(() => {
      tries++;
      mountPaypal("rb-v8-paypal-box");
      if (document.getElementById("rb-v8-paypal-box")?.dataset.rbMounted || tries > 25) clearInterval(t);
    }, 300);

    const setStatus = (txt) => {
      const s = document.getElementById("rbV8PayStatus");
      if (s) s.textContent = txt;
    };

    document.getElementById("rbV8CheckPayPal")?.addEventListener("click", async () => {
      try {
        const r = await fetch("/api/payments/status");
        const j = await r.json();
        if (j && j.activePlan) {
          localStorage.setItem("rb_v6_user_plan", String(j.activePlan));
          setStatus("Потвърден от сървъра план: " + j.activePlan + "€");
        } else {
          setStatus("Няма потвърдено плащане на сървъра още.");
        }
      } catch (_) {
        setStatus("Сървърът не отговаря на /api/payments/status (провери Render).");
      }
    });

    document.getElementById("rbV8StarsInvoice")?.addEventListener("click", async () => {
      try {
        const r = await fetch("/api/payments/telegram-stars/invoice", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ plans: PLAN_STARS })
        });
        const j = await r.json();
        setStatus(j && j.invoiceUrl ? "Фактура: " + j.invoiceUrl : "Отвори @redsecred_bot за Stars.");
        if (j && j.invoiceUrl) window.open(j.invoiceUrl, "_blank", "noopener");
      } catch (_) {
        window.open("https://t.me/redsecred_bot", "_blank", "noopener");
      }
    });

    document.getElementById("rbV8BankSubmit")?.addEventListener("click", async () => {
      const ref = (document.getElementById("rbV8BankRef")?.value || "").trim();
      if (!ref) return setStatus("Въведи референция от банков превод.");
      try {
        await fetch("/api/payments/bank-claim", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ref, keeperId: KEEPER_ID })
        });
      } catch (_) {}
      setStatus("Заявката за банков превод (" + ref + ") е изпратена за ръчна/сървърна проверка.");
    });
  }

  const origShowModal = HTMLDialogElement.prototype.showModal;
  HTMLDialogElement.prototype.showModal = function () {
    const res = origShowModal.apply(this, arguments);
    if (this.id === "rbV6Dlg") setTimeout(enhancePlansModal, 30);
    return res;
  };
})();`;

const jsBlock = `<script id="rb-payments-v8-js">\n${clientCode}\n</script>`;

for (const file of files) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(file, path.join('backups', 'payments-v8', `${path.basename(file)}-${stamp}.html`));
  let html = fs.readFileSync(file, 'utf8');
  html = html.replace(/<style[^>]*id=["']rb-payments-v8-css["'][^>]*>[\s\S]*?<\/style>\s*/gi, '');
  html = html.replace(/<script[^>]*id=["']rb-payments-v8-js["'][^>]*>[\s\S]*?<\/script>\s*/gi, '');
  html = html.includes('</head>') ? html.replace('</head>', `${cssBlock}\n</head>`) : `${cssBlock}\n${html}`;
  html = html.includes('</body>') ? html.replace('</body>', `${jsBlock}\n</body>`) : `${html}\n${jsBlock}`;
  fs.writeFileSync(file, html, 'utf8');
  console.log('Upgraded payments v8 in', file);
}
