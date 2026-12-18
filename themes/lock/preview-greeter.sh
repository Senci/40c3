#!/bin/sh
# Screenshot the Dux login screen (dms-greeter) nested in the running Hyprland session — no sudo, no logout.
# Uses COPIES of the live DMS settings (optionally patched by $PATCH, a python file that edits `s` and `sess`).
# Usage: preview-greeter.sh out.png [patch.py]
set -eu
OUT=$1; PATCH=${2:-}
C=${TMPDIR:-/tmp}/40c3-greeter; [ -d "$C" ] && chmod -R u+w "$C"; rm -rf "$C"; mkdir -p "$C/users/$USER"
python3 - "$C" "$PATCH" <<'EOF'
import json, sys, os
c, patch = sys.argv[1], sys.argv[2]
s = json.load(open(os.path.expanduser("~/.config/dms/settings.json")))
sess = json.load(open(os.path.expanduser("~/.local/state/dms/session.json")))
if patch:
    exec(open(patch).read())
for d in (c, f"{c}/users/{os.environ['USER']}"):
    json.dump(s, open(f"{d}/settings.json", "w"))
    json.dump(sess, open(f"{d}/session.json", "w"))
EOF
mkdir -p "$C/.local/state"; cp /var/cache/dms-greeter/.local/state/memory.json "$C/.local/state/" 2>/dev/null || true
# same UI patch as dms-greeter-40c3 (blur + scrim off)
dms-greeter --command extract-only --cache-dir "$C" >/dev/null 2>&1 || true
U=$(ls -td "$C"/.cache/dms-greeter-shell/*/ | head -1); cp -r "$U" "$C/ui"; chmod -R u+w "$C/ui"
sed -i -e 's/lockScreenBlur: 0\.8$/lockScreenBlur: 0/' -e 's/lockScreenScrimAlpha: 0\.4$/lockScreenScrimAlpha: 0/' "$C/ui/Common/Theme.qml"
ln -s ~/.cache/dms/dms-colors.json "$C/colors.json"; ln -s ~/.cache/dms/dms-colors.json "$C/users/$USER/colors.json"
timeout 25 dms-greeter -c "$C/ui" --command hyprland --cache-dir "$C" >/dev/null 2>&1 &
sleep 3
hyprctl dispatch 'hl.dsp.window.fullscreen({window="class:aquamarine", mode="fullscreen"})' >/dev/null 2>&1 || true
sleep 11
G=$(hyprctl clients -j | python3 -c 'import json,sys;c=[c for c in json.load(sys.stdin) if c["class"]=="aquamarine"][-1];print(f"{c["at"][0]},{c["at"][1]} {c["size"][0]}x{c["size"][1]}")')
grim -g "$G" "$OUT"
hyprctl dispatch 'hl.dsp.window.close({window="class:aquamarine"})' >/dev/null 2>&1 || true
wait || true
echo "$OUT ($G)"
