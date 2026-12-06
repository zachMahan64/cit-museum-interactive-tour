#!/bin/sh
# Build the site and publish dist/ to the gh-pages branch.
# Then in the repo's GitHub settings: Pages -> Source: "Deploy from a branch" -> gh-pages / (root).
set -e
cd "$(dirname "$0")/.."
npm ci
npm run build
touch dist/.nojekyll
npx gh-pages -d dist --dotfiles -m "Deploy $(git rev-parse --short HEAD 2>/dev/null || date +%s)"
