const SUBSCRIPTION_PLANS = Object.freeze({
  free: {
    code: 'free',
    audience: 'guest',
    requiresRegistration: false,
    priorityRank: 0,
    pricesEur: { '1m': 0, '6m': 0, '1y': 0 },
    days: { '1m': 30, '6m': 180, '1y': 365 },
    features: ['free_publish']
  },
  standard: {
    code: 'standard',
    audience: 'agency_broker',
    requiresRegistration: true,
    priorityRank: 1,
    pricesEur: { '1m': 3, '6m': 15, '1y': 30 },
    days: { '1m': 30, '6m': 180, '1y': 365 },
    features: ['publish_listings']
  },
  monitor: {
    code: 'monitor',
    audience: 'agency_broker',
    requiresRegistration: true,
    priorityRank: 1,
    pricesEur: { '1m': 6, '6m': 20, '1y': 45 },
    days: { '1m': 30, '6m': 180, '1y': 365 },
    features: ['category_alerts', 'full_monitoring']
  },
  vip_top100: {
    code: 'vip_top100',
    audience: 'agency_broker',
    requiresRegistration: true,
    priorityRank: 100,
    slotLimit: 100,
    waitlistWhenFull: true,
    pricesEur: { '1m': 8, '6m': 50, '1y': 120 },
    days: { '1m': 30, '6m': 180, '1y': 365 },
    features: ['top_list_with_photos', 'app_and_web_priority', 'publish_listings']
  }
});

function getPlanQuote(tier, term) {
  const plan = SUBSCRIPTION_PLANS[tier];
  if (!plan) return null;
  if (tier === 'free') {
    return { tier, term: 'free', priceEur: 0, days: null, priorityRank: 0 };
  }
  if (!Object.prototype.hasOwnProperty.call(plan.pricesEur, term)) {
    return null;
  }
  return {
    tier,
    term,
    priceEur: plan.pricesEur[term],
    days: plan.days[term],
    priorityRank: plan.priorityRank,
    slotLimit: plan.slotLimit || null,
    waitlistWhenFull: Boolean(plan.waitlistWhenFull)
  };
}

function sortListingsWithVipFirst(listings = []) {
  return [...listings].sort((a, b) => {
    const vipA = a.isVipTop100 || a.is_vip_top100 || Number(a.priority_rank || a.priorityRank || 0) >= 100 ? 1 : 0;
    const vipB = b.isVipTop100 || b.is_vip_top100 || Number(b.priority_rank || b.priorityRank || 0) >= 100 ? 1 : 0;
    if (vipB !== vipA) return vipB - vipA;
    const dateA = new Date(a.created_at || a.createdAt || 0).getTime();
    const dateB = new Date(b.created_at || b.createdAt || 0).getTime();
    return dateB - dateA;
  });
}

module.exports = {
  SUBSCRIPTION_PLANS,
  getPlanQuote,
  sortListingsWithVipFirst
};
