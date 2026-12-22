const fs = require('fs');
const path = require('path');

const srvPath = 'server.js';
if (!fs.existsSync(srvPath)) process.exit(0);

let code = fs.readFileSync(srvPath, 'utf8');

// 1. Разширяваме проверката за админ имейл в bootstrap ендпойнта (ако съществува)
if (code.includes("email !== 'gtupoto7@gmail.com'")) {
  code = code.replace(
    "if (email !== 'gtupoto7@gmail.com')",
    "if (!['gtupoto7@gmail.com', 'danizzr600@gmail.com'].includes(email))"
  );
}

// 2. Разширяваме квотата за админ в rbGetSubscriptionQuota (ако съществува)
if (code.includes("String(user?.email || '').toLowerCase() === 'gtupoto7@gmail.com'")) {
  code = code.replace(
    "String(user?.email || '').toLowerCase() === 'gtupoto7@gmail.com'",
    "['gtupoto7@gmail.com', 'danizzr600@gmail.com'].includes(String(user?.email || '').toLowerCase())"
  );
}

// 3. Добавяме директна промоция на danizzr600@gmail.com при старт (ако го има в users.json / PG)
if (!code.includes('RB_PROMOTE_DANIZZR600_ADMIN')) {
  const hook = `
// RB_PROMOTE_DANIZZR600_ADMIN
(async function rbEnsureSecondAdmin() {
  const targetEmail = 'danizzr600@gmail.com';
  try {
    const db = typeof rbGetPgPool === 'function' ? rbGetPgPool() : (typeof pgPool !== 'undefined' ? pgPool : null);
    if (db && typeof db.query === 'function') {
      await db.query(
        "UPDATE broker_users SET role = 'admin', account_type = 'admin', plan = 'vip', updated_at = NOW() WHERE LOWER(email) = $1",
        [targetEmail]
      ).catch(() => {});
    }
  } catch (_) {}

  try {
    const usersPath = path.join(__dirname, 'data', 'users.json');
    if (fs.existsSync(usersPath)) {
      const users = JSON.parse(fs.readFileSync(usersPath, 'utf8'));
      if (Array.isArray(users)) {
        let changed = false;
        for (const u of users) {
          if (String(u?.email || '').toLowerCase() === targetEmail) {
            u.role = 'admin';
            u.accountType = 'admin';
            u.plan = 'vip';
            u.updatedAt = new Date().toISOString();
            changed = true;
          }
        }
        if (changed) fs.writeFileSync(usersPath, JSON.stringify(users, null, 2), 'utf8');
      }
    }
  } catch (_) {}
})();
`;
  const anchor = 'app.listen(';
  code = code.includes(anchor) ? code.replace(anchor, hook + '\n' + anchor) : code + '\n' + hook;
}

fs.writeFileSync(srvPath, code, 'utf8');
console.log('OK: Promoted danizzr600@gmail.com admin rules in server.js');
