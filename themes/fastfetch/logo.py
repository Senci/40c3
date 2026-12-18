"""Render the official 40C3 cube logo (CC0) as half-block terminal art for fastfetch.

Usage: python3 themes/fastfetch/logo.py [COLS] > ~/.config/fastfetch/40c3.txt   (default 28)
Needs rsvg-convert and Pillow. Assumes a terminal cell about twice as tall as wide.
"""

import io
import subprocess
import sys
from pathlib import Path

from PIL import Image

SVG = Path(__file__).resolve().parents[2] / "design-assets/Assets/Logos/40C3_Logo_0.svg"
COLS = int(sys.argv[1]) if len(sys.argv) > 1 else 28
E = "\x1b"
BOX = f"{E}[48;2;117;181;75;38;2;3;18;2;1m"

png = subprocess.run(["rsvg-convert", "-w", str(COLS * 8), str(SVG)], check=True, capture_output=True).stdout
img = Image.open(io.BytesIO(png)).convert("RGBA")
rows = round(img.height / 8 / (15 / 7))
small = img.resize((COLS, rows * 2), Image.LANCZOS)
on = [[small.getpixel((x, y))[3] > 100 for x in range(COLS)] for y in range(rows * 2)]

lines = []
for r in range(rows):
    cells = (("█" if t and b else "▀" if t else "▄" if b else " ") for t, b in zip(on[2 * r], on[2 * r + 1]))
    lines.append("$1" + "".join(cells).rstrip())
lines += ["", f"$1   {BOX} MODEL_CITIZENS {E}[0m", "$4   difficult to model."]
print("\n".join(lines), end="")
