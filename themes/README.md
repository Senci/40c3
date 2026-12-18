# 40C3 desktop theme

> Boot to citizen. One palette from power button to prompt.

An unofficial **40C3 Model Citizens** theme for a whole Linux desktop — boot menu, disk unlock, login, shell, editors, icons, cursor and your own face. Built and tested on CachyOS with Hyprland, the Dux shell (`dms`), greetd, fish and ghostty, at the [Computerfreunde Barmbek](https://computerfreunde-barmbek.de/) in Hamburg. Not affiliated with or endorsed by CCC.

A model citizen runs the defaults. This desktop doesn't: every surface that normally ships in vendor grey now speaks the Congress palette, and every change can be undone.

**Every screenshot, zoomable, on one page: [senci.github.io/40c3/desktop.html](https://senci.github.io/40c3/desktop.html).** Open any image there and drive the lightbox with vim keys — `n`/`p` to flip, `+`/`-` to zoom, `y` to yank it to your clipboard, `?` for the rest.

Palette from `design-assets/40C3_sRGB_Palette.gpl`. Dark: B `#031202` behind A `#DFEED5`, primary 0 `#75B54B` as the single accent. Light: reversed, with `#3B5831` as accent. Text roles clear WCAG AA (4.5:1); outlines clear 3:1.

Ground rules for every target:

- **Undo is part of the feature.** Edited configs get a `.pre-40c3` backup; root-owned parts ship with `--undo`.
- **Screenshots are real.** Boot and unlock come from a throwaway VM, the login screen from the real greeter, apps from real windows — nothing is mocked up.
- **No secrets in the pictures.** btop runs without its process list; prompts and paths show the generic `citizen@kgb`.

## Download

No clone needed for the parts that don't need building: the [latest release](https://github.com/Senci/40c3/releases/latest) carries them ready-made, each archive with its own README, plus `SHA256SUMS`. `scripts/release-themes.sh` rebuilds them from this folder (reproducibly: fixed timestamps, sorted entries).

| File                                                                                                | Size    | What's inside                                                                                                                                | License           |
| --------------------------------------------------------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| [`40C3-Cursor.tar.gz`](https://github.com/Senci/40c3/releases/latest/download/40C3-Cursor.tar.gz)   | 10.4 MB | `cursor/build.sh` output: XCursor `cursors/` + Hyprcursor `hyprcursors/`, `index.theme`, `LICENSE`, `NOTICE`                                 | GPL-3.0 (Bibata)  |
| [`40C3-wallpapers.zip`](https://github.com/Senci/40c3/releases/latest/download/40C3-wallpapers.zip) | 1.3 MB  | `wallpapers/*.png`, the lock panel `lock/40c3-lock-1920x1200.png`, `avatar/40c3-avatar.{png,gif}`                                            | CC0 artwork       |
| [`40C3-terminals.zip`](https://github.com/Senci/40c3/releases/latest/download/40C3-terminals.zip)   | 16 KB   | `terminals/`, `fish/`, `fastfetch/`, `btop/`, `bat/`, `micro/`, `ranger/`, `nvim/`, `qt/`, `zen/`, `dux/`, `hermes/`                         | MIT               |
| [`40C3-boot-lock.zip`](https://github.com/Senci/40c3/releases/latest/download/40C3-boot-lock.zip)   | 268 KB  | `boot/install.sh`, `boot/plymouth/40c3/`, `boot/limine-40c3.png`, `lock/apply.py`, `lock/layout.py`, `lock/dms-greeter-40c3`, the lock panel | MIT · CC0 artwork |
| [`SHA256SUMS`](https://github.com/Senci/40c3/releases/latest/download/SHA256SUMS)                   | —       | `sha256sum -c SHA256SUMS --ignore-missing`                                                                                                   | —                 |

```sh
# cursor: user install (extract to /usr/share/icons with sudo so the greeter finds it too)
tar -xzf 40C3-Cursor.tar.gz -C ~/.local/share/icons && hyprctl setcursor 40C3-Cursor 24

# wallpapers
unzip 40C3-wallpapers.zip && dms ipc call wallpaper set "$PWD/40C3-wallpapers/40c3-citizens-1920x1200.png"

# terminals and apps: same files and steps as the install reference below, e.g. ghostty + fish
unzip 40C3-terminals.zip && cd 40C3-terminals
cp terminals/ghostty ~/.config/ghostty/themes/40c3 && cp fish/40c3.fish ~/.config/fish/conf.d/

# boot splash, LUKS prompt, login + lock (keep boot/ and lock/ side by side; --undo restores)
unzip 40C3-boot-lock.zip && cd 40C3-boot-lock
sudo boot/install.sh && python3 lock/apply.py
```

The icon theme isn't packaged: `dux-icons` generates it from your palette and takes app glyphs from the icon themes installed on your machine (Papirus, Breeze, Adwaita), which keep their own licenses. Run `icons/build.sh`. The cursor tarball is a modified Bibata Modern under GPL-3.0; its complete source is [upstream](https://github.com/ful1e5/Bibata_Cursor) plus `cursor/build.sh`, and `NOTICE` lists the recolour.

## Screenshots

### Boot menu, splash and disk unlock — `boot/`

| Limine boot menu                         | Plymouth splash                          |
| ---------------------------------------- | ---------------------------------------- |
| ![Limine](boot/screenshots/1-limine.png) | ![Splash](boot/screenshots/2-splash.png) |

| LUKS2 unlock                         | LUKS2 with caps lock                               |
| ------------------------------------ | -------------------------------------------------- |
| ![LUKS](boot/screenshots/3-luks.png) | ![Caps lock](boot/screenshots/4-luks-capslock.png) |

- **Limine:** palette, wallpaper (`limine-40c3.png`) and green `40C3 :: MODEL_CITIZENS` branding. Existing entries and snapshots are untouched.
- **Plymouth (two-step plugin):** the logo above a pixel loader in the eight official colours, on a dotted pixel-grid background.
- **Disk unlock:** the same Plymouth theme draws the passphrase prompt as a terminal-style panel. It has a `LUKS2 :: ENCRYPTED_VOLUME` header with pixel eyes, scanlines, a pixel padlock, square bullets, a `CAPS LOCK ON` badge, and Luckycat and Blahaj on either side. The white line under the panel is systemd's own prompt text and cannot be restyled.
- **How these were taken:** in a throwaway QEMU VM with `boot/preview-vm.sh`, which needs no sudo. It boots Limine with the kernel and an initramfs carrying this theme against a test LUKS2 file (passphrase `model-citizen`), then screenshots each stage.

```sh
python3 themes/boot/build.py      # render the Plymouth theme + Limine wallpaper + lock wallpaper
themes/boot/preview-vm.sh         # boot it in a VM and refresh boot/screenshots/ (no sudo)
sudo themes/boot/install.sh       # install; backs up plymouthd.conf, limine.conf, greetd config
sudo themes/boot/install.sh --undo
```

### Login and lock screen — `lock/`

| Login (greetd + Dux greeter)             | Lock screen (layout editor open)                  |
| ---------------------------------------- | ------------------------------------------------- |
| ![Login](boot/screenshots/5-greeter.png) | ![Lock](boot/screenshots/6-lockscreen-editor.png) |

- Both screens use `lock/40c3-lock-1920x1200.png` as their background: the logo plus an `AUTH :: CITIZEN_ACCESS` panel in the same style as the LUKS prompt. The Dux clock, date and password widgets are placed into its slots.
- `lock/apply.py` writes the layout and turns off blur and scrim. Widget positions go into `session.json`, the rest into `settings.json`. The script then restarts the shell, because the running shell doesn't reload `session.json`. `--undo` restores both files.
- The greeter hard-codes its own blur. `lock/dms-greeter-40c3` (installed by `boot/install.sh`) extracts the greeter UI on every start, sets blur and scrim to 0 and runs it. If anything fails it falls back to the stock greeter.
- The greeter can't read fonts from `~/.local`, so the lock font is DejaVu Sans Mono, the family Hack is based on.
- The login screenshot comes from the real greeter running nested in Hyprland (`lock/preview-greeter.sh out.png`). It shows "Password…" because greetd isn't there to supply the user.
- The lock screenshot comes from `dms ipc call lock demo`, so the editor buttons are visible.
- The lock screen draws the avatar and password row smaller than the greeter. That is Dux's own sizing.

### Shell — `fish/`, `fastfetch/`

![Greeting](screenshots/greeting.png)

![fzf](screenshots/fzf.png)

- **Greeting:** every new terminal shows the pixel 40C3 logo, hardware facts and a congress block. That block has:
  - a countdown bar to doors open; it switches to "day N of 4" during congress;
  - the hacker ethic of the day;
  - a random official citizen;
  - years since 1C3;
  - one of 51 easter eggs.

  Timed eggs appear at 13:37, at 23:23, around 4am, on day one and on 31 December, plus a 1-in-42 chance of the 42 egg. Add your own to `fastfetch/congress.sh`.

- **Prompt and fzf:** `fish/40c3.fish` styles the pure prompt (a light green `❯`, rose after a failed command), syntax highlighting, the completion pager and `FZF_DEFAULT_OPTS`. It only sets session-level variables, so deleting the file restores the old look.

### Editors and tools — `nvim/`, `bat/`, `ranger/`, `btop/`, `micro/`

| LazyVim dashboard                            | LazyVim, Python                    |
| -------------------------------------------- | ---------------------------------- |
| ![Dashboard](screenshots/nvim-dashboard.png) | ![Code](screenshots/nvim-code.png) |

| bat                         | ranger                            |
| --------------------------- | --------------------------------- |
| ![bat](screenshots/bat.png) | ![ranger](screenshots/ranger.png) |

![btop](screenshots/btop.png)

- **LazyVim:** keeps tokyonight, so every plugin stays styled, with the 40C3 palette swapped in through `on_colors`. The dashboard shows the 40C3 block logo.
- **ranger:** uses the terminal's ANSI palette, so it follows the terminal theme.
- **btop:** shown with preset 2 (no process list) so the screenshot stays private.
- **Retaking these:** `screenshots/capture.sh` opens each app in its own ghostty window, makes it fullscreen and grabs only that window.

### Profile picture — `avatar/`

![Avatar](avatar/40c3-avatar.png)

Want your own without Python? The [citizen generator](https://senci.github.io/40c3/generator.html) does all of this in the browser — parts, colours, laptop, sparkles — and exports SVG, PNG or the looping GIF.

- **How it's made:** `avatar/character.svg` is my own citizen, made in the [40C3 Citizen Creator](https://events.ccc.de/congress/2026/citizen-generator/) (cat head, `Eyes0`, `Nose1`, `Mouth6`, half-circle body). `avatar/character.py` keeps it exactly as made and dresses it up with official parts (CC0). The picked one, `unicorn-laptop-dark`, adds the unicorn horn and blush, puts it on a purple tile and draws a dark laptop in front with 40C3 logo, Blinkenheart, Chaosknoten and star stickers. It renders 20 variants into `avatar/character/` with a picker in `options.html`.
- **Animated (Mastodon / chaos.social):** `avatar/animate.py` renders `avatar/40c3-avatar.gif` (400×400, 40 frames, ~400 KiB): head bob, blinking, a beating Blinkenheart sticker and sparkles around the horn.
- **To use your own citizen:** save it from the Citizen Creator as `avatar/character.svg` and run `python3 themes/avatar/character.py`.
- **Older avatars:** `avatar/variants.py` renders 16 citizens straight from the parts into `avatar/options/`; `avatar/detailed.py` builds the earlier masked hacker with Club-Mate.
- **Setting it:** copy it to `~/.face`, then register it with AccountsService so the greeter can read it (no sudo needed):

```sh
cp themes/avatar/40c3-avatar.png ~/.face
busctl --system call org.freedesktop.Accounts /org/freedesktop/Accounts/User$(id -u) \
  org.freedesktop.Accounts.User SetIconFile s ~/.face
```

### Wallpapers — `wallpapers/`

| Banner dark                                               | Banner light                                                |
| --------------------------------------------------------- | ----------------------------------------------------------- |
| ![Banner dark](wallpapers/40c3-banner-dark-1920x1200.png) | ![Banner light](wallpapers/40c3-banner-light-1920x1200.png) |

| Citizens                                            | Patterns                                            |
| --------------------------------------------------- | --------------------------------------------------- |
| ![Citizens](wallpapers/40c3-citizens-1920x1200.png) | ![Patterns](wallpapers/40c3-patterns-1920x1200.png) |

`wallpapers/build.py` renders them from the official banners and patterns. Set one with `dms ipc call wallpaper set <png>`.

The shell greeting knows where this was made: one of its 51 easter eggs belongs to the Computerfreunde Barmbek.

## Install reference

| Target                     | File                       | Install                                                                                                                                                                                                                            |
| -------------------------- | -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hermes (CLI, TUI, desktop) | `hermes/40c3.yaml`         | copy to `~/.hermes/skins/`, then `hermes config set display.skin 40c3`                                                                                                                                                             |
| Dux shell (DMS)            | `dux/theme.json`           | copy to `~/.config/dms/themes/40c3/theme.json` and pick it under Settings → Theme → Custom                                                                                                                                         |
| kitty                      | `terminals/kitty.conf`     | `include` it from `kitty.conf`                                                                                                                                                                                                     |
| ghostty                    | `terminals/ghostty`        | copy to `~/.config/ghostty/themes/40c3`, set `theme = 40c3`                                                                                                                                                                        |
| alacritty                  | `terminals/alacritty.toml` | add it to `[general] import`                                                                                                                                                                                                       |
| fish prompt, syntax, fzf   | `fish/40c3.fish`           | copy to `~/.config/fish/conf.d/`                                                                                                                                                                                                   |
| Shell greeting             | `fastfetch/`               | copy `config.jsonc`, `40c3.txt`, `congress.sh` to `~/.config/fastfetch/`                                                                                                                                                           |
| Qt / KDE                   | `qt/`                      | `40C3.colors` to `~/.local/share/color-schemes/`, `qt6ct-40C3.conf` to `~/.config/qt6ct/colors/40C3.conf`                                                                                                                          |
| Icons                      | `icons/build.sh`           | builds `dux-icons` into `~/.local/share/icons`                                                                                                                                                                                     |
| Cursor                     | `cursor/build.sh`          | builds green Bibata (GPL-3.0) as `40C3-Cursor`                                                                                                                                                                                     |
| Wallpapers                 | `wallpapers/`              | `build.py` renders them from the design assets                                                                                                                                                                                     |
| btop                       | `btop/40c3.theme`          | copy to `~/.config/btop/themes/`, `color_theme = "40c3"`                                                                                                                                                                           |
| micro                      | `micro/40c3.micro`         | copy to `~/.config/micro/colorschemes/`, `"colorscheme": "40c3"`                                                                                                                                                                   |
| bat                        | `bat/40c3.tmTheme`         | copy to `~/.config/bat/themes/`, `bat cache --build`, `--theme="40c3"`                                                                                                                                                             |
| ranger                     | `ranger/`                  | `40c3.py` to `~/.config/ranger/colorschemes/`, `rc.conf` to `~/.config/ranger/`                                                                                                                                                    |
| LazyVim                    | `nvim/40c3.lua`            | copy to `~/.config/nvim/lua/plugins/`                                                                                                                                                                                              |
| Zen browser                | `zen/userChrome.css`       | see the comment in the file                                                                                                                                                                                                        |
| Boot menu, splash, LUKS    | `boot/`                    | `python3 themes/boot/build.py`, then `sudo themes/boot/install.sh` (`--undo` restores); `boot/preview-vm.sh` screenshots it in a VM; results in `boot/screenshots/`                                                                |
| Login + lock screen        | `lock/`                    | `python3 themes/lock/apply.py` (`--undo`); greeter wrapper is installed by `boot/install.sh`; preview with `lock/preview-greeter.sh out.png`                                                                                       |
| Profile picture            | `avatar/40c3-avatar.png`   | built by `avatar/character.py` from my Citizen Creator citizen; `cp` to `~/.face`, then `busctl --system call org.freedesktop.Accounts /org/freedesktop/Accounts/User$(id -u) org.freedesktop.Accounts.User SetIconFile s ~/.face` |

Clone it, take what you like, leave the rest:

```sh
git clone https://github.com/Senci/40c3 && cd 40c3/themes
```

ANSI mapping: color0 `#3B5831`, red `#EB6F83`, green `#75B54B`, yellow `#F28931`, blue `#999FCD`,
magenta `#B78FBF`, cyan `#13AEA3`, white `#B69D93`; brights use `#7EAE83`, `#EB5D9D`, `#FAB93E`
and lighter derivatives where the palette has no bright tone.
