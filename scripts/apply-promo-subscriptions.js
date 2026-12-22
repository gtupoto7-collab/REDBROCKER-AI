const fs = require('fs');
const srvPath = 'server.js';
if (!fs.existsSync(srvPath)) process.exit(0);
let code = fs.readFileSync(srvPath, 'utf8');

if (!code.includes('RB_PROMO_CAP')) {
  const helper = `
const RB_PROMO_CAP = 1000;
const RB_FREE_AGENCY_BOT_LIMIT = 3;

function rbGetSubscriptionQuota(user, isBot) {
  const role = String(user?.role || '').toLowerCase();
  const plan = String(user?.plan || user?.subscription_plan || 'free').toLowerCase();
  if (role === 'admin' || String(user?.email || '').toLowerCase() === 'gtupoto7@gmail.com') {
    return { plan: 'admin', maxListings: Infinity, isPromoEligible: true };
  }
  if (plan === 'vip' || plan === 'vip_100') return { plan: 'vip', maxListings: 100, isPromoEligible: true };
  if (plan === 'monitoring' || plan === 'pro') return { plan: 'monitoring', maxListings: 250, isPromoEligible: true };
  if (plan === 'standard' || plan === 'agency') return { plan: 'standard', maxListings: 50, isPromoEligible: true };
  if (user || isBot) {
    return { plan: 'free_promo', maxListings: RB_FREE_AGENCY_BOT_LIMIT, isPromoEligible: true };
  }
  return { plan: 'guest', maxListings: 3, isPromoEligible: false };
}

async function rbEvaluateListingQuota({ db, user, isBot }) {
  let totalPromoCount = 0;
  let ownerCount = 0;
  const ownerKey = user?.email ? String(user.email).toLowerCase() : (isBot ? 'bot' : '');

  if (db && typeof db.query === 'function') {
    try {
      const capRes = await db.query("SELECT COUNT(*)::int AS c FROM listings WHERE COALESCE(is_promo, true) = true");
      totalPromoCount = capRes.rows?.[0]?.c ?? 0;
      if (ownerKey) {
        const ownRes = await db.query(
          'SELECT COUNT(*)::int AS c FROM listings WHERE LOWER(COALESCE(owner_email, \'\')) = $1',
          [ownerKey]
        );
        ownerCount = ownRes.rows?.[0]?.c ?? 0;
      }
    } catch (_) {}
  }

  const quota = rbGetSubscriptionQuota(user, isBot);
  const promoPoolOpen = totalPromoCount < RB_PROMO_CAP;
  const canUsePromo = quota.isPromoEligible && promoPoolOpen && ownerCount < RB_FREE_AGENCY_BOT_LIMIT;
  const withinPlan = ownerCount < quota.maxListings;

  return {
    allowed: quota.plan === 'admin' || canUsePromo || (quota.plan !== 'free_promo' && withinPlan),
    promoPoolOpen,
    totalPromoCount,
    promoRemaining: Math.max(0, RB_PROMO_CAP - totalPromoCount),
    ownerCount,
    quota
  };
}

app.get('/api/subscriptions/quota', async (req, res) => {
  const user = req.rbUser || req.user || null;
  const isBot = Boolean(req.headers['x-bot-token'] || req.headers['x-app-bot-token']);
  const db = typeof rbGetPgPool === 'function' ? rbGetPgPool() : (typeof pgPool !== 'undefined' ? pgPool : null);
  const info = await rbEvaluateListingQuota({ db, user, isBot });
  res.json({ ok: true, ...info });
});
`;
  const anchor = 'app.listen(';
  code = code.includes(anchor) ? code.replace(anchor, helper + '\n' + anchor) : code + '\n' + helper;
  fs.writeFileSync(srvPath, code, 'utf8');
  console.log('OK: Added promo 3-listing / 1000-cap subscription quota helper to server.js');
}
