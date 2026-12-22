#!/usr/bin/env bash
set -uo pipefail

cd "$HOME/imoti-render" || exit 1

PASS=0
FAIL=0
WARN=0

ok() {
  echo "[OK] $1"
  PASS=$((PASS + 1))
}

fail() {
  echo "[FAIL] $1"
  FAIL=$((FAIL + 1))
}

warn() {
  echo "[WARN] $1"
  WARN=$((WARN + 1))
}

echo
echo "========================================"
echo " REDBROCKER-AI GIT + IMAGES CHECK"
echo "========================================"
echo

# 1. Git repository

if git rev-parse --is-inside-work-tree \
  >/dev/null 2>&1; then
  ok "Git repository exists"
else
  fail "Not a Git repository"
  exit 1
fi

# 2. Branch

BRANCH="$(git branch --show-current)"

if [ -n "$BRANCH" ]; then
  ok "Current branch: $BRANCH"
else
  fail "No active branch"
fi

# 3. Remote

REMOTE="$(git remote get-url origin 2>/dev/null || true)"

if [ -n "$REMOTE" ]; then
  ok "Origin: $REMOTE"
else
  fail "Origin remote missing"
fi

# 4. Git status

echo
echo "===== GIT STATUS ====="

git status --short

# 5. Last commit

echo
echo "===== LAST COMMIT ====="

git log -1 --oneline

# 6. Image validation

echo
echo "===== IMAGE VALIDATION ====="

IMAGES=(
  hero-villa.jpg
  vip-villa.jpg
  vip-apartment.jpg
  vip-office.jpg
)

for img in "${IMAGES[@]}"; do
  path="public/assets/$img"

  if [ ! -s "$path" ]; then
    fail "$img missing or empty"
    continue
  fi

  info="$(file -b "$path")"

  if echo "$info" | grep -qi "JPEG image data"; then
    ok "$img valid JPEG"
  else
    fail "$img invalid image format"
    continue
  fi

  size="$(du -h "$path" | cut -f1)"
  echo "     Size: $size"

  if git ls-files --error-unmatch "$path" \
    >/dev/null 2>&1; then
    ok "$img tracked by Git"
  else
    warn "$img NOT tracked by Git"
  fi
done

# 7. HTML references

echo
echo "===== HTML IMAGE REFERENCES ====="

for img in "${IMAGES[@]}"; do
  if grep -R -F -q "$img" \
    public/index.html \
    public/index-pro.html \
    public/*.css \
    public/*.js 2>/dev/null; then
    ok "$img referenced by site"
  else
    warn "$img not referenced"
  fi
done

# 8. Server syntax

echo
echo "===== SERVER CHECK ====="

if node --check server.js; then
  ok "server.js syntax valid"
else
  fail "server.js syntax error"
fi

# 9. Inline JavaScript

if [ -f scripts/check-inline-js.js ]; then
  if node scripts/check-inline-js.js public/index.html; then
    ok "Inline JavaScript valid"
  else
    fail "Inline JavaScript errors"
  fi
else
  warn "Inline JS checker missing"
fi

# 10. Git remote synchronization

echo
echo "===== REMOTE SYNC ====="

if git rev-parse --verify origin/"$BRANCH" \
  >/dev/null 2>&1; then

  AHEAD="$(git rev-list --count origin/"$BRANCH"..HEAD)"
  BEHIND="$(git rev-list --count HEAD..origin/"$BRANCH")"

  echo "Ahead: $AHEAD"
  echo "Behind: $BEHIND"

  if [ "$AHEAD" -eq 0 ] && [ "$BEHIND" -eq 0 ]; then
    ok "Local branch matches cached origin"
  else
    warn "Local and cached origin differ"
  fi
else
  warn "Remote tracking branch unavailable"
fi

# 11. Summary

echo
echo "========================================"
echo " RESULTS"
echo "========================================"

echo "PASS: $PASS"
echo "WARN: $WARN"
echo "FAIL: $FAIL"

if [ "$FAIL" -eq 0 ]; then
  echo "CHECK COMPLETED"
  exit 0
else
  echo "CHECK FAILED"
  exit 1
fi
