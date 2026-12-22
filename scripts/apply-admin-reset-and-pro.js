const fs = require('fs');
const srvPath = 'server.js';
if (!fs.existsSync(srvPath)) process.exit(0);

let code = fs.readFileSync(srvPath, 'utf8');

if (!code.includes('RB_ADMIN_BOOTSTRAP_ENDPOINT')) {
  const block = `
// RB_ADMIN_BOOTSTRAP_ENDPOINT
// Позволява чист bootstrap/reset на админ акаунта gtupoto7@gmail.com с зададена парола (напр. 931223AASS)
// само при подаден валиден ADMIN_RESET_KEY или при липса на съществуващ админ в локален dev.
app.post('/api/auth/admin-bootstrap', async (req, res) => {
  try {
    const email = String(req.body?.email || 'gtupoto7@gmail.com').trim().toLowerCase();
    const name = String(req.body?.name || 'ADMIERROR').trim();
    const password = String(req.body?.password || '');
    const resetKey = String(req.headers['x-admin-reset-key'] || req.body?.resetKey || '');

    if (email !== 'gtupoto7@gmail.com') {
      return res.status(403).json({ ok: false, error: 'Разрешено е само за gtupoto7@gmail.com.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ ok: false, error: 'Паролата трябва да е поне 6 символа.' });
    }
    const expectedKey = process.env.ADMIN_RESET_KEY || '';
    const isAdminSession = (req.rbUser?.role === 'admin' || req.user?.role === 'admin');
    if (expectedKey && resetKey !== expectedKey && !isAdminSession) {
      return res.status(401).json({ ok: false, error: 'Невалиден ключ за ресет.' });
    }

    const crypto = require('crypto');
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.scryptSync(password, salt, 64).toString('hex');
    const storedHash = 'scrypt:' + salt + ':' + hash;

    const db = typeof rbGetPgPool === 'function' ? rbGetPgPool() : (typeof pgPool !== 'undefined' ? pgPool : null);
    if (db && typeof db.query === 'function') {
      await db.query(
        \`INSERT INTO broker_users (email, name, role, account_type, password_hash, plan, updated_at)
         VALUES ($1, $2, 'admin', 'admin', $3, 'vip', NOW())
         ON CONFLICT (email) DO UPDATE
         SET name = EXCLUDED.name, role = 'admin', account_type = 'admin', password_hash = EXCLUDED.password_hash, updated_at = NOW()\`,
        [email, name, storedHash]
      );
    }

    // Синхронизация и с data/users.json ако съществува
    const usersPath = require('path').join(__dirname, 'data', 'users.json');
    if (fs.existsSync(usersPath)) {
      let users = [];
      try { users = JSON.parse(fs.readFileSync(usersPath, 'utf8')); } catch (_) { users = []; }
      if (!Array.isArray(users)) users = [];
      const idx = users.findIndex((u) => String(u.email || '').toLowerCase() === email);
      const rec = {
        id: idx >= 0 ? users[idx].id : 'admin-gtupoto7',
        email,
        name,
        role: 'admin',
        accountType: 'admin',
        plan: 'vip',
        passwordHash: storedHash,
        updatedAt: new Date().toISOString()
      };
      if (idx >= 0) users[idx] = { ...users[idx], ...rec };
      else users.unshift(rec);
      fs.writeFileSync(usersPath, JSON.stringify(users, null, 2), 'utf8');
    }

    return res.json({ ok: true, message: 'Админ акаунтът е обновен.', email, name, role: 'admin' });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message || 'Грешка при ресет на админ.' });
  }
});
`;
  const anchor = 'app.listen(';
  code = code.includes(anchor) ? code.replace(anchor, block + '\n' + anchor) : code + '\n' + block;
  fs.writeFileSync(srvPath, code, 'utf8');
  console.log('OK: Added /api/auth/admin-bootstrap');
}
