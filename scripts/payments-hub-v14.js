const fs = require('fs');
const path = require('path');

const files = ['index.html', 'public/index.html'].filter((f) => fs.existsSync(f));
if (!files.length) {
  console.error('No index.html found');
  process.exit(1);
}

const cssBlock = `<style id="rb-payments-hub-v14-css">
  .rb-pay-hub {
    margin-top: 16px;
    padding: 16px;
    border-radius: 14px;
    background: linear-gradient(145deg, rgba(11, 17, 32, 0.96), rgba(20, 29, 52, 0.94));
    border: 1px solid rgba(255, 209, 102, 0.45);
    color: #f8fafc;
  }
  .rb-pay-tabs {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 8px;
    margin-bottom: 14px;
  }
  .rb-pay-tab {
    padding: 10px 12px;
    border-radius: 10px;
    border: 1px solid rgba(148, 163, 184, 0.35);
    background: rgba(6, 10, 19, 0.85);
    color: #e2e8f0;
    font-weight: 800;
    font-size: 13px;
    cursor: pointer;
    transition: 0.16s ease;
  }
  .rb-pay-tab.active {
    border-color: #ffd166;
    background: linear-gradient(135deg, #ffd166, #f59e0b);
    color: #060911;
    box-shadow: 0 0 18px rgba(245, 158, 11, 0.35);
  }
  .rb-pay-panel {
    display: none;
    padding: 14px;
    border-radius: 12px;
    background: rgba(6, 10, 19, 0.78);
    border: 1px solid rgba(255, 209, 102, 0.25);
  }
  .rb-pay-panel.active {
    display: block;
  }
  .rb-pay-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
    margin-top: 10px;
  }
  .rb-pay-box {
    padding: 12px;
    border-radius: 10px;
    background: rgba(15, 23, 42, 0.9);
    border: 1px solid rgba(148, 163, 184, 0.28);
  }
  .rb-pay-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 10px;
  }
  .rb-pay-btn {
    padding: 9px 14px;
    border-radius: 9px;
    border: 1px solid rgba(255, 209, 102, 0.65);
    background: linear-gradient(135deg, #1e293b, #0f172a);
    color: #fff8dc;
    font-weight: 700;
    font-size: 13px;
    cursor: pointer;
    text-decoration: none;
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .rb-pay-btn.gold {
    background: linear-gradient(135deg, #ffd166, #f59e0b);
    color: #060911;
    border-color: #fff3c4;
  }
  .rb-pay-btn.crimson {
    background: linear-gradient(135deg, #ff3b5c, #be123c);
    color: #ffffff;
    border-color: #fda4af;
  }
  .rb-pay-mono {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 12px;
    word-break: break-all;
    color: #ffd166;
    background: rgba(2, 6, 23, 0.85);
    padding: 8px 10px;
    border-radius: 8px;
    border: 1px solid rgba(255, 209, 102, 0.25);
    margin-top: 6px;
  }
  @media (max-width: 720px) {
    .rb-pay-tabs, .rb-pay-grid {
      grid-template-columns: 1fr;
    }
  }
</style>`;

const clientCode = `(function () {
  if (window.__rbPaymentsHubV14Ready) return;
  window.__rbPaymentsHubV14Ready = true;

  var PAYPAL_HOSTED_ID = "MF7QQZCLSA94A";
  var KEEPER_ADDR = "UQBOxLg-Vq86U_y1oJyUFTmvn6tedptaPQ4d3CDUq402T_7H";
  var KEEPER_ID = "#2RST5X8ZET24W";
  var TG_BOT = "redsecred_bot";

  function getSelectedPlan() {
    var active = document.querySelector("[data-rb-plan].active, [data-plan].active");
    if (active) {
      var p = String(active.getAttribute("data-rb-plan") || active.getAttribute("data-plan") || "");
      if (p.indexOf("12") >= 0) return { code: "FULL", eur: 12, stars: 650, ton: 3.5 };
      if (p.indexOf("7") >= 0) return { code: "NORMAL", eur: 7, stars: 380, ton: 2.1 };
    }
    return { code: "STANDARD", eur: 3, stars: 170, ton: 1.0 };
  }

  function copyText(txt, label) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).catch(function () {});
    }
    alert((label || "Kopirano") + ": " + txt);
  }

  function notifyBackendPlan(method, refCode, plan) {
    var payload = {
      method: method,
      refCode: refCode,
      plan: plan.code,
      amountEur: plan.eur,
      keeperId: KEEPER_ID,
      timestamp: new Date().toISOString()
    };
    try {
      localStorage.setItem("rb_last_payment_v14", JSON.stringify(payload));
    } catch (e) {}
    if (typeof fetch === "function") {
      fetch("/api/payments/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload)
      }).catch(function () {});
    }
  }

  function renderPayPalSdkContainer(container) {
    if (!container) return;
    container.innerHTML = "";
    var plan = getSelectedPlan();
    var hostedUrl = "https://www.paypal.com/ncp/payment/" + PAYPAL_HOSTED_ID + "?amount=" + encodeURIComponent(plan.eur + ".00") + "&currency=EUR";

    var linkBtn = document.createElement("a");
    linkBtn.className = "rb-pay-btn gold";
    linkBtn.href = hostedUrl;
    linkBtn.target = "_blank";
    linkBtn.rel = "noopener noreferrer";
    linkBtn.textContent = "PayPal Hosted (" + plan.eur + " EUR • " + PAYPAL_HOSTED_ID + ")";
    container.appendChild(linkBtn);

    var cardBtn = document.createElement("button");
    cardBtn.type = "button";
    cardBtn.className = "rb-pay-btn crimson";
    cardBtn.textContent = "Debitna / Kreditna karta (Visa / MC)";
    cardBtn.onclick = function () {
      window.open(hostedUrl + "&fundingSource=card", "_blank", "noopener,noreferrer");
    };
    container.appendChild(cardBtn);

    if (window.paypal && typeof window.paypal.HostedButtons === "function") {
      var sdkDiv = document.createElement("div");
      sdkDiv.id = "paypal-hosted-button-" + PAYPAL_HOSTED_ID;
      sdkDiv.style.marginTop = "10px";
      container.appendChild(sdkDiv);
      try {
        window.paypal.HostedButtons({ hostedButtonId: PAYPAL_HOSTED_ID }).render("#paypal-hosted-button-" + PAYPAL_HOSTED_ID);
      } catch (e) {}
    }
  }

  function buildHub() {
    var modals = Array.prototype.slice.call(document.querySelectorAll(".modal, [role='dialog'], .rb-modal"));
    var target = modals.find(function (m) {
      var txt = (m.textContent || "");
      return txt.indexOf("Abonamenti") >= 0 || txt.indexOf("TON Keeper") >= 0 || txt.indexOf("PayPal") >= 0;
    });
    var host = target ? (target.querySelector(".modal-body, .rb-modal-body") || target) : null;
    if (!host || document.getElementById("rbPaymentsHubV14")) return;

    var plan = getSelectedPlan();
    var hub = document.createElement("div");
    hub.id = "rbPaymentsHubV14";
    hub.className = "rb-pay-hub";
    hub.innerHTML =
      '<div class="rb-pay-tabs">' +
        '<button type="button" class="rb-pay-tab active" data-tab="paypal">1. PayPal + Debitni karti</button>' +
        '<button type="button" class="rb-pay-tab" data-tab="keeper">2. TON Keeper (Kripto)</button>' +
        '<button type="button" class="rb-pay-tab" data-tab="stars">3. Telegram Stars</button>' +
      '</div>' +
      '<div class="rb-pay-panel active" data-panel="paypal">' +
        '<strong>Oficialen PayPal Hosted Button &amp; Debitni karti (EUR)</strong>' +
        '<div class="rb-pay-grid">' +
          '<div class="rb-pay-box">' +
            '<div>PayPal balans / Hosted ID: <strong>' + PAYPAL_HOSTED_ID + '</strong></div>' +
            '<div id="rbPaypalSdkHost" class="rb-pay-actions"></div>' +
          '</div>' +
          '<div class="rb-pay-box">' +
            '<div>Potvurjdenie na plashtane s karta / PayPal</div>' +
            '<input id="rbPayRefInput" type="text" placeholder="Transaction / Receipt ID" style="width:100%;margin-top:8px;padding:8px;border-radius:8px;border:1px solid #475569;background:#020617;color:#fff;">' +
            '<div class="rb-pay-actions">' +
              '<button type="button" class="rb-pay-btn gold" id="rbConfirmCardBtn">Aktiviram plana sled plashtane</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="rb-pay-panel" data-panel="keeper">' +
        '<strong>TON Keeper Direktno Plashtane</strong>' +
        '<div class="rb-pay-mono">' + KEEPER_ADDR + '</div>' +
        '<div class="rb-pay-actions">' +
          '<button type="button" class="rb-pay-btn" id="rbCopyKeeperAddr">Kopiray adres</button>' +
          '<button type="button" class="rb-pay-btn" id="rbCopyKeeperMemo">Kopiray Memo (' + KEEPER_ID + ')</button>' +
          '<a class="rb-pay-btn gold" id="rbOpenKeeperLink" target="_blank" rel="noopener noreferrer" href="ton://transfer/' + KEEPER_ADDR + '?text=' + encodeURIComponent(KEEPER_ID) + '">Otvori TON Keeper</a>' +
          '<button type="button" class="rb-pay-btn crimson" id="rbVerifyKeeperBtn">Izprati TX za proverka</button>' +
        '</div>' +
      '</div>' +
      '<div class="rb-pay-panel" data-panel="stars">' +
        '<strong>Telegram Stars prez @' + TG_BOT + '</strong>' +
        '<div class="rb-pay-actions">' +
          '<a class="rb-pay-btn gold" target="_blank" rel="noopener noreferrer" href="https://t.me/' + TG_BOT + '?start=plan_' + plan.code.toLowerCase() + '">Plati Stars v @' + TG_BOT + '</a>' +
        '</div>' +
      '</div>';

    host.appendChild(hub);

    hub.querySelectorAll(".rb-pay-tab").forEach(function (tab) {
      tab.addEventListener("click", function () {
        var key = tab.getAttribute("data-tab");
        hub.querySelectorAll(".rb-pay-tab").forEach(function (t) { t.classList.toggle("active", t === tab); });
        hub.querySelectorAll(".rb-pay-panel").forEach(function (p) { p.classList.toggle("active", p.getAttribute("data-panel") === key); });
        if (key === "paypal") renderPayPalSdkContainer(document.getElementById("rbPaypalSdkHost"));
      });
    });

    renderPayPalSdkContainer(document.getElementById("rbPaypalSdkHost"));

    document.getElementById("rbCopyKeeperAddr").onclick = function () { copyText(KEEPER_ADDR, "TON Keeper adres"); };
    document.getElementById("rbCopyKeeperMemo").onclick = function () { copyText(KEEPER_ID, "Memo / ID"); };
    document.getElementById("rbConfirmCardBtn").onclick = function () {
      var ref = (document.getElementById("rbPayRefInput").value || "").trim();
      if (!ref) { alert("Vuvedi Transaction / Receipt ID ot PayPal ili bankata."); return; }
      notifyBackendPlan("paypal_card", ref, getSelectedPlan());
      alert("Zayavkata za aktivaciya e izpratena (" + ref + ").");
    };
    document.getElementById("rbVerifyKeeperBtn").onclick = function () {
      var tx = prompt("Postavi TON TX hash / komentar za proverka:");
      if (!tx) return;
      notifyBackendPlan("ton_keeper", tx.trim(), getSelectedPlan());
      alert("TON TX e izpraten za proverka.");
    };
  }

  var obs = new MutationObserver(function () { buildHub(); });
  if (document.documentElement) {
    obs.observe(document.documentElement, { childList: true, subtree: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", buildHub);
  else buildHub();
})();`;

const jsBlock = `<script id="rb-payments-hub-v14-js">\n${clientCode}\n</script>`;

for (const file of files) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(file, path.join('backups', 'payments-hub-v14', `${path.basename(file)}-${stamp}.html`));
  let html = fs.readFileSync(file, 'utf8');
  html = html.replace(/<style[^>]*id=["']rb-payments-hub-v14-css["'][^>]*>[\s\S]*?<\/style>\s*/gi, '');
  html = html.replace(/<script[^>]*id=["']rb-payments-hub-v14-js["'][^>]*>[\s\S]*?<\/script>\s*/gi, '');
  html = html.includes('</head>') ? html.replace('</head>', `${cssBlock}\n</head>`) : `${cssBlock}\n${html}`;
  html = html.includes('</body>') ? html.replace('</body>', `${jsBlock}\n</body>`) : `${html}\n${jsBlock}`;
  fs.writeFileSync(file, html, 'utf8');
  console.log('Injected payments hub v14 in', file);
}
