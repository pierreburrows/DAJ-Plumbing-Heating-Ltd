#!/usr/bin/env bash
# Generates web-ready WebP images from the originals in assets/ into img/.
# Usage: bash scripts/optimise-images.sh
set -euo pipefail
cd "$(dirname "$0")/.."
find assets/projects assets/services assets/brand -name '*.jpg' | while read -r src; do
  rel="${src#assets/}"; base="img/${rel%.jpg}"
  mkdir -p "$(dirname "$base")"
  convert "$src" -auto-orient -strip -resize '1600x1600>' -quality 80 "$base-lg.webp"
  convert "$src" -auto-orient -strip -resize '800x800>'  -quality 78 "$base-sm.webp"
done
cp assets/brand/daj-logo-600.webp assets/brand/daj-logo-600.png assets/brand/favicon-32.png assets/brand/apple-touch-icon.png img/brand/
