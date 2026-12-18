"""Compose 40C3 desktop wallpapers from the official CC0 artwork in design-assets/.

Usage: python3 themes/wallpapers/build.py [WIDTHxHEIGHT]   (default 1920x1200)
Needs rsvg-convert and Pillow. Writes PNGs next to this script.
"""

import io
import subprocess
import sys
from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent
ART = HERE.parents[1] / "design-assets"
W, H = map(int, (sys.argv[1] if len(sys.argv) > 1 else "1920x1200").split("x"))
B, A = "#031202", "#DFEED5"


def svg(path, width, light=False):
    """Render an official SVG; light=True applies its prefers-color-scheme: light rules
    (rsvg ignores media queries) to a temporary copy, never to the upstream file."""
    src = (ART / path).read_text(encoding="utf8")
    if light:
        start = src.index("@media (prefers-color-scheme: light)")
        body = src[src.index("{", start) + 1 : src.index("</style>")]
        src = src[:start] + body[: body.rindex("}")] + src[src.index("</style>") :]
    png = subprocess.run(["rsvg-convert", "-w", str(round(width))], input=src.encode(),
                         check=True, capture_output=True).stdout
    return Image.open(io.BytesIO(png)).convert("RGBA")


def centered(name, banner, bg, light=False):
    img = Image.new("RGBA", (W, H), bg)
    art = svg(banner, min(W, H * 678 / 330) * 0.86, light)
    img.alpha_composite(art, ((W - art.width) // 2, (H - art.height) // 2))
    return name, img


def patterns():
    img = Image.new("RGBA", (W, H), B)
    tile_w = W / 3
    y, row = 0, 0
    while y < H:
        strip = [svg(f"Assets/Patterns/Pattern{(row + i) % 4}.svg", tile_w) for i in range(3)]
        for i, s in enumerate(strip):
            img.alpha_composite(s, (round(i * tile_w), y))
        y += max(s.height for s in strip) + 24
        row += 1
    return "40c3-patterns", img


def citizens():
    img = Image.new("RGBA", (W, H), B)
    names = ["bip", "Mona", "Barbara", "Luckycat", "Adam", "bep", "Blahaj"]
    size = W / (len(names) + 3)
    gap = size * 0.35
    total = len(names) * size + (len(names) - 1) * gap
    x = (W - total) / 2
    for n in names:
        c = svg(f"Assets/Citizens/{n}.svg", size)
        img.alpha_composite(c, (round(x), round(H * 0.56 - c.height)))
        x += size + gap
    boxes = svg("Assets/Patterns/Pattern_Boxes.svg", total * 0.4)
    img.alpha_composite(boxes, (round((W - boxes.width) / 2), round(H * 0.56 + gap * 1.5)))
    return "40c3-citizens", img


for name, img in [
    centered("40c3-banner-dark", "Webbanner_Announcement.svg", B),
    centered("40c3-banner-light", "Webbanner_Announcement_Lightmode.svg", A, light=True),
    patterns(),
    citizens(),
]:
    out = HERE / f"{name}-{W}x{H}.png"
    img.convert("RGB").save(out, optimize=True)
    print(out)
