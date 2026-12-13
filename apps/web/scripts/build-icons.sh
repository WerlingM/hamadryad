#!/usr/bin/env bash
# Regenerates the PNG app icons in public/ from the single source mark, public/logo.svg.
# Requires rsvg-convert (librsvg). Run after changing the logo: pnpm --filter @hamadryad/web icons
set -euo pipefail
cd "$(dirname "$0")/../public"
rsvg-convert -w 32 -h 32 logo.svg -o favicon-32.png
# iOS fills transparent corners with black, so give the touch icon a solid background.
rsvg-convert -w 180 -h 180 -b "#2f6b3a" logo.svg -o apple-touch-icon.png
rsvg-convert -w 192 -h 192 logo.svg -o icon-192.png
rsvg-convert -w 512 -h 512 logo.svg -o icon-512.png
