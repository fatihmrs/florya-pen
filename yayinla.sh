#!/bin/bash
# Yalnız yayımlanacak dosyaları ayrı klasöre koyup Cloudflare Pages'e yükler (bilgi.md ve .git gitmez).
set -e
cd "$(dirname "$0")"
D=$(mktemp -d); trap 'rm -rf "$D"' EXIT
cp -R *.html site.css site.js reviews.css reviews.js review-admin.js _worker.js _routes.json robots.txt sitemap.xml _headers img yazi "$D/"
npx --yes wrangler@4.176.2 pages deploy "$D" --project-name florya-pen --branch "${1:-main}" --commit-dirty=true
