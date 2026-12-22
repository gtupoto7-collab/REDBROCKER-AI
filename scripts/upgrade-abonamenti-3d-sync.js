const fs = require('fs');

// 1. Server.js: endpoint za sinhronizaciya na izbran plan / pending checkout (bez da aktivira platen plan bez potvrdenie)
const srvPath = 'server.js';
if (fs.existsSync(srvPath)) {
  let srv = fs.readFileSync(srvPath, 'utf8');
  if (!srv.includes('RB_SUBSCRIPTIONS_SELECT_SYNC')) {
    const ep = `
// RB_SUBSCRIPTIONS_SELECT_SYNC
app.post('/api/subscriptions/select', (req, res) => {
  const plan = String(req.body?.plan || 'standard').toLowerCase();
  const prices = { standard: 3, monitoring: 6, vip: 8, vip_top_100: 50, agency_monitoring: 30, agency_standard: 20 };
  const amount = prices[plan] || Number(req.body?.amount) || 3;
  const user = req.rbUser || req.user || req.session?.user || null;
  return res.json({
    ok: true,
    status: 'pending_paypal_verification',
    plan,
    amount,
    currency: 'EUR',
    userEmail: user?.email || null,
    note: 'Плащането се потвърждава от PayPal webhook/order преди активиране на плана.'
  });
});
`;
    const anchor = 'app.listen(';
    srv = srv.includes(anchor) ? srv.replace(anchor, ep + '\n' + anchor) : srv + '\n' + ep;
    fs.writeFileSync(srvPath, srv, 'utf8');
    console.log('OK: Added /api/subscriptions/select sync endpoint to server.js');
  }
}

// 2. public/abonamenti.html: 3D brutalna vizia, sinhronizaciya i PayPal butoni
const abPath = 'public/abonamenti.html';
if (fs.existsSync(abPath)) {
  const html = `<!doctype html>
<html lang="bg">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Red Broker — Abonamenti i PayPal (3D)</title>
  <link rel="stylesheet" href="/styles.css" />
  <style id="rb-abonamenti-3d-css">
    body {
      background: radial-gradient(circle at 12% 10%, rgba(245, 158, 11, 0.22), transparent 40%),
                  radial-gradient(circle at 88% 18%, rgba(239, 68, 68, 0.22), transparent 42%),
                  radial-gradient(circle at 50% 95%, rgba(56, 189, 248, 0.16), transparent 45%),
                  #07090f !important;
      color: #f8fafc !important;
      font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
    }
    .rb-topbar, .rb-topbar a, .rb-topbar button { color: #f8fafc !important; }
    .rb-topbar {
      background: linear-gradient(180deg, rgba(17, 24, 39, 0.96), rgba(9, 13, 22, 0.98)) !important;
      border-bottom: 1px solid rgba(245, 158, 11, 0.35) !important;
    }
    .rb-3d-wrap { max-width: 1140px; margin: 20px auto; padding: 0 14px 40px; perspective: 1200px; }
    .rb-3d-panel {
      background: linear-gradient(160deg, rgba(20, 27, 45, 0.95), rgba(9, 13, 22, 0.98));
      border: 1px solid rgba(245, 158, 11, 0.35);
      border-radius: 18px;
      padding: 18px;
      margin-top: 16px;
      box-shadow: 0 20px 48px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.12);
      transform-style: preserve-3d;
      transition: transform 0.2s ease, border-color 0.2s ease;
    }
    .rb-3d-panel:hover { border-color: #fbbf24; }
    .rb-3d-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 14px; }
    .rb-3d-card {
      background: linear-gradient(155deg, rgba(30, 41, 59, 0.94), rgba(15, 23, 42, 0.98));
      border: 1px solid rgba(251, 191, 36, 0.35);
      border-radius: 16px;
      padding: 16px;
      box-shadow: 0 14px 32px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.14);
      transform-style: preserve-3d;
      transition: transform 0.18s ease, box-shadow 0.18s ease;
    }
    .rb-3d-card:hover { box-shadow: 0 24px 50px rgba(251, 191, 36, 0.22); }
    .rb-3d-btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 6px;
      padding: 10px 16px; border-radius: 11px; font-weight: 700; font-size: 13px;
      color: #fff; background: linear-gradient(180deg, #ef4444, #991b1b);
      border: 1px solid #fbbf24; cursor: pointer; text-decoration: none;
      box-shadow: 0 5px 0 #450a0a, 0 12px 24px rgba(220, 38, 38, 0.35);
      transform: translateY(0); transition: transform 0.12s ease, box-shadow 0.12s ease;
    }
    .rb-3d-btn:hover { transform: translateY(-2px); }
    .rb-3d-btn:active { transform: translateY(3px); box-shadow: 0 2px 0 #450a0a; }
    .rb-3d-btn-pp {
      background: linear-gradient(180deg, #0284c7, #0070ba);
      border-color: #7dd3fc;
      box-shadow: 0 5px 0 #082f49, 0 12px 24px rgba(2, 132, 199, 0.4);
    }
    .rb-3d-input {
      background: rgba(7, 11, 20, 0.92); color: #f8fafc;
      border: 1px solid rgba(148, 163, 184, 0.45); border-radius: 10px; padding: 10px 12px;
    }
    .rb-sync-bar {
      display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap;
      padding: 12px 14px; border-radius: 12px; background: rgba(15, 23, 42, 0.9);
      border: 1px solid rgba(56, 189, 248, 0.4); margin-top: 10px; font-size: 13px;
    }
  </style>
</head>
<body>
  <div id="rbMultiNav"></div>
  <main class="rb-3d-wrap">
    <h1 style="margin:0;color:#fef08a;">Abonamenti, Oferti i PayPal Sync (3D)</h1>
    <div class="rb-sync-bar">
      <span id="rbSyncStatus">Sinhronizaciya: proverka...</span>
      <button type="button" class="rb-3d-btn" onclick="rbSyncAll()">Sinhronizirai sega</button>
    </div>

    <section class="rb-3d-panel">
      <h2 style="margin:0 0 12px;color:#fbbf24;">Planove (3 EUR / 6 EUR / 8 EUR) i Agenciyni Oferti</h2>
      <div class="rb-3d-grid">
        <article class="rb-3d-card">
          <h3 style="margin:0 0 6px;color:#fef08a;">Standard (3 EUR)</h3>
          <p style="margin:0 0 12px;color:#cbd5e1;font-size:13px;">Razshireni limiti sled 3-te FREE promo obqvi.</p>
          <button type="button" class="rb-3d-btn" onclick="rbSelectOffer('standard', 'Standard 3 EUR', '3')">Aktivira za 3 EUR</button>
        </article>
        <article class="rb-3d-card">
          <h3 style="margin:0 0 6px;color:#fef08a;">Monitoring (6 EUR)</h3>
          <p style="margin:0 0 12px;color:#cbd5e1;font-size:13px;">Telegram i app signali za novi imoti po grad i tip.</p>
          <button type="button" class="rb-3d-btn" onclick="rbSelectOffer('monitoring', 'Monitoring 6 EUR', '6')">Aktivira za 6 EUR</button>
        </article>
        <article class="rb-3d-card">
          <h3 style="margin:0 0 6px;color:#fef08a;">VIP (8 EUR)</h3>
          <p style="margin:0 0 12px;color:#cbd5e1;font-size:13px;">Prioritet na nachalniya ekran i VIP karti.</p>
          <button type="button" class="rb-3d-btn" onclick="rbSelectOffer('vip', 'VIP 8 EUR', '8')">Aktivira za 8 EUR</button>
        </article>
        <article class="rb-3d-card">
          <h3 style="margin:0 0 6px;color:#fef08a;">VIP TOP 100 (Agencii)</h3>
          <p style="margin:0 0 12px;color:#cbd5e1;font-size:13px;">100 VIP pozicii + prioritet za agencii.</p>
          <button type="button" class="rb-3d-btn" onclick="rbSelectOffer('vip_top_100', 'VIP TOP 100', '50')">Aktivira za 50 EUR</button>
        </article>
      </div>
    </section>

    <section class="rb-3d-panel">
      <h2 style="margin:0 0 8px;color:#7dd3fc;">Realen PayPal buton (Abonament / Darenie)</h2>
      <p id="rbSelectedOfferText" style="margin:0 0 12px;font-weight:700;color:#fef08a;">Izbrana oferta: VIP 8 EUR (8 EUR)</p>
      <form id="rbRealPayPalForm" action="https://www.paypal.com/donate" method="post" target="_blank" style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
        <input type="hidden" name="business" value="gtupoto7@gmail.com" />
        <input type="hidden" name="currency_code" value="EUR" />
        <input type="hidden" name="item_name" id="rbPpItemName" value="REDBROCKER-AI VIP 8 EUR" />
        <input type="hidden" name="amount" id="rbPpAmount" value="8" />
        <button type="submit" class="rb-3d-btn rb-3d-btn-pp">Plati / Donate prez PayPal</button>
      </form>
    </section>

    <section class="rb-3d-panel">
      <h2 style="margin:0 0 6px;color:#fbbf24;">Donate za poluchavane na info za imoti po tursene</h2>
      <form id="rbInfoRequestForm" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px;margin-top:10px;">
        <input class="rb-3d-input" name="city" placeholder="Grad (napr. Varna / Sofia)" required />
        <input class="rb-3d-input" name="type" placeholder="Tip (napr. otdavane naem / kushta)" required />
        <input class="rb-3d-input" name="budget" placeholder="Byudjet EUR" />
        <input class="rb-3d-input" name="contact" placeholder="Telefon / Telegram / Email" required />
        <input class="rb-3d-input" name="amount" type="number" min="3" value="10" placeholder="Donate EUR" />
        <button type="submit" class="rb-3d-btn">Zapazi zayavka + PayPal Donate</button>
      </form>
      <p id="rbInfoRequestMsg" style="margin:10px 0 0;font-weight:700;color:#86efac;"></p>
    </section>
  </main>

  <script src="/rb-pages.js"></script>
  <script>
    (function () {
      function bindTilt() {
        document.querySelectorAll('.rb-3d-card').forEach((card) => {
          card.addEventListener('mousemove', (e) => {
            const r = card.getBoundingClientRect();
            const px = (e.clientX - r.left) / r.width - 0.5;
            const py = (e.clientY - r.top) / r.height - 0.5;
            card.style.transform = 'translateY(-4px) rotateX(' + (-py * 7).toFixed(2) + 'deg) rotateY(' + (px * 7).toFixed(2) + 'deg)';
          });
          card.addEventListener('mouseleave', () => { card.style.transform = ''; });
        });
      }
      bindTilt();

      window.rbSelectOffer = async function (planKey, label, amount) {
        document.getElementById('rbSelectedOfferText').textContent = 'Izbrana oferta: ' + label + ' (' + amount + ' EUR)';
        document.getElementById('rbPpItemName').value = 'REDBROCKER-AI ' + label;
        document.getElementById('rbPpAmount').value = String(amount);
        try {
          await fetch('/api/subscriptions/select', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ plan: planKey, amount: Number(amount) })
          });
        } catch (_) {}
      };

      window.rbSyncAll = async function () {
        const el = document.getElementById('rbSyncStatus');
        try {
          const [meR, qR] = await Promise.all([
            fetch('/api/auth/me', { credentials: 'include', cache: 'no-store' }),
            fetch('/api/subscriptions/quota', { credentials: 'include', cache: 'no-store' })
          ]);
          const me = meR.ok ? await meR.json() : {};
          const q = qR.ok ? await qR.json() : {};
          const u = me.user || me.account || null;
          el.textContent = 'Sinhronizirano • ' + (u ? (u.email + ' (' + (u.role || 'user') + ')') : 'Gost') + ' • Pool: ' + (q.totalPromoCount ?? 0) + '/1000';
        } catch (_) {
          el.textContent = 'Sinhronizaciya: offline/retry';
        }
      };

      document.getElementById('rbInfoRequestForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        const data = Object.fromEntries(fd.entries());
        try {
          await fetch('/api/alerts/subscribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify(data)
          });
        } catch (_) {}
        await window.rbSelectOffer('monitoring', 'Info za imot: ' + (data.city || '') + ' ' + (data.type || ''), data.amount || '10');
        document.getElementById('rbInfoRequestMsg').textContent = 'Zayavkata e sinhronizirana. Otvaryam PayPal Donate...';
        document.getElementById('rbRealPayPalForm').submit();
      });

      window.rbSyncAll();
    })();
  </script>
</body>
</html>`;
  fs.writeFileSync(abPath, html, 'utf8');
  console.log('OK: Upgraded public/abonamenti.html with 3D UI, buttons and server sync');
}
