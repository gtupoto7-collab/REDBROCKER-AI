#!/usr/bin/env bash
set -euo pipefail

echo "REDBROCKER-AI SEO PRO DEPLOY"

# Check Git repository
git rev-parse --is-inside-work-tree >/dev/null

# Check GitHub remote
git remote get-url origin

# Check SEO files
test -f scripts/seo-1000.js

# Generate keywords
node scripts/seo-1000.js

# Validate JavaScript
node --check scripts/seo-1000.js

# Stage SEO changes
git add scripts/seo-1000.js
git add seo/keywords-1000.csv
git add seo/keywords-1000.json

# Commit if changes exist
if ! git diff --cached --quiet; then
  git commit -m "seo: optimize REDBROCKER-AI with 1000 real estate keywords"
fi

# Push current branch
BRANCH=$(git branch --show-current)

if [ -z "$BRANCH" ]; then
  echo "ERROR: Detached HEAD"
  exit 1
fi

git push origin "$BRANCH"

echo "================================"
echo "GITHUB PUSH COMPLETE"
echo "================================"
echo "Branch: $BRANCH"
echo "Render: https://dashboard.render.com"
echo "Site: https://redbrocker-ai.onrender.com"
