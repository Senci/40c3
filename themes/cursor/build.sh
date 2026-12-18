#!/bin/sh
# 40C3 cursor: Bibata Modern (GPL-3.0, github.com/ful1e5/Bibata_Cursor) recoloured to the 40C3 palette
# (body #75B54B, outline #031202, spinner teal/rose/amber/light green). Needs git, rsvg-convert, uv.
set -eu
T=$(mktemp -d); git clone -q --depth 1 https://github.com/ful1e5/Bibata_Cursor "$T/b"; cd "$T/b"
mkdir -p bitmaps/40C3-Cursor
find svg/modern -name '*.svg' | while read -r f; do
  sed -e 's/#00FF00/#75B54B/Ig' -e 's/#0000FF/#031202/Ig' -e 's/#FF0000/#031202/Ig' \
      -e 's/#32A0DA/#13AEA3/Ig' -e 's/#7EBA41/#A6D883/Ig' -e 's/#F05024/#EB6F83/Ig' -e 's/#FCB813/#FAB93E/Ig' "$f" |
    rsvg-convert -w 256 -h 256 -o "bitmaps/40C3-Cursor/$(basename "$f" .svg).png"
done
uv tool run --python 3.12 --from clickgen ctgen configs/normal/x.build.toml -p x11 \
  -d bitmaps/40C3-Cursor -n 40C3-Cursor -c "40C3 green Bibata Modern (recoloured, GPL-3.0)"
# also ship a hyprcursor version: without it Hyprland falls back to any other installed hyprcursor theme at login
hyprcursor-util --extract themes/40C3-Cursor -o hc && E=hc/extracted_40C3-Cursor &&
  sed -i 's/^name = .*/name = 40C3-Cursor/; s/^description = .*/description = 40C3 green Bibata Modern/' "$E/manifest.hl" &&
  hyprcursor-util --create "$E" -o hc && cp -r hc/theme_40C3-Cursor/hyprcursors hc/theme_40C3-Cursor/manifest.hl themes/40C3-Cursor/
rm -rf ~/.local/share/icons/40C3-Cursor && cp -r themes/40C3-Cursor ~/.local/share/icons/
# system-wide copy so the login screen (greeter user, no access to ~) finds it too
sudo sh -c 'rm -rf /usr/share/icons/40C3-Cursor && cp -r themes/40C3-Cursor /usr/share/icons/ && chmod -R a+rX /usr/share/icons/40C3-Cursor'
hyprctl setcursor 40C3-Cursor 24 || true
