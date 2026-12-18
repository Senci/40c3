#!/bin/sh
# 40C3 icon theme: Dux Icons (https://github.com/duxlabs-dev/dux-icons) generated from the
# active Dux palette (tile #75B54B, glyph #031202): sharp square tiles, flat finish, apps drawn
# as one-colour glyphs, folders and file types drawn as real folders/documents (green back, pale front). Small symbolic icons fall back to
# breeze-dark (light glyphs on dark surfaces).
set -eu
dux-icons --from-dms --mode dark --shape square --files-style color --app-style themed \
  --no-highlight --no-gradient --no-shadow --inherits breeze-dark,Adwaita,hicolor
dms ipc call settings set iconThemeDark dux-icons
