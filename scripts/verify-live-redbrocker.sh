#!/usr/bin/env bash
set -euo pipefail

BASE_URL="${1:-https://redbrocker-ai.onrender.com}"

echo "=== 1. Git local status ==="
git status -s || true
git log -n 3 --oneline || true

echo ""
echo "=== 2. Routes & HTTP headers ==="
for path in "/" "/obyavi" "/registraciya" "/abonamenti" "/podkrepa" "/promociq-bonus" "/rb-pages.js" "/icon-sherlock-dog.svg"; do
  code=$(curl -s -o /dev/null -w "%{http_code}" "${BASE_URL}${path}")
  echo "$path -> HTTP $code"
done

echo ""
echo "=== 3. Quota & listings API ==="
curl -s -i "${BASE_URL}/api/subscriptions/quota" | head -n 25 || true
echo ""
curl -s -i "${BASE_URL}/api/listings" | head -n 25 || true

echo ""
echo "=== 4. Secret vault must reject unauthenticated callers ==="
vault_code=$(curl -s -o /dev/null -w "%{http_code}" -X POST -H "Content-Type: application/json" -d '{"code":"test"}' "${BASE_URL}/api/admin/vault/unlock")
echo "/api/admin/vault/unlock (no auth) -> HTTP $vault_code (expected 401 or 403)"
