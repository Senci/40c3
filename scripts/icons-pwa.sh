#!/usr/bin/env bash
# Regenerate the PWA icons in public/icons/ from the official CC0 logo.
# The upstream SVG is only read, never modified. Requires rsvg-convert and
# ImageMagick 7 (magick). Usage: bash scripts/icons-pwa.sh
set -euo pipefail
cd "$(dirname "$0")/.."
logo=src/assets/official/Assets/Logos/40C3_Logo_0.svg
out=public/icons
mkdir -p "$out"
# Path data of the logo (viewBox 0 0 67.7 88.4), class attribute stripped.
paths=$(grep -o '<path [^>]*/>' "$logo" | sed 's/ class="st0"//')

# compose <file> <logo height in px on a 512 canvas>
compose() {
  local file=$1 height=$2
  local scale tx ty
  scale=$(awk -v h="$height" 'BEGIN{printf "%.4f", h/88.4}')
  tx=$(awk -v s="$scale" 'BEGIN{printf "%.2f", (512-67.7*s)/2}')
  ty=$(awk -v h="$height" 'BEGIN{printf "%.2f", (512-h)/2}')
  {
    echo '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">'
    echo '  <title>40C3 Model Citizens</title>'
    echo '  <rect width="512" height="512" fill="#031202"/>'
    echo "  <g fill=\"#75b54b\" transform=\"translate($tx $ty) scale($scale)\">"
    echo "$paths" | sed 's/^/    /'
    echo '  </g>'
    echo '</svg>'
  } >"$file"
}

compose "$out/icon.svg" 360
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
# Maskable: logo fits well inside the 80% safe-zone circle.
compose "$tmp/maskable.svg" 300

png() { rsvg-convert -w "$2" -h "$2" "$1" | magick - -background '#031202' -alpha remove -alpha off -strip "PNG24:$3"; }
png "$out/icon.svg" 192 "$out/icon-192.png"
png "$out/icon.svg" 512 "$out/icon-512.png"
png "$out/icon.svg" 180 "$out/apple-touch-icon.png"
png "$out/icon.svg" 32 "$out/favicon-32.png"
png "$tmp/maskable.svg" 512 "$out/icon-maskable-512.png"
