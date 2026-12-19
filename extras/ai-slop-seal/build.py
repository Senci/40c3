"""The AI Slop Ultras quality seal: a rosette starring bep, the round 40C3 citizen, with a crown.

Official 40C3 artwork (bep, Star, Fairydust) is CC0; fonts are Jersey 10 (OFL) and Hack (MIT).
Usage: python3 extras/ai-slop-seal/build.py -> seal.png (1024 px) + seal-256.png + seal-dark.png preview.
"""

import io
import math
import re
import subprocess
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
FONTS = ROOT / "src/assets/fonts"
JERSEY = str(FONTS / "jersey-10-latin-400-normal.woff2")
HACK = str(FONTS / "Hack-Bold.woff2")
B, A, G, LG = "#031202", "#dfeed5", "#75b54b", "#a6d883"
AMBER, PINK, ROSE, TEAL, LAV = "#fab93e", "#eb5d9d", "#eb6f83", "#13aea3", "#999fcd"

SS = 2  # supersampling
N = 1024 * SS
C = N / 2


def S(v):
    return v * SS


def svg(path, w, swaps=None):
    s = Path(path).read_text()
    for a, b in (swaps or {}).items():
        s = re.sub(a, b, s, flags=re.I)
    png = subprocess.run(["rsvg-convert", "-w", str(round(w))], input=s.encode(), check=True, capture_output=True).stdout
    return Image.open(io.BytesIO(png)).convert("RGBA")


def paste_c(img, part, cx, cy, rot=0):
    if rot:
        part = part.rotate(rot, expand=True, resample=Image.BICUBIC)
    img.alpha_composite(part, (round(cx - part.width / 2), round(cy - part.height / 2)))


def arc_text(img, text, radius, font, fill, center_deg, bottom=False, spacing=1.0):
    """Glyph-by-glyph text on a circle; top text reads clockwise, bottom text reads left to right."""
    widths = [font.getlength(ch) * spacing for ch in text]
    total = sum(widths)
    span = total / radius  # radians
    a = math.radians(center_deg) + (span / 2 if bottom else -span / 2)
    for ch, w in zip(text, widths):
        mid = a + (-(w / 2) / radius if bottom else (w / 2) / radius)
        x, y = C + radius * math.cos(mid), C + radius * math.sin(mid)
        box = font.getbbox(ch)
        gw, gh = max(1, box[2] + 8), max(1, font.size + 16)
        g = Image.new("RGBA", (round(gw), round(gh)), (0, 0, 0, 0))
        ImageDraw.Draw(g).text((gw / 2, gh / 2), ch, font=font, fill=fill, anchor="mm")
        rot = -math.degrees(mid) - (90 if not bottom else -90)
        paste_c(img, g, x, y, rot)
        a += -(w / radius) if bottom else (w / radius)


def star(d, cx, cy, r, fill, outline=None, width=0, points=4, inner=0.38):
    pts = []
    for i in range(points * 2):
        ang = math.pi * i / points - math.pi / 2
        rr = r if i % 2 == 0 else r * inner
        pts.append((cx + rr * math.cos(ang), cy + rr * math.sin(ang)))
    d.polygon(pts, fill=fill, outline=outline, width=width)


def build(simple=False):
    """simple: no ring text or fine print, one big banner word: readable at header size."""
    img = Image.new("RGBA", (N, N), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    # ribbon tails behind the rosette
    for side, col in ((-1, TEAL), (1, PINK)):
        x0 = C + side * S(70)
        tail = [(x0 - S(62), C + S(250)), (x0 + S(62), C + S(250)),
                (x0 + side * S(150) + S(62), C + S(505)), (x0 + side * S(150), C + S(462)),
                (x0 + side * S(150) - S(62), C + S(505))]
        d.polygon(tail, fill=col, outline=B, width=S(10))

    # rosette: 36-point sunburst, two-tone teeth, thick dark outline
    pts = []
    for i in range(72):
        ang = math.pi * i / 36
        r = S(470) if i % 2 == 0 else S(425)
        pts.append((C + r * math.cos(ang), C + r * math.sin(ang)))
    d.polygon(pts, fill=G, outline=B, width=S(12))
    for i in range(0, 72, 4):  # lighter every other tooth
        a0, a1, a2 = (math.pi * (i + k) / 36 for k in (-1, 0, 1))
        d.polygon([(C + S(425) * math.cos(a0), C + S(425) * math.sin(a0)),
                   (C + S(470) * math.cos(a1), C + S(470) * math.sin(a1)),
                   (C + S(425) * math.cos(a2), C + S(425) * math.sin(a2)), (C, C)], fill=LG)
    d.ellipse([C - S(418), C - S(418), C + S(418), C + S(418)], fill=G)
    # text band
    d.ellipse([C - S(402), C - S(402), C + S(402), C + S(402)], fill=B)
    d.ellipse([C - S(388), C - S(388), C + S(388), C + S(388)], outline=G, width=S(4))
    d.ellipse([C - S(292), C - S(292), C + S(292), C + S(292)], outline=G, width=S(4))
    # dotted pixel ring inside the band
    for i in range(120):
        ang = 2 * math.pi * i / 120
        x, y = C + S(377) * math.cos(ang), C + S(377) * math.sin(ang)
        if i % 2 == 0:
            d.rectangle([x - S(2), y - S(2), x + S(2), y + S(2)], fill="#3b5831")

    if not simple:
        jersey_ring = ImageFont.truetype(JERSEY, S(62))
        arc_text(img, "OFFICIALLY CERTIFIED AI SLOP", S(326), jersey_ring, A, -90, spacing=1.08)
        arc_text(img, "ULTRAS DISCLOSE", S(326), jersey_ring, AMBER, 90, bottom=True, spacing=1.12)
    # side markers on the band
    for ang in (180, 0):
        x, y = C + S(340) * math.cos(math.radians(ang)), C + S(340) * math.sin(math.radians(ang))
        star(d, x, y, S(26), AMBER, B, S(3))

    # centre disc with a faint pixel grid
    d.ellipse([C - S(286), C - S(286), C + S(286), C + S(286)], fill=A)
    grid = Image.new("RGBA", img.size, (0, 0, 0, 0))
    gd = ImageDraw.Draw(grid)
    for y in range(int(C - S(286)), int(C + S(286)), S(24)):
        for x in range(int(C - S(286)), int(C + S(286)), S(24)):
            gd.rectangle([x, y, x + S(3), y + S(3)], fill="#c9dcbc")
    mask = Image.new("L", img.size, 0)
    ImageDraw.Draw(mask).ellipse([C - S(280), C - S(280), C + S(280), C + S(280)], fill=255)
    clip = Image.new("RGBA", img.size, (0, 0, 0, 0))
    clip.paste(grid, mask=mask)
    img.alpha_composite(clip)
    d = ImageDraw.Draw(img)

    # bep, the round citizen, smug, with a crown and sparkles
    bep = svg(ROOT / "design-assets/Assets/Citizens/bep.svg", S(300))  # official, unmodified
    paste_c(img, bep, C, C - S(28))
    # bep's antenna ball is the disc's own pale colour: ring it so it stays visible
    k = S(300) / 82.89
    bx, by_, br = C + (72.82 - 41.445) * k, C - S(28) + (8.45 - 49.305) * k, 8.44 * k
    ImageDraw.Draw(img).ellipse([bx - br, by_ - br, bx + br, by_ + br], outline=B, width=S(4))
    # crown: amber with dark outline and gems, worn at a rakish angle on the left slope (antenna stays free)
    cw, ch = S(240), S(150)
    cr = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
    cd = ImageDraw.Draw(cr)
    X, Y = cw / 2, S(95)
    cd.polygon([(X - S(80), Y + S(44)), (X - S(88), Y - S(22)), (X - S(44), Y + S(8)), (X, Y - S(46)),
                (X + S(44), Y + S(8)), (X + S(88), Y - S(22)), (X + S(80), Y + S(44))], fill=AMBER, outline=B, width=S(8))
    cd.rectangle([X - S(80), Y + S(28), X + S(80), Y + S(44)], fill="#f28931", outline=B, width=S(5))
    for gx, gc in ((-S(42), PINK), (0, TEAL), (S(42), PINK)):
        cd.rectangle([X + gx - S(8), Y + S(30), X + gx + S(8), Y + S(42)], fill=gc, outline=B, width=S(3))
    for px, py in ((-S(88), -S(22)), (0, -S(46)), (S(88), -S(22))):
        cd.ellipse([X + px - S(10), Y + py - S(10), X + px + S(10), Y + py + S(10)], fill=A, outline=B, width=S(4))
    paste_c(img, cr, C - S(98), C - S(118), 35)
    d = ImageDraw.Draw(img)
    # sparkles (official star, amber + teal)
    for x, y, w, col, rot in ((C - S(190), C - S(120), 64, AMBER, 12), (C + S(196), C - S(150), 50, TEAL, -10),
                              (C + S(170), C + S(40), 36, AMBER, 0), (C - S(206), C + S(36), 30, PINK, 20)):
        st = svg(ROOT / "design-assets/Assets/Icons_Deco/Star.svg", S(w), {"#[0-9a-f]{6}": col})
        paste_c(img, st, x, y, rot)

    # banner across the bottom of the disc
    by = C + S(150)
    if simple:  # one fat banner right across the seal, edge to edge
        d.rectangle([C - S(450), by - S(80), C + S(450), by + S(100)], fill=PINK, outline=B, width=S(14))
        d.text((C, by + S(14)), "AI SLOP", font=ImageFont.truetype(JERSEY, S(190)), fill=B, anchor="mm")
        return img.resize((1024, 1024), Image.LANCZOS)
    d.polygon([(C - S(330), by - S(10)), (C - S(270), by - S(10)), (C - S(270), by + S(70)), (C - S(330), by + S(70)),
               (C - S(300), by + S(30))], fill="#b5307a", outline=B, width=S(8))
    d.polygon([(C + S(330), by - S(10)), (C + S(270), by - S(10)), (C + S(270), by + S(70)), (C + S(330), by + S(70)),
               (C + S(300), by + S(30))], fill="#b5307a", outline=B, width=S(8))
    d.rectangle([C - S(284), by - S(40), C + S(284), by + S(50)], fill=PINK, outline=B, width=S(9))
    ImageDraw.Draw(img).text((C, by + S(4)), "PREMIUM SLOP*", font=ImageFont.truetype(JERSEY, S(84)), fill=B, anchor="mm")
    # tiny legal line
    small = ImageFont.truetype(HACK, S(15))
    d.text((C, by + S(72)), "*artisanal, small-batch,", font=small, fill=B, anchor="mm")
    d.text((C, by + S(92)), "hallucinated with love", font=small, fill=B, anchor="mm")
    out = img.resize((1024, 1024), Image.LANCZOS)
    return out


def main():
    seal = build()
    seal.save(HERE / "seal.png")
    seal.resize((256, 256), Image.LANCZOS).save(HERE / "seal-256.png")
    bg = Image.new("RGBA", (1200, 1200), B)
    bg.alpha_composite(seal, (88, 60))
    bg.convert("RGB").save(HERE / "seal-dark.png")
    # the site's header band (webp: small, and the kit page loads no PNGs)
    build(simple=True).resize((256, 256), Image.LANCZOS).save(HERE / "seal-simple-256.webp", quality=90, method=6)
    print(HERE / "seal.png")


if __name__ == "__main__":
    main()
