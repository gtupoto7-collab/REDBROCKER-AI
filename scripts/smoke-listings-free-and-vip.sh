#!/usr/bin/env bash
set -euo pipefail

BASE_URL="${1:-https://redbrocker-ai.onrender.com}"
COOKIE_JAR="/tmp/rb_smoke_cookies.txt"
rm -f "$COOKIE_JAR"

echo "=== 1. Check quota before ==="
curl -s "${BASE_URL}/api/subscriptions/quota"
echo ""

echo "=== 2. Try posting 1 FREE listing (guest/owner) ==="
FREE_RESP=$(curl -s -w "\n%{http_code}" -c "$COOKIE_JAR" -b "$COOKIE_JAR" \
  -X POST -H "Content-Type: application/json" \
  -d '{
    "title": "TEST FREE — Dvustaen Mladost 1",
    "city": "Sofia",
    "type": "naem",
    "price": 550,
    "sqm": 60,
    "phone": "+359879101752",
    "tier": "free",
    "isVip": false
  }' \
  "${BASE_URL}/api/listings")
echo "$FREE_RESP"

echo ""
echo "=== 3. Admin login (if supported by /api/auth/login) ==="
LOGIN_RESP=$(curl -s -w "\n%{http_code}" -c "$COOKIE_JAR" -b "$COOKIE_JAR" \
  -X POST -H "Content-Type: application/json" \
  -d '{"email":"gtupoto7@gmail.com","password":"'"${RB_ADMIN_PASS:-931223AASS}"'"}' \
  "${BASE_URL}/api/auth/login" || true)
echo "$LOGIN_RESP"

echo ""
echo "=== 4. Try posting 1 AGENCY / VIP listing ==="
VIP_RESP=$(curl -s -w "\n%{http_code}" -c "$COOKIE_JAR" -b "$COOKIE_JAR" \
  -X POST -H "Content-Type: application/json" \
  -d '{
    "title": "TEST AGENCY VIP — Loft Center",
    "city": "Varna",
    "type": "prodajba",
    "price": 185000,
    "sqm": 95,
    "phone": "+359879813928",
    "tier": "vip",
    "agency": "RED-SOFTWARE-TEAM-LTD",
    "isVip": true
  }' \
  "${BASE_URL}/api/listings")
echo "$VIP_RESP"

echo ""
echo "=== 5. Verify in GET /api/listings ==="
curl -s "${BASE_URL}/api/listings" | head -c 1500
echo ""
