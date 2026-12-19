#!/usr/bin/env bash
# Package the 40C3 desktop theme (themes/) as ready-made release assets in dist-themes/:
#   40C3-Cursor.tar.gz      recoloured Bibata Modern (GPL-3.0) for XCursor + Hyprcursor
#   40C3-wallpapers.zip     four 1920x1200 wallpapers + the profile picture (PNG + GIF)
#   40C3-terminals.zip      terminals + shell, TUI, editor, Qt, Zen, Dux and Hermes themes
#   40C3-boot-lock.zip      Plymouth splash + LUKS prompt, Limine colours, login/lock layout
#   SHA256SUMS
# Idempotent and reproducible: every run rebuilds dist-themes/ from scratch with fixed
# timestamps (date of the last commit touching themes/), sorted entries and no owner names.
# The icon theme is not packaged: dux-icons builds it from your own palette and pulls app glyphs
# from icon themes installed on your machine (Papirus, Breeze, Adwaita), which can't be re-shipped here.
#   scripts/release-themes.sh          build
#   gh release upload desktop-theme-v1 dist-themes/* --clobber
# The site links this tag, not releases/latest (desktopRelease in site/shell/credit.tsx):
# a new tag needs that constant and the sizes on the desktop page updated too.
set -euo pipefail
ROOT=$(cd "$(dirname "$0")/.." && pwd)
T="$ROOT/themes"
OUT="$ROOT/dist-themes"
REPO_URL=https://github.com/Senci/40c3
BIBATA_URL=https://github.com/ful1e5/Bibata_Cursor
EPOCH=${SOURCE_DATE_EPOCH:-$(git -C "$ROOT" log -1 --format=%ct -- themes)}
export SOURCE_DATE_EPOCH=$EPOCH

rm -rf "$OUT"
STAGE="$OUT/.stage"
mkdir -p "$STAGE"
trap 'rm -rf "$STAGE"' EXIT

# --- cursor --------------------------------------------------------------------------------
CURSOR_SRC=${CURSOR_SRC:-$HOME/.local/share/icons/40C3-Cursor}
if [ ! -f "$CURSOR_SRC/index.theme" ] || [ ! -d "$CURSOR_SRC/hyprcursors" ]; then
  echo "no built cursor in $CURSOR_SRC, running themes/cursor/build.sh" >&2
  sh "$T/cursor/build.sh"
  CURSOR_SRC=$HOME/.local/share/icons/40C3-Cursor
fi
C="$STAGE/40C3-Cursor"
cp -a "$CURSOR_SRC" "$C"
# GPL-3.0 text, from upstream (cached next to the script output's parent so reruns work offline)
CACHE="$ROOT/.local/cache"
mkdir -p "$CACHE"
if [ ! -s "$CACHE/Bibata-LICENSE" ]; then
  curl -fsSL "https://raw.githubusercontent.com/ful1e5/Bibata_Cursor/main/LICENSE" -o "$CACHE/Bibata-LICENSE.tmp"
  mv "$CACHE/Bibata-LICENSE.tmp" "$CACHE/Bibata-LICENSE"
fi
grep -q "GNU GENERAL PUBLIC LICENSE" "$CACHE/Bibata-LICENSE"
cp "$CACHE/Bibata-LICENSE" "$C/LICENSE"
cat >"$C/NOTICE" <<EOF
40C3-Cursor is a modified version of Bibata Modern by Abdulkaiz Khatri (ful1e5),
licensed under the GNU General Public License v3.0 (see LICENSE).

Upstream source:  $BIBATA_URL
Changes:          the SVG sources in svg/modern were recoloured to the 40C3 palette
                  (body #75B54B, outline #031202, spinner #13AEA3 / #A6D883 / #EB6F83 / #FAB93E),
                  rendered at 256 px with rsvg-convert, built with clickgen (XCursor)
                  and hyprcursor-util (Hyprcursor).
Build script:     $REPO_URL/blob/main/themes/cursor/build.sh
                  (clones the upstream source and reproduces this theme exactly)

The recolour command, as run by the build script on every svg/modern/*.svg:
  sed -e 's/#00FF00/#75B54B/Ig' -e 's/#0000FF/#031202/Ig' -e 's/#FF0000/#031202/Ig' \\
      -e 's/#32A0DA/#13AEA3/Ig' -e 's/#7EBA41/#A6D883/Ig' -e 's/#F05024/#EB6F83/Ig' \\
      -e 's/#FCB813/#FAB93E/Ig'
EOF
cat >"$C/README.md" <<'EOF'
# 40C3-Cursor

The 40C3 Model Citizens cursor: Bibata Modern in 40C3 green (#75B54B) with a dark outline.
XCursor (`cursors/`) and Hyprcursor (`hyprcursors/`, `manifest.hl`) in one folder.

Install for your user:

    tar -xzf 40C3-Cursor.tar.gz -C ~/.local/share/icons
    hyprctl setcursor 40C3-Cursor 24

Make it stick in `hyprland.conf`:

    env = XCURSOR_THEME,40C3-Cursor
    env = XCURSOR_SIZE,24
    env = HYPRCURSOR_THEME,40C3-Cursor
    env = HYPRCURSOR_SIZE,24

GNOME/GTK: `gsettings set org.gnome.desktop.interface cursor-theme 40C3-Cursor`.
For the login screen too, extract into /usr/share/icons with sudo.

License: GPL-3.0 (see LICENSE and NOTICE). Unofficial, not endorsed by CCC.
EOF

# --- wallpapers + profile picture ----------------------------------------------------------
W="$STAGE/40C3-wallpapers"
mkdir -p "$W/avatar"
cp "$T"/wallpapers/*.png "$W/"
cp "$T/lock/40c3-lock-1920x1200.png" "$W/"
cp "$T/avatar/40c3-avatar.png" "$T/avatar/40c3-avatar.gif" "$W/avatar/"
cat >"$W/README.md" <<'EOF'
# 40C3 wallpapers

1920x1200 PNGs rendered from the official 40C3 banners and patterns:

- 40c3-banner-dark-1920x1200.png, 40c3-banner-light-1920x1200.png
- 40c3-citizens-1920x1200.png, 40c3-patterns-1920x1200.png
- 40c3-lock-1920x1200.png (the login/lock panel background)
- avatar/40c3-avatar.png (1024x1024) and avatar/40c3-avatar.gif (400x400, looping):
  the profile picture, a citizen from the 40C3 Citizen Creator parts

Set one:

    mkdir -p ~/Pictures/wallpapers/40c3 && cp 40c3-*.png ~/Pictures/wallpapers/40c3/
    dms ipc call wallpaper set ~/Pictures/wallpapers/40c3/40c3-citizens-1920x1200.png
    # or: swww img ..., hyprpaper, feh --bg-fill ...

Profile picture: `cp avatar/40c3-avatar.png ~/.face`.

Artwork: official 40C3 design assets, CC0 in the style guide's context. Unofficial, not endorsed by CCC.
EOF

# --- terminals + app themes ----------------------------------------------------------------
A="$STAGE/40C3-terminals"
mkdir -p "$A"
for d in terminals btop bat micro fish fastfetch nvim ranger qt zen hermes dux; do
  cp -a "$T/$d" "$A/$d"
done
cp "$ROOT/LICENSE" "$A/LICENSE"
cat >"$A/README.md" <<'EOF'
# 40C3 terminal and app themes

One palette for terminals, shell, TUI tools and editors. Copy what you use:

| Target    | File                        | Install                                                                 |
| --------- | --------------------------- | ----------------------------------------------------------------------- |
| ghostty   | terminals/ghostty           | cp to ~/.config/ghostty/themes/40c3, set `theme = 40c3`                 |
| kitty     | terminals/kitty.conf        | `include` it from kitty.conf                                            |
| alacritty | terminals/alacritty.toml    | add it to `[general] import`                                            |
| fish      | fish/40c3.fish              | cp to ~/.config/fish/conf.d/                                            |
| greeting  | fastfetch/                  | cp config.jsonc, 40c3.txt, congress.sh to ~/.config/fastfetch/          |
| btop      | btop/40c3.theme             | cp to ~/.config/btop/themes/, `color_theme = "40c3"`                    |
| bat       | bat/40c3.tmTheme            | cp to ~/.config/bat/themes/, `bat cache --build`, `--theme=40c3`        |
| micro     | micro/40c3.micro            | cp to ~/.config/micro/colorschemes/, `"colorscheme": "40c3"`            |
| ranger    | ranger/                     | 40c3.py to ~/.config/ranger/colorschemes/, rc.conf to ~/.config/ranger/ |
| LazyVim   | nvim/40c3.lua               | cp to ~/.config/nvim/lua/plugins/                                       |
| Qt / KDE  | qt/                         | 40C3.colors to ~/.local/share/color-schemes/, qt6ct-40C3.conf to ~/.config/qt6ct/colors/40C3.conf |
| Zen       | zen/userChrome.css          | see the comment at the top of the file                                  |
| Dux shell | dux/theme.json              | cp to ~/.config/dms/themes/40c3/theme.json, pick it under Theme → Custom |
| Hermes    | hermes/40c3.yaml            | cp to ~/.hermes/skins/, `hermes config set display.skin 40c3`           |

Quick start (ghostty + fish):

    mkdir -p ~/.config/ghostty/themes ~/.config/fish/conf.d
    cp terminals/ghostty ~/.config/ghostty/themes/40c3 && echo 'theme = 40c3' >> ~/.config/ghostty/config
    cp fish/40c3.fish ~/.config/fish/conf.d/

License: MIT (see LICENSE). Unofficial, not endorsed by CCC.
EOF

# --- boot + lock ---------------------------------------------------------------------------
B="$STAGE/40C3-boot-lock"
mkdir -p "$B/boot" "$B/lock"
cp -a "$T/boot/install.sh" "$T/boot/limine-40c3.png" "$T/boot/plymouth" "$B/boot/"
cp -a "$T/lock/apply.py" "$T/lock/layout.py" "$T/lock/dms-greeter-40c3" "$T/lock/40c3-lock-1920x1200.png" "$B/lock/"
cp "$ROOT/LICENSE" "$B/LICENSE"
cat >"$B/README.md" <<'EOF'
# 40C3 boot and lock

Plymouth splash + LUKS2 passphrase prompt, Limine boot-menu colours and wallpaper, and the
greetd/Dux login and lock layout. Made for CachyOS + Limine + Plymouth + greetd + the Dux shell.

Boot (root; backs up plymouthd.conf, limine.conf and greetd's config.toml as *.pre-40c3,
rebuilds the initramfs with limine-mkinitcpio):

    sudo boot/install.sh
    sudo boot/install.sh --undo

Login + lock layout (your user; restarts the shell, backs up settings as *.pre-40c3-lock):

    python3 lock/apply.py
    python3 lock/apply.py --undo

Keep boot/ and lock/ side by side: install.sh installs lock/dms-greeter-40c3 as the greeter wrapper.
Try it in a throwaway VM first; sources and the VM preview script live in the repo under themes/boot.

License: MIT for the scripts (see LICENSE); artwork from the official 40C3 design assets (CC0).
Unofficial, not endorsed by CCC.
EOF

# --- pack ----------------------------------------------------------------------------------
find "$STAGE" -exec touch -h -d "@$EPOCH" {} +
tar --sort=name --mtime="@$EPOCH" --owner=0 --group=0 --numeric-owner \
  -C "$STAGE" -cf - 40C3-Cursor | gzip -n -9 >"$OUT/40C3-Cursor.tar.gz"

python3 - "$STAGE" "$OUT" "$EPOCH" <<'PY'
import os, sys, time, zipfile
stage, out, epoch = sys.argv[1], sys.argv[2], int(sys.argv[3])
stamp = time.gmtime(max(epoch, 315532800))[:6]
for name in ("40C3-wallpapers", "40C3-terminals", "40C3-boot-lock"):
    root = os.path.join(stage, name)
    paths = []
    for d, dirs, files in os.walk(root):
        dirs.sort()
        paths += [os.path.join(d, f) for f in sorted(files)]
    with zipfile.ZipFile(os.path.join(out, name + ".zip"), "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for p in paths:
            info = zipfile.ZipInfo(os.path.relpath(p, stage), stamp)
            info.external_attr = (os.stat(p).st_mode & 0xFFFF) << 16
            info.compress_type = zipfile.ZIP_DEFLATED
            with open(p, "rb") as f:
                z.writestr(info, f.read(), compresslevel=9)
PY

(cd "$OUT" && sha256sum 40C3-* >SHA256SUMS)
rm -rf "$STAGE"
trap - EXIT
ls -l "$OUT"
cat "$OUT/SHA256SUMS"
