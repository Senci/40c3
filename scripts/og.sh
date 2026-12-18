#!/usr/bin/env bash
# Regenerate public/og.png (1200x630 Open Graph / Twitter card image).
# Composes an SVG from the official CC0 logo and a citizen (both embedded
# byte-for-byte as base64 data: images, never modified) plus Jersey 10 / Hack
# text. rsvg-convert renders text through fontconfig and ignores @font-face,
# and the system FreeType cannot decode woff2, so the fonts from
# skills/40c3-design/assets/fonts are converted to TTF in a temp dir (fontTools
# via uv) and exposed through a private fontconfig file.
# Requires rsvg-convert, ImageMagick 7 (magick), uv, base64.
# Usage: bash scripts/og.sh   (KEEP_SVG=path also keeps the composed SVG)
set -euo pipefail
cd "$(dirname "$0")/.."
logo=src/assets/official/Assets/Logos/40C3_LogoText_0.svg
citizen=src/assets/official/Assets/Citizens/Mona.svg
out=public/og.png

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
fonts=$tmp/fonts
mkdir -p "$fonts"
uv run -q --with fonttools --with brotli python - "$fonts" <<'PY'
import sys
from fontTools.ttLib import TTFont
src = "skills/40c3-design/assets/fonts"
for name in ("Hack-Regular", "Hack-Bold", "jersey-10-latin-400-normal"):
    font = TTFont(f"{src}/{name}.woff2")
    font.flavor = None
    font.save(f"{sys.argv[1]}/{name}.ttf")
PY
cat >"$tmp/fonts.conf" <<EOF
<?xml version="1.0"?>
<!DOCTYPE fontconfig SYSTEM "fonts.dtd">
<fontconfig>
  <dir>$fonts</dir>
  <cachedir>$tmp/cache</cachedir>
  <!-- pango reads a trailing number in "Jersey 10" as a size: use an alias -->
  <alias binding="strong"><family>JerseyTen</family><prefer><family>Jersey 10</family></prefer></alias>
</fontconfig>
EOF
export FONTCONFIG_FILE=$tmp/fonts.conf
fc-list : family | grep -q "Jersey 10" || {
  echo "og.sh: Jersey 10 not visible to fontconfig" >&2
  exit 1
}

uri() { printf 'data:image/svg+xml;base64,%s' "$(base64 -w0 "$1")"; }

# Logo viewBox 0 0 138 71.1, Mona viewBox 0 0 123.6 140.
cat >"$tmp/og.svg" <<EOF
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1200" height="630" viewBox="0 0 1200 630">
  <title>40C3 Model Citizens</title>
  <rect width="1200" height="630" fill="#031202"/>
  <g stroke="#75b54b" stroke-opacity=".14" stroke-width="1">
$(for x in $(seq 0 40 1200); do echo "    <line x1=\"$x\" y1=\"0\" x2=\"$x\" y2=\"630\"/>"; done)
$(for y in $(seq 0 40 630); do echo "    <line x1=\"0\" y1=\"$y\" x2=\"1200\" y2=\"$y\"/>"; done)
  </g>
  <rect x="24" y="24" width="1152" height="582" fill="none" stroke="#75b54b" stroke-width="4"/>
  <image x="72" y="56" width="233" height="120" xlink:href="$(uri "$logo")"/>
  <text x="72" y="218" font-family="Hack" font-weight="bold" font-size="26" fill="#dfeed5" text-decoration="underline">40th Chaos Communication Congress</text>
  <rect x="64" y="244" width="290" height="112" fill="#75b54b"/>
  <text x="84" y="340" font-family="JerseyTen" font-size="130" letter-spacing="3" fill="#031202">Model</text>
  <rect x="64" y="364" width="400" height="112" fill="#75b54b"/>
  <text x="84" y="460" font-family="JerseyTen" font-size="130" letter-spacing="3" fill="#031202">Citizens</text>
  <text x="72" y="522" font-family="Hack" font-size="30" fill="#dfeed5">Interface kit · Citizen generator · Desktop</text>
  <text x="72" y="566" font-family="Hack" font-size="24" fill="#75b54b">senci.github.io/40c3</text>
  <text x="1128" y="566" text-anchor="end" font-family="JerseyTen" font-size="44" fill="#75b54b">Don't Panic.</text>
  <image x="780" y="70" width="366" height="414" xlink:href="$(uri "$citizen")"/>
</svg>
EOF
rsvg-convert -w 1200 -h 630 "$tmp/og.svg" |
  magick - -background '#031202' -alpha remove -alpha off -strip "PNG24:$out"
[[ ${KEEP_SVG:-} ]] && cp "$tmp/og.svg" "$KEEP_SVG"
magick identify "$out"
