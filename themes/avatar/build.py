"""40C3 profile picture assembled from the official Citizen Creator parts (CC0, design-assets/Citizen_Creator_Assets).
A hacker citizen: hoodie, beanie, sunglasses, headset, Mate, keyboard.
Usage: python3 themes/avatar/build.py -> themes/avatar/40c3-hacker.png (1024x1024)"""

import io
import re
import subprocess
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[2]
CC = ROOT / "design-assets/Citizen_Creator_Assets"
OUT = Path(__file__).resolve().parent / "40c3-hacker.png"
U = 2200  # canvas in SVG units (all creator parts share one unit scale)
PX = 1024
BG, GRID = "#031202", "#0B2709"

OUTLINE = {"#75b54b": "#031202", "#031202": "#75b54b"}  # swap fill/stroke -> styleguide outline style
# (part, centre-x, top-y, scale, colour swaps) in canvas units; drawn in this order
LAYERS = [
    ("Body/Body_Hoodie.svg", 1100, 1600, 1.3, {"#031202": "#2a4423"}),
    ("Head/Head_Round0.svg", 1100, 680, 1.0, {}),
    ("Mouth/Mouth5.svg", 1100, 1400, 1.0, {}),
    ("Hat/Hat_Beanie.svg", 1100, 300, 1.0, {"#75b54b": "#eb6f83"}),
    ("Deco_Head/DecoHead_Glasses.svg", 1100, 1000, 0.92, {}),
    ("Deco_Head/DecoHead_Headset.svg", 1100, 390, 1.12, {}),
    ("Deco_Body/DecoBody_Mate.svg", 1800, 1160, 0.8, {}),
    ("Deco_Body/DecoBody_Keyboard.svg", 1060, 1830, 0.9, {}),
]


def part(rel, scale, swaps):
    svg = (CC / rel).read_text()
    if swaps:
        svg = re.sub("|".join(swaps), lambda m: "\x00" + swaps[m.group(0).lower()], svg, flags=re.I).replace("\x00", "")
    w = float(re.findall(r'viewBox="([^"]*)"', svg)[0].split()[2])
    px = max(1, round(w * scale * PX / U))
    png = subprocess.run(["rsvg-convert", "-w", str(px)], input=svg.encode(), check=True, capture_output=True).stdout
    return Image.open(io.BytesIO(png)).convert("RGBA")


def main():
    img = Image.new("RGBA", (PX, PX), BG)
    d = ImageDraw.Draw(img)
    step = PX // 32
    for y in range(0, PX, step):
        for x in range(0, PX, step):
            d.rectangle([x, y, x + 2, y + 2], fill=GRID)
    k = PX / U
    for rel, cx, top, scale, swaps in LAYERS:
        p = part(rel, scale, swaps)
        img.alpha_composite(p, (round(cx * k - p.width / 2), round(top * k)))
    img.convert("RGB").save(OUT)
    print(OUT)


if __name__ == "__main__":
    main()
