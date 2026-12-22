#!/usr/bin/env bash
set -u

BASE="${BASE:-http://localhost:3100}"
pass=0
fail=0

chk() {
  local name="$1" want="$2"
  shift 2
  local code
  code=$(curl -sS -o /tmp/rb.out -w '%{http_code}' "$@") || code="000"
  if [ "$code" = "$want" ]; then
    echo "✓ $name ($code)"
    pass=$((pass + 1))
  else
    echo "✗ $name — очаквах $want, получих $code"
    head -c 200 /tmp/rb.out 2>/dev/null || true
    echo
    fail=$((fail + 1))
  fi
}

chk "GET /"                               200 "$BASE/"
chk "GET /healthz"                        200 "$BASE/healthz"
chk "GET /api/listings"                   200 "$BASE/api/listings"
chk "GET /api/search?q="                  200 "$BASE/api/search?q="
chk "GET /api/subscriptions/quota"        200 "$BASE/api/subscriptions/quota"
chk "GET /api/admin/donations (анонимно)" 403 "$BASE/api/admin/donations"
chk "POST /api/listings празно"           400 -X POST "$BASE/api/listings" \
  -H 'Content-Type: application/json' -d '{}'

echo "----"
echo "Успешни: $pass · Провали: $fail"
[ "$fail" -eq 0 ]
