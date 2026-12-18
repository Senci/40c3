# 40C3 login + lock layout for the Dux shell: panel wallpaper, no blur/scrim, widgets placed into the panel slots.
# Positions are screen fractions ("_synced"), matching themes/lock/40c3-lock-1920x1200.png.
SH = 1200
WIDGETS = {
    # instance id: (config overrides, position)
    "lock_clock": (
        {"style": "digital", "twoTone": False, "showDate": False, "autoPosition": False, "colorMode": "primary"},
        {"x": 0.03, "anchorX": "end", "y": 0.03 + 44 / SH, "anchorY": "start", "width": 300, "height": 120},
    ),
    "lock_date": (
        {"format": "short", "colorMode": "custom", "customColor": "#7EAE83"},
        {"x": 0.03, "anchorX": "end", "y": 0.03, "anchorY": "start"},  # date above the clock
    ),
    "lock_auth": (
        {"style": "pill", "profileVisibility": "always"},
        {"x": 0, "anchorX": "center", "y": (570 + 112) / SH, "anchorY": "start"},
    ),
}


def apply_layout(s, sess, wallpaper):
    s["lockScreenWallpaperPath"] = wallpaper
    s["lockScreenWallpaperFillMode"] = "Fill"
    s["lockScreenBlurStrength"] = 0
    s["lockScreenScrimOpacity"] = 0
    s["lockScreenFontFamily"] = "DejaVu Sans Mono"  # system font (greeter cannot read ~/.local fonts); Hack is based on it
    for key in ("lockScreenWidgetInstances", "greeterWidgetInstances"):
        for inst in s.get(key, []):
            if inst["id"] in WIDGETS:
                inst["enabled"] = True
                inst["config"].update(WIDGETS[inst["id"]][0])
                inst["config"]["syncPositionAcrossScreens"] = True
    pos = sess.setdefault("desktopWidgetInstancePositions", {})
    for wid, (_, p) in WIDGETS.items():
        pos.setdefault(wid, {})["_synced"] = p
