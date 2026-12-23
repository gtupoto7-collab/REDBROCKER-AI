#!/usr/bin/env bash

echo "================================="
echo " REDBROCKER-AI DATABASE CHECK"
echo "================================="

echo ""
echo "[1] Project directory"
pwd

echo ""
echo "[2] Database dependencies"
if [ -f package.json ]; then
  node -e '
    const p = require("./package.json");
    const deps = {
      ...p.dependencies,
      ...p.devDependencies
    };
    for (const [name, version] of Object.entries(deps)) {
      if (/sqlite|postgres|pg$|mongoose|mongodb|prisma|sequelize|knex|mysql|supabase/i.test(name)) {
        console.log(name, version);
      }
    }
  '
fi

echo ""
echo "[3] Database-related source files"
find . -maxdepth 3 -type f \
  \( -name "server.js" \
  -o -name "schema.prisma" \
  -o -name "*database*.js" \
  -o -name "*db*.js" \
  -o -name "*listing*.js" \
  -o -name "*property*.js" \) \
  -not -path "./node_modules/*"

echo ""
echo "[4] Database and listing references"
if [ -f server.js ]; then
  grep -nEi \
    'sqlite|postgres|mongoose|mongodb|prisma|sequelize|supabase|listings|properties|CREATE TABLE|app.listen' \
    server.js | head -80
fi

echo ""
echo "[5] Environment variable names only"
if [ -f .env ]; then
  sed -nE 's/^[[:space:]]*([A-Za-z_][A-Za-z0-9_]*)=.*/\1/p' .env |
    grep -Ei 'DATABASE|DB_|POSTGRES|MONGO|SUPABASE' || true
fi

echo ""
echo "================================="
echo " CHECK COMPLETE"
echo "================================="
