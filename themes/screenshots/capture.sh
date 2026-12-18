#!/bin/sh
# Re-take the desktop app screenshots in themes/screenshots/ (Hyprland + ghostty; run from the repo root).
# Each app opens in its own ghostty window, is made fullscreen for a clean 1920x1200 shot, then closed.
set -eu
OUT=themes/screenshots
mkdir -p "$OUT"

shot() { # name, seconds to wait, command...
  name=$1 wait=$2; shift 2
  ghostty --class=c40.shot --font-size=13 --window-padding-x=24 --window-padding-y=18 -e "$@" >/dev/null 2>&1 &
  sleep 1.5
  hyprctl dispatch 'hl.dsp.window.fullscreen({window="class:c40.shot", mode="fullscreen"})' >/dev/null
  sleep "$wait"
  # grab only the shot window (never the rest of the screen); skip if it isn't there
  geo=$(hyprctl clients -j | python3 -c 'import json,sys
c=[c for c in json.load(sys.stdin) if c["class"]=="c40.shot"]
print(f"{c[0]["at"][0]},{c[0]["at"][1]} {c[0]["size"][0]}x{c[0]["size"][1]}" if c else "")')
  if [ -n "$geo" ]; then grim -g "$geo" "$OUT/$name.png"; else echo "skip $name: window not found" >&2; fi
  hyprctl dispatch 'hl.dsp.window.close({window="class:c40.shot"})' >/dev/null
  sleep 1
}

shot greeting 3 fish -i -C 'commandline "git log --oneline -5  # 40C3 \"model citizens\""'
shot nvim-dashboard 4 nvim
shot nvim-code 4 nvim +12 themes/avatar/detailed.py
shot ranger 3 ranger themes
shot btop 4 btop -p 2  # preset without the process list (keeps the shot private)
shot bat 2 sh -c 'bat --paging=never --style=numbers,header -r 1:44 themes/fastfetch/congress.sh; sleep 30'
shot fzf 3 fish -i -c 'command ls themes | fzf --layout=reverse --query=b'
# trim the empty terminal area around short output
python3 - "$OUT" <<'PY'
import sys
from PIL import Image
for name, box in {"greeting": (0, 0, 1240, 340), "fzf": (0, 0, 1240, 330)}.items():
    p = f"{sys.argv[1]}/{name}.png"
    Image.open(p).crop(box).save(p)
PY
echo "screenshots in $OUT"
