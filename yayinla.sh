#!/bin/bash
# Yalnız yayımlanacak dosyaları ayrı klasöre koyup Cloudflare Pages'e yükler (bilgi.md ve .git gitmez).
set -e
cd "$(dirname "$0")"
grep -q YAYINDA_DOLACAK wrangler.jsonc && { echo "Önce yorum veritabanı açılmalı (wrangler.jsonc)"; exit 1; }
D=.yayin; rm -rf "$D"; mkdir "$D"; trap 'rm -rf "$D"' EXIT
cp -R *.html site.css *.js *.webmanifest robots.txt sitemap.xml _headers img yazi "$D/"
npx --yes wrangler@4.176.2 pages deploy "$D" --project-name florya-pen --branch main --commit-dirty=true
