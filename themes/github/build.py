"""GitHub social preview + README header (1280x640) for Senci/40c3.

Official 40C3 artwork is CC0; fonts are Jersey 10 (OFL) and Hack (MIT). Reuses the AI Slop Ultras seal.
Usage: python3 themes/github/build.py -> social-preview.png
Upload: repo Settings > General > Social preview (GitHub has no API for it).
"""

import io
import subprocess
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
ART = ROOT / "design-assets/Assets"
FONTS = ROOT / "src/assets/fonts"
W, H = 1280, 640
B, A, G, LG, DG, LAV = "#031202", "#dfeed5", "#75b54b", "#a6d883", "#3b5831", "#999fcd"


def font(name, size):
    return ImageFont.truetype(str(FONTS / name), size)


def svg(path, w):
    png = subprocess.run(["rsvg-convert", "-w", str(round(w)), str(ART / path)], check=True,
                         capture_output=True).stdout
    return Image.open(io.BytesIO(png)).convert("RGBA")


def main():
    img = Image.new("RGBA", (W, H), B)
    d = ImageDraw.Draw(img)
    for y in range(14, H, 24):
        for x in range(14, W, 24):
            d.rectangle([x, y, x + 2, y + 2], fill="#0c2a0a")
    jersey = "jersey-10-latin-400-normal.woff2"
    d.text((64, 52), "40C3 // COMMUNITY EDITION", font=font("Hack-Bold.woff2", 24), fill=G)
    d.text((64, 92), "MODEL", font=font(jersey, 170), fill=A)
    l, t, r, b = d.textbbox((64, 240), "CITIZENS", font=font(jersey, 170))
    d.rectangle([l - 14, t - 6, r + 14, b + 8], fill=G)
    d.text((64, 240), "CITIZENS", font=font(jersey, 170), fill=B)
    hack = font("Hack-Regular.woff2", 22)
    d.text((64, 440), "React kit · Citizen generator · Linux desktop theme", font=hack, fill=A)
    d.text((64, 476), "Agent skills · official CC0 art · not affiliated with CCC", font=hack, fill=LAV)
    d.line([(64, 534), (W - 64, 534)], fill=DG, width=2)
    d.text((64, 556), "senci.github.io/40c3", font=font("Hack-Bold.woff2", 28), fill=G)
    d.text((W - 64, 560), "github.com/Senci/40c3", font=hack, fill=LG, anchor="ra")
    # citizens, stacked loosely on the right
    for i, name in enumerate(("Mona", "bip", "Luckycat", "Blahaj")):
        c = svg(f"Citizens/{name}.svg", 170)
        img.alpha_composite(c, (880 + (i % 2) * 186, 300 + (i // 2) * 200 - c.height // 2 - 100 + 22))
    seal = Image.open(ROOT / "extras/ai-slop-seal/seal.png").convert("RGBA").resize((130, 130), Image.LANCZOS)
    img.alpha_composite(seal, (450, 96))
    out = HERE / "social-preview.png"
    img.convert("RGB").save(out, optimize=True)
    print(out)


if __name__ == "__main__":
    main()
