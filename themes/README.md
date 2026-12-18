# 40C3 desktop themes

Unofficial themes built from the 40C3 sRGB palette (`design-assets/40C3_sRGB_Palette.gpl`).
Dark: B `#031202` behind A `#DFEED5`, primary 0 `#75B54B` as the single accent.
Light: reversed, with `#3B5831` as accent. Text roles clear WCAG AA (4.5:1); outlines clear 3:1.

| Target                     | File                       | Install                                                                                    |
| -------------------------- | -------------------------- | ------------------------------------------------------------------------------------------ |
| Hermes (CLI, TUI, desktop) | `hermes/40c3.yaml`         | copy to `~/.hermes/skins/`, then `hermes config set display.skin 40c3`                     |
| Dux shell (DMS)            | `dux/theme.json`           | copy to `~/.config/dms/themes/40c3/theme.json` and pick it under Settings → Theme → Custom |
| kitty                      | `terminals/kitty.conf`     | `include` it from `kitty.conf`                                                             |
| ghostty                    | `terminals/ghostty`        | copy to `~/.config/ghostty/themes/40c3`, set `theme = 40c3`                                |
| alacritty                  | `terminals/alacritty.toml` | add it to `[general] import`                                                               |

ANSI mapping: color0 `#3B5831`, red `#EB6F83`, green `#75B54B`, yellow `#F28931`, blue `#999FCD`,
magenta `#B78FBF`, cyan `#13AEA3`, white `#B69D93`; brights use `#7EAE83`, `#EB5D9D`, `#FAB93E`
and lighter derivatives where the palette has no bright tone.
