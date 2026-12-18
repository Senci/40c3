"""Animated version of the avatar (character.py #09: unicorn, purple, dark laptop) for Mastodon / chaos.social.
Loop: head bobs, eyes blink, the Blinkenheart sticker beats, sparkles twinkle around the horn.
Usage: python3 themes/avatar/animate.py -> themes/avatar/40c3-avatar.gif (400x400, < 2 MB)"""

import math

from PIL import Image, ImageDraw

from character import BLUSH, BOX, HERE, OX, OY, PX, PURPLE, STICKERS, B, G, cx, hh, hw, hy, k, render, render_svg
from variants import A, AMBER

N, MS, SIZE = 40, 60, 400  # frames, ms per frame, output px


def at(x, y):
    return round((x - OX) * k), round((y - OY) * k)


def part(name):
    x, y, w, _ = BOX[name]
    p = render_svg(name, w * k)
    return p, (round((x + w / 2 - OX) * k - p.width / 2), round((y - OY) * k))


def lib(rel, xc, top, w, swaps=None):
    p = render(f"{rel}.svg", w * k, swaps)
    return p, (round((xc - OX) * k - p.width / 2), round((top - OY) * k))


def layer(*items):
    img = Image.new("RGBA", (PX, PX), (0, 0, 0, 0))
    for p, xy in items:
        img.alpha_composite(p, xy)
    return img


bg = Image.new("RGBA", (PX, PX), PURPLE)
body = layer(part("body"))
head = layer(part("head"), part("nose"), part("mouth"),
             lib("Deco_Head/DecoHead_Horn", cx, hy + hh * -0.42, hw * 0.14),
             lib(f"Deco_Head/{BLUSH[0]}", cx, hy + hh * BLUSH[1], hw * BLUSH[2]))
eyes, eyes_xy = part("eyes")

laptop = Image.new("RGBA", (PX, PX), (0, 0, 0, 0))
d = ImageDraw.Draw(laptop)
lw = round(22 * k)
d.polygon([at(330, 2150), at(1770, 2150), at(1880, 2250), at(220, 2250)], fill="#2a4423", outline=G, width=lw)
d.rounded_rectangle([*at(400, 1540), *at(1700, 2165)], radius=round(45 * k), fill=B, outline=G, width=lw)
heart = None
for rel, x, top, w, col in STICKERS:
    p, xy = lib(f"../Assets/{rel}", x, top, w, {G: col})
    if "Blinkenheart" in rel:
        heart = (p, (xy[0] + p.width / 2, xy[1] + p.height / 2))
    else:
        laptop.alpha_composite(p, xy)

star = render("../Assets/Icons_Deco/Star.svg", 150 * k, {G: AMBER})
star_l = render("../Assets/Icons_Deco/Star.svg", 150 * k, {G: A})
SPARKS = [(cx - 330, hy - 300, 0.0, star), (cx + 300, hy - 180, 0.33, star_l), (cx - 420, hy + 60, 0.66, star_l), (cx + 430, hy - 420, 0.5, star)]


def scaled(p, s):
    return p.resize((max(1, round(p.width * s)), max(1, round(p.height * s))), Image.Resampling.LANCZOS)


frames = []
for i in range(N):
    t = i / N
    f = bg.copy()
    for x, y, ph, st in SPARKS:  # twinkle: grow + shrink once per loop, staggered
        s = max(0.0, math.sin(2 * math.pi * (t + ph)))
        if s > 0.05:
            p = scaled(st, s)
            cxp, cyp = at(x, y)
            f.alpha_composite(p, (cxp - p.width // 2, cyp - p.height // 2))
    bob = round(10 * math.sin(2 * math.pi * t * 2))  # two bobs per loop
    f.alpha_composite(body, (0, bob // 3))
    f.alpha_composite(head, (0, bob))
    blink = {28: 0.5, 29: 0.1, 30: 0.1, 31: 0.5}.get(i, 1.0)
    e = eyes.resize((eyes.width, max(1, round(eyes.height * blink))), Image.Resampling.LANCZOS)
    f.alpha_composite(e, (eyes_xy[0], eyes_xy[1] + bob + (eyes.height - e.height) // 2))
    f.alpha_composite(laptop)
    beat = math.exp(-((t * 2 % 1 - 0.1) ** 2) / 0.002) + 0.6 * math.exp(-((t * 2 % 1 - 0.25) ** 2) / 0.002)  # lub-dub
    p = scaled(heart[0], 1 + 0.18 * beat)
    f.alpha_composite(p, (round(heart[1][0] - p.width / 2), round(heart[1][1] - p.height / 2)))
    frames.append(f.convert("RGB").resize((SIZE, SIZE), Image.Resampling.LANCZOS))

strip = Image.new("RGB", (SIZE, SIZE * 8))  # palette from frames across the loop, so every sparkle/beat colour is in it
for j in range(8):
    strip.paste(frames[j * N // 8], (0, SIZE * j))
pal = strip.quantize(colors=128, method=Image.Quantize.MEDIANCUT)
q = [fr.quantize(palette=pal, dither=Image.Dither.NONE) for fr in frames]
out = HERE / "40c3-avatar.gif"
q[0].save(out, save_all=True, append_images=q[1:], duration=MS, loop=0, optimize=True, disposal=1)
print(out, out.stat().st_size // 1024, "KiB")
