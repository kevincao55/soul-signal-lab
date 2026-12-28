#!/usr/bin/env bash
set -euo pipefail

npm run build
cd dist
touch .nojekyll
rm -rf .git
git init -b gh-pages
git add .
git commit -m "deploy: $(date '+%Y-%m-%d %H:%M:%S')"
git remote add origin https://github.com/kevincao55/soul-signal-lab.git
git push -u origin gh-pages --force
rm -rf .git
echo "✓ 已发布到 https://kevincao55.github.io/soul-signal-lab/"
