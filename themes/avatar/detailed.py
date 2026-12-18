"""Detailed takes on avatar #2 (masked anon), built from official 40C3 Citizen Creator parts + deco icons (CC0).
Usage: python3 themes/avatar/detailed.py -> themes/avatar/options/anon-*.png + anon.html"""

import base64
import io
import random
import re
import subprocess
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[2]
CC = ROOT / "design-assets/Citizen_Creator_Assets"
AS = ROOT / "design-assets/Assets"
OUT = Path(__file__).resolve().parent / "options"
HACK = ROOT / "src/assets/fonts/Hack-Bold.woff2"
JERSEY = ROOT / "skills/40c3-design/assets/fonts/jersey-10-latin-400-normal.woff2"
PX, U = 1024, 2200
K = PX / U
G, B, A, DK = "#75b54b", "#031202", "#dfeed5", "#2a4423"
PINK, TEAL, AMBER, LAV, PURPLE = "#eb6f83", "#13aea3", "#fab93e", "#999fcd", "#b78fbf"
CYCLE = [G, TEAL, LAV, PURPLE, "#eb5d9d", PINK, "#f28931", AMBER]


def svg(path, w_px, swaps=None):
    s = Path(path).read_text()
    if swaps:
        s = re.sub("|".join(swaps), lambda m: "\x00" + swaps[m.group(0).lower()], s, flags=re.I).replace("\x00", "")
    png = subprocess.run(["rsvg-convert", "-w", str(max(1, round(w_px)))], input=s.encode(), check=True, capture_output=True).stdout
    return Image.open(io.BytesIO(png)).convert("RGBA")


def tint(img, colour):
    out = Image.new("RGBA", img.size, colour)
    out.putalpha(img.getchannel("A"))
    return out


def size(path):
    vb = re.findall(r'viewBox="([^"]*)"', Path(path).read_text())[0].split()
    return float(vb[2]), float(vb[3])


def put(img, part, cx, top, w, swaps=None):
    p = svg(part, w * K, swaps)
    img.alpha_composite(p, (round(cx * K - p.width / 2), round(top * K)))
    return p


def glow(img, box, colour, radius, alpha):
    layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
    ImageDraw.Draw(layer).ellipse(box, fill=colour + format(alpha, "02x"))
    img.alpha_composite(layer.filter(ImageFilter.GaussianBlur(radius)))


def background(img, style, seed):
    d = ImageDraw.Draw(img)
    rnd = random.Random(seed)
    if style == "tile":
        d.rounded_rectangle([0, 0, PX - 1, PX - 1], radius=80, fill=G)
        return
    d.rectangle([0, 0, PX, PX], fill=B)
    # code rain: columns of Hack glyphs, brighter heads
    f = ImageFont.truetype(HACK, 22)
    glyphs = "01<>{}[]/\\=+*#$%&40C3fnordλ"
    for col in range(0, PX, 26):
        if rnd.random() < 0.35:
            continue
        head = rnd.randint(0, PX)
        length = rnd.randint(6, 22)
        for i in range(length):
            y = head - i * 26
            if 0 <= y < PX:
                a = max(20, 170 - i * 9) if i else 230
                d.text((col, y), rnd.choice(glyphs), fill=(117, 181, 75, a) if i else (166, 216, 131, a), font=f)
    # dim the rain so the citizen pops
    img.alpha_composite(Image.new("RGBA", img.size, (3, 18, 2, 165)))
    for y in range(0, PX, 32):  # pixel grid
        for x in range(0, PX, 32):
            d.rectangle([x, y, x + 2, y + 2], fill="#0B2709")
    if style in ("panel", "header"):  # Citizen Creator header bar (+ frame for "panel")
        if style == "panel":
            d.rectangle([30, 30, PX - 31, PX - 31], outline=G, width=10)
        d.rectangle([30, 30, PX - 31, 100], fill=G)
        d.text((56, 66), "CITIZEN :: ANONYMOUS", fill=B, font=ImageFont.truetype(JERSEY, 58), anchor="lm")
        for i, c in enumerate(CYCLE):
            d.rectangle([PX - 60 - (8 - i) * 22, 56, PX - 60 - (8 - i) * 22 + 14, 74], fill=c, outline=B, width=3)


def laptop(img, cx, top, w, stickers=True):
    """Laptop lid seen from behind, covered in official 40C3 deco stickers."""
    h = w * 0.62
    x0, y0 = cx - w / 2, top
    d = ImageDraw.Draw(img)
    box = [x0 * K, y0 * K, (x0 + w) * K, (y0 + h) * K]
    d.rounded_rectangle(box, radius=18, fill=DK, outline=B, width=7)
    d.rounded_rectangle([box[0] + 14, box[1] + 14, box[2] - 14, box[3] - 14], radius=10, outline=G, width=4)
    if not stickers:
        return
    lw = w * K
    # big 40C3 cube logo centre, stickers around it (pale sticker backs with dark outline)
    logo = tint(svg(AS / "Logos/40C3_Logo_0.svg", lw * 0.2), G)
    img.alpha_composite(logo, (round(box[0] + lw / 2 - logo.width / 2), round(box[1] + (box[3] - box[1]) * 0.4 - logo.height / 2)))
    picks = [("Icons_Deco/Chaosknoten.svg", A, 0.14, 0.18, 0.26, -12), ("Icons_Deco/Icon_Blinkenheart.svg", PINK, 0.12, 0.8, 0.22, 10),
             ("Icons_Deco/Fairydust.svg", A, 0.1, 0.18, 0.55, 8), ("Icons_Deco/Icon_Bitspider.svg", AMBER, 0.05, 0.86, 0.5, -8)]
    for rel, col, sw, fx, fy, rot in picks:
        ic = svg(AS / rel, lw * sw)
        st = Image.new("RGBA", (ic.width + 24, ic.height + 24), (0, 0, 0, 0))
        sd = ImageDraw.Draw(st)
        sd.rounded_rectangle([0, 0, st.width - 1, st.height - 1], radius=14, fill=B, outline=col, width=5)
        st.alpha_composite(tint(ic, col), (12, 12))
        st = st.rotate(rot, expand=True, resample=Image.BICUBIC)
        sx, sy = round(box[0] + lw * fx - st.width / 2), round(box[1] + (box[3] - box[1]) * fy - st.height / 2)
        shadow = tint(st, "#000000")
        shadow.putalpha(shadow.getchannel("A").point(lambda a: a * 0.45))
        img.alpha_composite(shadow, (sx + 6, sy + 7))
        img.alpha_composite(st, (sx, sy))
    # text sticker easter egg
    f = ImageFont.truetype(HACK, 20)
    tag = Image.new("RGBA", (118, 40), (0, 0, 0, 0))
    ImageDraw.Draw(tag).rounded_rectangle([0, 0, 117, 39], radius=8, fill=AMBER, outline=B, width=4)
    ImageDraw.Draw(tag).text((59, 20), "fnord", fill=B, font=f, anchor="mm")
    tag = tag.rotate(-7, expand=True, resample=Image.BICUBIC)
    img.alpha_composite(tag, (round(box[0] + lw * 0.68 - tag.width / 2), round(box[1] + (box[3] - box[1]) * 0.6 - tag.height / 2)))
    # lid edge highlight, power LED
    d.line([(box[0] + 30, box[1] + 9), (box[2] - 30, box[1] + 9)], fill="#4d7a40", width=3)
    d.ellipse([box[2] - 52, box[1] + 30, box[2] - 40, box[1] + 42], fill="#c8f0a8", outline=B, width=2)


def club_mate(w):
    """Detailed Club-Mate style bottle in the citizen look (thick dark outline), w px wide; 4x supersampled."""
    SS = 4
    W, H = 300, 1000  # design units
    k = w * SS / W
    img = Image.new("RGBA", (round(W * k), round(H * k)), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    def P(x, y):
        return (x * k, y * k)

    def quad(p0, c, p1, n=16):
        return [((1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * c[0] + t * t * p1[0], (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * c[1] + t * t * p1[1])
                for t in (i / n for i in range(n + 1))]

    right = [(196, 92), (196, 250)] + quad((196, 250), (272, 300), (272, 430)) + [(272, 930)] + quad((272, 930), (272, 982), (222, 982))
    sil = right + [(W - x, y) for x, y in reversed(right)]
    OUT_W = 16
    GLASS, GLASS_D, LIQ = "#8a4a12", "#5e300a", "#d8782a"
    d.polygon([P(*p) for p in sil], fill=GLASS)
    # liquid (lighter amber) up to the shoulder, with a meniscus line
    liq = [(x, max(y, 300)) for x, y in sil if y >= 280]
    d.polygon([P(*p) for p in [(77, 300), (223, 300)] + [p for p in right if p[1] > 300] + [(W - x, y) for x, y in reversed(right) if y > 300]],
              fill=LIQ)
    d.line([P(70, 300), P(230, 300)], fill="#f2a64a", width=round(6 * k))
    # shading: dark right flank, bright reflection stripes on the left
    d.polygon([P(234, 330), P(264, 410), P(264, 930), P(240, 962), P(234, 930)], fill="#a8561a")
    d.rounded_rectangle([P(48, 340), P(70, 930)], radius=10 * k, fill="#ffe2b8a0")
    d.rounded_rectangle([P(80, 360), P(88, 900)], radius=4 * k, fill="#ffe2b860")
    d.rounded_rectangle([P(118, 110), P(128, 240)], radius=4 * k, fill="#ffe2b880")
    # bubbles rising in the liquid
    rnd = random.Random(7)
    for _ in range(26):
        x, y, r = rnd.uniform(95, 225), rnd.uniform(320, 560), rnd.uniform(3, 8)
        d.ellipse([P(x - r, y - r), P(x + r, y + r)], outline="#ffd9a0", width=max(1, round(1.6 * k)))
    # body label: pale paper, blue-ish lavender band (Club-Mate's label is blue/yellow), big MATE
    lab = [P(30, 540), P(270, 870)]
    d.rectangle(lab, fill=A, outline=B, width=round(10 * k))
    d.rectangle([P(30, 540), P(270, 610)], fill=LAV, outline=B, width=round(10 * k))
    f_small = ImageFont.truetype(HACK, round(30 * k))
    d.text(P(150, 576), "CLUB", fill=B, font=f_small, anchor="mm")
    f_big = ImageFont.truetype(JERSEY, round(118 * k))
    d.text(P(150, 700), "MATE", fill=B, font=f_big, anchor="mm")
    # tiny leaf + 40C3 edition line
    leaf = quad((108, 790), (112, 752), (156, 756)) + quad((156, 756), (150, 792), (108, 790))
    d.polygon([P(*q) for q in leaf], fill=G, outline=B, width=round(4 * k))
    d.line([P(110, 788), P(146, 764)], fill=B, width=round(3 * k))
    d.text(P(190, 776), "40C3", fill=B, font=ImageFont.truetype(HACK, round(26 * k)), anchor="mm")
    d.rectangle([P(30, 820), P(270, 870)], fill=AMBER, outline=B, width=round(10 * k))
    d.text(P(150, 845), "0,5 L · KOFFEIN", fill=B, font=ImageFont.truetype(HACK, round(20 * k)), anchor="mm")
    # neck label (the classic diamond-ish collar)
    d.polygon([P(104, 262), P(196, 262), P(214, 300), P(150, 336), P(86, 300)], fill=A, outline=B, width=round(8 * k))
    d.text(P(150, 294), "M", fill=B, font=ImageFont.truetype(JERSEY, round(52 * k)), anchor="mm")
    # condensation droplets on the glass
    for x, y, r in [(250, 470), (60, 480), (245, 905), (78, 950), (230, 500), (100, 900)] and [(250, 470, 7), (60, 480, 6), (246, 905, 6), (80, 950, 5), (232, 512, 4), (102, 912, 4)]:
        d.ellipse([P(x - r, y - r * 1.3), P(x + r, y + r * 1.3)], fill="#ffe2b8c8", outline=B, width=max(1, round(2 * k)))
    # silhouette outline on top
    d.line([P(*p) for p in sil + sil[:1]], fill=B, width=round(OUT_W * k), joint="curve")
    # lip ring + crown cap with ridges
    d.rounded_rectangle([P(96, 70), P(204, 96)], radius=6 * k, fill=GLASS, outline=B, width=round(8 * k))
    cap = [(92, 22), (208, 22), (208, 64)] + [(208 - i * 116 / 14, 64 + (10 if i % 2 else 0)) for i in range(15)] + [(92, 64)]
    d.polygon([P(*p) for p in cap], fill="#c9c9b8", outline=B, width=round(7 * k))
    for i in range(1, 9):
        x = 92 + i * 116 / 9
        d.line([P(x, 26), P(x, 60)], fill="#8f8f80", width=round(4 * k))
    d.rectangle([P(100, 28), P(120, 58)], fill="#f4f4ea")
    return img.resize((round(W * k / SS), round(H * k / SS)), Image.LANCZOS)


def layer(part, cx, top, w, swaps=None):
    """Render a part onto its own full-size transparent canvas (so it can be shaded before compositing)."""
    p = svg(part, w * K, swaps)
    lay = Image.new("RGBA", (PX, PX), (0, 0, 0, 0))
    lay.alpha_composite(p, (round(cx * K - p.width / 2), round(top * K)))
    return lay


def fillmask(lay, colour, tol=40):
    diff = ImageChops.difference(lay.convert("RGB"), Image.new("RGB", lay.size, colour)).convert("L")
    m = diff.point(lambda v: 255 if v < tol else 0)
    return ImageChops.multiply(m, lay.getchannel("A").point(lambda a: 255 if a > 200 else 0))


def cel(lay, fill, shadow=None, light=None, dx=34, dy=34, ldx=10, ldy=10):
    """Two-tone cel shading inside the flat fill: shadow crescent bottom-right, thin light rim top-left."""
    m = fillmask(lay, fill)
    if shadow:
        sh = ImageChops.subtract(m, ImageChops.offset(m, -dx, -dy))
        lay.paste(Image.new("RGBA", lay.size, shadow), mask=sh)
    if light:
        li = ImageChops.subtract(m, ImageChops.offset(m, ldx, ldy))
        lay.paste(Image.new("RGBA", lay.size, light), mask=li)
    return m


def hatch(lay, m, colour, step, width, vertical=True):
    """Draw texture lines clipped to mask m."""
    tex = Image.new("RGBA", lay.size, (0, 0, 0, 0))
    td = ImageDraw.Draw(tex)
    for i in range(0, PX, step):
        td.line([(i, 0), (i, PX)] if vertical else [(0, i), (PX, i)], fill=colour, width=width)
    clip = Image.new("RGBA", lay.size, (0, 0, 0, 0))
    clip.paste(tex, mask=m)
    lay.alpha_composite(clip)


def anon(style="code", beanie=G, accent=PINK, mate=True, headset=False, seed=4):
    img = Image.new("RGBA", (PX, PX), (0, 0, 0, 0))
    background(img, style, seed)
    cx = 1100
    hw = 880
    hrel = CC / "Head/Head_Round1.svg"
    W, H = size(hrel)
    hh = hw * H / W
    htop = 1480 - hh
    body_fill = DK if style != "tile" else B
    # screen glow behind the citizen
    glow(img, [cx * K - 330, 1500 * K - 160, cx * K + 330, 1500 * K + 260], G, 70, 120)

    # hoodie: cel shading, fabric rib texture, seams, drawstrings at the neck
    hood = layer(CC / "Body/Body_Hoodie.svg", cx, 1520, 2050, {B: body_fill})
    hm = cel(hood, body_fill, shadow="#18291a", light="#3c5d33", dx=46, dy=30, ldx=8, ldy=8)
    hatch(hood, hm, "#ffffff0d", 10, 2, vertical=False)
    hd = ImageDraw.Draw(hood)
    for side in (-1, 1):  # raglan seams
        hd.line([((cx + side * 330) * K, 1600 * K), ((cx + side * 760) * K, 2200 * K)], fill="#1a2c17", width=5)
    img.alpha_composite(hood)
    d = ImageDraw.Draw(img)
    # head: cel shading + soft screen light from below
    head = layer(hrel, cx, htop, hw)
    cel(head, G, shadow="#5a9638", light="#a9dd84", dx=52, dy=40, ldx=12, ldy=12)
    img.alpha_composite(head)

    ey = htop + hh * 0.36
    for ex in (cx - hw * 0.19, cx + hw * 0.19):
        glow(img, [ex * K - 46, ey * K - 10, ex * K + 46, ey * K + 70], "#c8f0a8", 18, 150)
    eyes = layer(CC / "Eyes/Eyes4.svg", cx, ey, hw * 0.66)
    img.alpha_composite(eyes)
    d = ImageDraw.Draw(img)
    for side in (-1, 1):  # catchlights + lower-lid screen reflection
        px_, py_ = cx * K + side * 75, ey * K + 50
        d.ellipse([px_ - 12, py_ - 10, px_ - 2, py_], fill="#ffffff")
        d.ellipse([px_ + 4, py_ + 6, px_ + 9, py_ + 11], fill="#ffffffb0")
        

    # mask: fabric texture, screen light from below, stitched centre seam, grin with dark outline
    mt = htop + hh * 0.57
    mask = layer(CC / "Deco_Head/DecoHead_Mask.svg", cx, mt, hw * 0.98)
    mm = fillmask(mask, B)
    lit = ImageChops.subtract(mm, ImageChops.offset(mm, 0, -26))
    mask.paste(Image.new("RGBA", mask.size, "#123d0d"), mask=lit)
    hatch(mask, mm, "#ffffff0a", 7, 2, vertical=True)
    hatch(mask, mm, "#ffffff07", 7, 2, vertical=False)
    img.alpha_composite(mask)
    d = ImageDraw.Draw(img)
    mtop = mt * K
    for y in range(round(mtop + 18), round(mtop + 66), 12):  # centre seam stitches
        d.line([(cx * K, y), (cx * K, y + 6)], fill="#3c5d33", width=3)
    zig = [(cx * K - 120 + i * 30, mtop + 92 + (14 if i % 2 else -14)) for i in range(9)]
    d.line(zig, fill=B, width=19, joint="curve")
    d.line(zig, fill=A, width=11, joint="curve")
    for x, y in zig[1:-1:2]:  # tiny teeth shine
        d.ellipse([x - 3, y - 3, x + 3, y + 3], fill="#ffffff")

    # beanie: knit ribs + chevrons, cel shading, stitched 40C3 patch
    btop = htop - hh * 0.5
    hat = layer(CC / "Hat/Hat_Beanie.svg", cx, btop, hw * 1.04, {G: B, B: beanie})
    bm = cel(hat, B, shadow="#000600", light="#1c3a17", dx=40, dy=24, ldx=10, ldy=10)
    hatch(hat, bm, "#2a4a24", 16, 3, vertical=True)
    tex = Image.new("RGBA", hat.size, (0, 0, 0, 0))
    td = ImageDraw.Draw(tex)
    for y in range(0, PX, 18):
        for x in range(0, PX, 16):
            td.line([(x, y), (x + 8, y + 7), (x + 16, y)], fill="#ffffff12", width=2)
    clip = Image.new("RGBA", hat.size, (0, 0, 0, 0))
    clip.paste(tex, mask=bm)
    hat.alpha_composite(clip)
    img.alpha_composite(hat)
    d = ImageDraw.Draw(img)
    px0, py0 = cx * K, btop * K + 100
    d.rounded_rectangle([px0 - 46, py0 - 44, px0 + 46, py0 + 44], radius=10, fill="#0a1f09", outline=B, width=4)
    for i in range(0, 92, 12):  # dashed stitching
        for x0, y0, x1, y1 in [(px0 - 40 + i, py0 - 38, px0 - 34 + i, py0 - 38), (px0 - 40 + i, py0 + 38, px0 - 34 + i, py0 + 38),
                               (px0 - 40, py0 - 38 + i, px0 - 40, py0 - 32 + i), (px0 + 40, py0 - 38 + i, px0 + 40, py0 - 32 + i)]:
            if max(x0, x1) <= px0 + 40 and max(y0, y1) <= py0 + 38:
                d.line([(x0, y0), (x1, y1)], fill=beanie, width=3)
    patch = tint(svg(AS / "Logos/40C3_Logo_0.svg", 56), beanie)
    img.alpha_composite(patch, (round(px0 - patch.width / 2), round(py0 - patch.height / 2)))
    if headset:
        put(img, CC / "Deco_Head/DecoHead_Headset.svg", cx, htop - hh * 0.24, hw * 1.3)

    # laptop in front, with stickers
    laptop(img, cx, 1600, 1180)
    if mate:
        m = club_mate(300 * K)
        mx, my = round(1860 * K - m.width / 2), round(1110 * K)
        sh = Image.new("RGBA", img.size, (0, 0, 0, 0))
        ImageDraw.Draw(sh).ellipse([mx - 10, my + m.height - 22, mx + m.width + 30, my + m.height + 14], fill="#000000a0")
        img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(8)))
        img.alpha_composite(m, (mx, my))
    d = ImageDraw.Draw(img)
    for i, c in enumerate(CYCLE):  # palette LEDs on the lid edge
        x = PX / 2 - 4 * 30 + i * 30
        d.rectangle([x, PX - 34, x + 18, PX - 16], fill=c, outline=B, width=2)
        d.rectangle([x + 3, PX - 31, x + 7, PX - 27], fill="#ffffff90")

    # CRT finish: scanlines + vignette
    scan = Image.new("RGBA", img.size, (0, 0, 0, 0))
    sd = ImageDraw.Draw(scan)
    for y in range(0, PX, 3):
        sd.line([(0, y), (PX, y)], fill="#00000018")
    img.alpha_composite(scan)
    vig = Image.new("L", img.size, 0)
    ImageDraw.Draw(vig).ellipse([-PX * 0.25, -PX * 0.25, PX * 1.25, PX * 1.25], fill=255)
    vig = ImageChops.invert(vig.filter(ImageFilter.GaussianBlur(120))).point(lambda v: v * 0.55)
    dark = Image.new("RGBA", img.size, (0, 4, 0, 255))
    dark.putalpha(vig)
    img.alpha_composite(dark)
    return img


VARIANTS = {
    "anon-code": dict(style="code"),
    "anon-panel": dict(style="panel", beanie=PINK),
    "anon-header": dict(style="header", beanie=PINK),
    "anon-pink": dict(style="code", beanie=PINK),
    "anon-headset": dict(style="code", beanie=TEAL, headset=True, seed=9),
    "anon-tile": dict(style="tile", beanie=PINK, accent=AMBER),
}


def main():
    OUT.mkdir(exist_ok=True)
    cards = []
    for name, kw in VARIANTS.items():
        img = anon(**kw)
        img.save(OUT / f"{name}.png")
        buf = io.BytesIO()
        img.resize((384, 384), Image.LANCZOS).save(buf, "PNG")
        cards.append((name, base64.b64encode(buf.getvalue()).decode()))
        print(OUT / f"{name}.png")
    html = ["""<style>.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:14px}
.c{border:2px solid var(--border);padding:8px;cursor:pointer;font-family:Hack,monospace;font-size:12px;text-align:center}
.c:hover{border-color:#75b54b}.b{width:100%;aspect-ratio:1}.r{display:flex;gap:8px;align-items:center;justify-content:center;margin-top:6px}
.s{width:40px;height:40px;border-radius:50%}</style><div class="g">"""]
    for name, b64 in cards:
        html.append(f'<div class="c" data-hermes-send="Take {name}."><img class="b" src="data:image/png;base64,{b64}">'
                    f'<div class="r"><img class="s" src="data:image/png;base64,{b64}">{name}</div></div>')
    html.append("</div>")
    (OUT / "anon.html").write_text("\n".join(html))


if __name__ == "__main__":
    main()
