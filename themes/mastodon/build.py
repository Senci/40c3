"""AI-slop-themed Mastodon headers (1500x500) for @senci@chaos.social.

Official 40C3 artwork is CC0; fonts are Jersey 10 (OFL) and Hack (MIT). Reuses the AI Slop Ultras seal.
Mastodon puts the avatar over the bottom-left corner, so x < SAFE_X below y > SAFE_Y stays empty.
Usage: python3 themes/mastodon/build.py -> cover-*.png
"""

import io
import re
import subprocess
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
ART = ROOT / "design-assets/Assets"
FONTS = ROOT / "src/assets/fonts"
SEAL = ROOT / "extras/ai-slop-seal/seal.png"
W, H = 1500, 500
SAFE_X, SAFE_Y = 300, 230
B, A, G, LG, DG = "#031202", "#dfeed5", "#75b54b", "#a6d883", "#3b5831"
AMBER, PINK, TEAL, LAV = "#fab93e", "#eb5d9d", "#13aea3", "#999fcd"


def jersey(size):
    return ImageFont.truetype(str(FONTS / "jersey-10-latin-400-normal.woff2"), size)


def hack(size, bold=False):
    return ImageFont.truetype(str(FONTS / ("Hack-Bold.woff2" if bold else "Hack-Regular.woff2")), size)


def svg(path, w, swaps=None):
    s = (ART / path).read_text()
    for a, b in (swaps or {}).items():
        s = re.sub(a, b, s, flags=re.I)
    png = subprocess.run(["rsvg-convert", "-w", str(round(w))], input=s.encode(), check=True,
                         capture_output=True).stdout
    return Image.open(io.BytesIO(png)).convert("RGBA")


def seal(w):
    return Image.open(SEAL).convert("RGBA").resize((w, w), Image.LANCZOS)


def put(img, part, x, y, rot=0):
    if rot:
        part = part.rotate(rot, expand=True, resample=Image.BICUBIC)
    img.alpha_composite(part, (round(x), round(y)))


def mark(d, xy, text, font, fg=B, bg=G, pad=(14, 4)):
    """Jersey headline boxed like a <mark>."""
    x, y = xy
    l, t, r, b = d.textbbox((x, y), text, font=font)
    d.rectangle([l - pad[0], t - pad[1], r + pad[0], b + pad[1]], fill=bg)
    d.text((x, y), text, font=font, fill=fg)
    return r + pad[0]


def dots(d, color, step=24, x0=0):
    for y in range(12, H, step):
        for x in range(x0 + 12, W, step):
            d.rectangle([x, y, x + 2, y + 2], fill=color)


def star(img, x, y, w, col, rot=0):
    put(img, svg("Icons_Deco/Star.svg", w, {"#[0-9a-f]{6}": col}), x, y, rot)


def head_of_slop():
    img = Image.new("RGBA", (W, H), B)
    d = ImageDraw.Draw(img)
    dots(d, "#0c2a0a")
    d.text((40, 34), "CHAOS.SOCIAL/@SENCI  //  40C3 MODEL CITIZEN", font=hack(18, True), fill=G)
    d.line([(40, 64), (980, 64)], fill=DG, width=2)
    d.text((340, 78), "HEAD OF", font=jersey(150), fill=A)
    mark(d, (340, 212), "AI SLOP", font=jersey(170))
    d.text((340, 412), "Artisanal, small-batch, hallucinated with love.", font=hack(22), fill=A)
    d.text((340, 446), "Opinions are my own. Facts are the model's.", font=hack(18), fill=LAV)
    put(img, seal(470), 1010, 15)
    star(img, 930, 110, 46, AMBER, 12)
    star(img, 1450, 40, 30, PINK)
    star(img, 900, 452, 30, TEAL, -10)
    return "head-of-slop", img


def slop_master():
    img = Image.new("RGBA", (W, H), B)
    d = ImageDraw.Draw(img)
    for y in range(0, H, 6):  # CRT scanlines
        d.line([(0, y), (W, y)], fill="#051b04")
    d.text((40, 30), "1UP  SENCI", font=jersey(44), fill=PINK)
    d.text((560, 30), "HI-SCORE  4,200,000,000 TOKENS", font=jersey(44), fill=A)
    t = "AI SLOP MASTER"
    f = jersey(196)
    w = d.textlength(t, font=f)
    x = (W - w) / 2 + 110
    d.text((x + 8, 108), t, font=f, fill=DG)  # drop shadow
    d.text((x, 100), t, font=f, fill=G)
    t2 = "PRESS ANY PROMPT TO START"
    d.text((x + (w - d.textlength(t2, font=jersey(58))) / 2, 300), t2, font=jersey(58), fill=AMBER)
    d.text((x + (w - d.textlength("INSERT COIN (GPU HOURS)  ·  CONTINUE? 9", font=hack(20))) / 2, 372),
           "INSERT COIN (GPU HOURS)  ·  CONTINUE? 9", font=hack(20), fill=LAV)
    # citizens marching along the floor, right of the avatar
    x0 = 420
    for n in ["bip", "Mona", "bep", "Luckycat", "Blahaj", "Adam"]:
        c = svg(f"Citizens/{n}.svg", 74)
        put(img, c, x0, 488 - c.height)
        x0 += 112
    d.rectangle([SAFE_X + 80, 488, W - 30, 492], fill=G)
    star(img, 1250, 400, 40, TEAL, 8)
    put(img, seal(150), 1330, 335)
    return "slop-master", img


def chief_slop_officer():
    img = Image.new("RGBA", (W, H), A)
    d = ImageDraw.Draw(img)
    dots(d, "#c9dcbc")
    d.rectangle([0, 0, W, 70], fill=B)
    d.text((40, 20), "Senad Ličina", font=hack(24, True), fill=A)
    d.text((240, 24), "· 1st · He/Him · Head of AI Slop at Chaos Communication Congress", font=hack(19), fill=LG)
    d.text((340, 96), "CHIEF SLOP", font=jersey(150), fill=B)
    mark(d, (340, 228), "OFFICER", font=jersey(150), fg=A, bg=B)
    lines = ["Thought leader. Prompt whisperer. 10x hallucinator.",
             "Turning tokens into vibes since forever.",
             "#OpenToSlop  #Agentic  #Synergy  #FortyCeeThree"]
    for i, ln in enumerate(lines):
        d.text((340, 386 + i * 32), ln, font=hack(20, i == 2), fill=B if i < 2 else "#2b6b12")
    # the "open to work" ring, but for slop
    cx, cy, r = 1250, 280, 185
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=PINK, outline=B, width=6)
    put(img, seal(330), cx - 165, cy - 165)
    d.rectangle([cx - 140, cy + 150, cx + 140, cy + 196], fill=B)
    d.text((cx, cy + 173), "#OPENTOSLOP", font=jersey(46), fill=PINK, anchor="mm")
    return "chief-slop-officer", img


def slop_factory():
    img = Image.new("RGBA", (W, H), B)
    d = ImageDraw.Draw(img)
    # hazard stripes on top
    for x in range(-60, W + 60, 60):
        d.polygon([(x, 0), (x + 30, 0), (x + 10, 22), (x - 20, 22)], fill=AMBER)
    d.text((40, 44), "SLOP FACTORY", font=jersey(170), fill=A)
    d.text((40, 196), "HEAD OF PRODUCTION: @SENCI@CHAOS.SOCIAL", font=hack(22, True), fill=G)
    # counter board, top right
    bx = 1010
    d.rectangle([bx, 50, W - 40, 230], outline=G, width=3)
    rows = [("UNITS SHIPPED", "∞"), ("HUMAN REVIEW", "SKIPPED"), ("BUGS", "FEATURES"), ("VIBES", "IMMACULATE")]
    for i, (k, v) in enumerate(rows):
        d.text((bx + 20, 66 + i * 40), k, font=hack(20), fill=LG)
        d.text((W - 60, 66 + i * 40), v, font=hack(20, True), fill=AMBER, anchor="ra")
    # conveyor belt: citizens in, seals out
    y = 440
    d.rectangle([SAFE_X + 40, y, W - 30, y + 18], fill=DG, outline=G, width=2)
    for x in range(SAFE_X + 60, W - 30, 46):
        d.ellipse([x, y + 3, x + 12, y + 15], fill=G)
    x = SAFE_X + 70
    for n in ["Mona", "bip", "Barbara"]:
        c = svg(f"Citizens/{n}.svg", 92)
        put(img, c, x, y - c.height)
        x += 130
    arrow = svg("Icons_Deco/Arrow.svg", 90, {"#[0-9a-f]{6}": AMBER})
    put(img, arrow, x - 10, y - 100)
    # the machine
    mx = x + 100
    d.rectangle([mx, 280, mx + 230, y], fill=PINK, outline=A, width=4)
    d.text((mx + 115, 330), "LLM", font=jersey(84), fill=B, anchor="mm")
    d.text((mx + 115, 400), "trust me bro", font=hack(18, True), fill=B, anchor="mm")
    put(img, arrow, mx + 245, y - 100)
    s = seal(130)
    for i in range(2):
        put(img, s, mx + 345 + i * 120, y - 128)
    star(img, mx + 20, 250, 34, TEAL, 10)
    return "slop-factory", img


def main():
    for name, img in (head_of_slop(), slop_master(), chief_slop_officer(), slop_factory()):
        out = HERE / f"cover-{name}.png"
        img.convert("RGB").save(out, optimize=True)
        print(out)


if __name__ == "__main__":
    main()
