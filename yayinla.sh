#!/bin/bash
# Yalnız yayımlanacak dosyaları ayrı klasöre koyup Cloudflare Pages'e yükler (bilgi.md ve .git gitmez).
set -e
cd "$(dirname "$0")"
D=$(mktemp -d); trap 'rm -rf "$D"' EXIT
cp -R index.html gizlilik.html 404.html site.css site.js robots.txt sitemap.xml _headers img yazi "$D/"
npx --yes wrangler@4.176.2 pages deploy "$D" --project-name florya-pen --branch main --commit-dirty=true
