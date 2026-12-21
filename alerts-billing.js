const express = require('express');
const router = express.Router();

const PLANS = {
  '1m': { label: '1 месец', months: 1, price: 3 },
  '6m': { label: '6 месеца', months: 6, price: 15 },
  '1y': { label: '1 година', months: 12, price: 30 }
};

function addMonths(date, months) {
  const d = new Date(date);
  d.setMonth(d.getMonth() + months);
  return d;
}

module.exports = function createAlertsRouter(pool) {
  // Списък с пакети
  router.get('/plans', (req, res) => {
    res.json(PLANS);
  });

  // Статус на абонамента (зелено/червено + срок)
  router.get('/status/:userId', async (req, res) => {
    try {
      const { userId } = req.params;
      const { rows } = await pool.query(
        `SELECT * FROM alert_subscriptions
         WHERE user_id = $1 AND status = 'active' AND expires_at > NOW()
         ORDER BY expires_at DESC LIMIT 1`,
        [userId]
      );
      if (!rows.length) {
        return res.json({ active: false, color: 'green', label: 'Активирай известия', expires_at: null });
      }
      res.json({
        active: true,
        color: 'red',
        label: 'Активен абонамент',
        plan: rows[0].plan,
        expires_at: rows[0].expires_at
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // Активация след успешно PayPal плащане
  router.post('/activate', async (req, res) => {
    try {
      const { userId, plan, paypalOrderId } = req.body;
      const selected = PLANS[plan];
      if (!userId || !selected) {
        return res.status(400).json({ error: 'Невалиден потребител или пакет.' });
      }

      const expiresAt = addMonths(new Date(), selected.months);
      await pool.query(
        `INSERT INTO alert_subscriptions (user_id, plan, price_eur, status, paypal_order_id, expires_at)
         VALUES ($1, $2, $3, 'active', $4, $5)`,
        [userId, plan, selected.price, paypalOrderId || 'manual', expiresAt]
      );

      res.json({
        ok: true,
        active: true,
        color: 'red',
        plan: selected.label,
        expires_at: expiresAt
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // Запазване на критерии за търсен имот
  router.post('/watch', async (req, res) => {
    try {
      const {
        userId, deal_type, city_or_village, owner_only,
        property_type, min_sqm, max_price_eur, telegram_chat_id, phone
      } = req.body;

      const { rows } = await pool.query(
        `INSERT INTO property_alerts
         (user_id, deal_type, city_or_village, owner_only, property_type, min_sqm, max_price_eur, telegram_chat_id, phone)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
         RETURNING *`,
        [
          userId, deal_type || null, city_or_village || null, !!owner_only,
          property_type || null, min_sqm || null, max_price_eur || null,
          telegram_chat_id || null, phone || null
        ]
      );
      res.json({ ok: true, alert: rows[0] });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // Проверка и известие при нова обява
  async function notifyMatchingAlerts(listing) {
    const botToken = process.env.BOT_OFFICIAL_TOKEN;
    const { rows } = await pool.query(`
      SELECT a.*
      FROM property_alerts a
      INNER JOIN alert_subscriptions s
        ON s.user_id = a.user_id AND s.status = 'active' AND s.expires_at > NOW()
      WHERE a.active = TRUE
        AND (a.deal_type IS NULL OR LOWER(a.deal_type) = LOWER($1))
        AND (a.city_or_village IS NULL OR LOWER($2) LIKE '%' || LOWER(a.city_or_village) || '%')
        AND (a.owner_only = FALSE OR $3 = TRUE)
        AND (a.min_sqm IS NULL OR $4 >= a.min_sqm)
        AND (a.max_price_eur IS NULL OR $5 <= a.max_price_eur)
    `, [
      listing.deal_type || '',
      listing.location || listing.city || '',
      !!listing.is_owner,
      Number(listing.sqm || 0),
      Number(listing.price_eur || 0)
    ]);

    if (!botToken || !rows.length) return { matched: rows.length, sent: 0 };

    let sent = 0;
    for (const alert of rows) {
      if (!alert.telegram_chat_id) continue;
      const text =
        `🔔 Ново съвпадение за вашия имот!\n` +
        `📍 ${listing.location || listing.city || 'Имот'}\n` +
        `💰 Цена: ${listing.price_eur} €\n` +
        `📐 Площ: ${listing.sqm || '-'} кв.м.\n` +
        `🔗 Виж обявата в REDBROCKER-AI`;

      await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: alert.telegram_chat_id, text })
      }).then(() => { sent++; }).catch(() => {});
    }
    return { matched: rows.length, sent };
  }

  router.notifyMatchingAlerts = notifyMatchingAlerts;
  return router;
};
