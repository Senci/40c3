"""Avatar options built around Senad's own citizen (themes/avatar/character.svg, made in the 40C3 Citizen Creator).
The face and body stay exactly as created (same parts, same positions); options vary background, colours and
official Citizen Creator accessories (CC0).
Usage: python3 themes/avatar/character.py -> themes/avatar/character/NN-name.png + options.html"""

import base64
import io
import re
import subprocess
from pathlib import Path

from PIL import Image, ImageDraw

from variants import AMBER, LAV, ORANGE, PINK, PURPLE, TEAL, A, B, G, render, svg_size

HERE = Path(__file__).resolve().parent
OUT = HERE / "character"
PX = 1024
U, OX, OY = 2200, -50, 60  # canvas covers x -50..2150, y 60..2260 of the character's own coordinates
k = PX / U
# parts: Body_Halfcircle, Head_Cat, Eyes0, Nose1, Mouth6
OWN = {m[0]: m[1] for m in re.findall(r'<svg id="(\w+)"[^>]*>(.*?)</svg>', (HERE / "character.svg").read_text(), re.S)}
VB = {m[0]: m[1] for m in re.findall(r'<svg id="(\w+)"[^>]*?viewBox="([^"]+)"', (HERE / "character.svg").read_text())}
BOX = {m[0]: tuple(map(float, m[1:])) for m in re.findall(
    r'<svg id="(\w+)"[^>]*? x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"', (HERE / "character.svg").read_text())}
hx, hy, hw, hh = BOX["head"]
cx = hx + hw / 2
ey = BOX["eyes"][1]


def render_svg(name, width_px, swaps=None):
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{VB[name]}">{OWN[name]}</svg>'
    if swaps:
        svg = re.sub("|".join(swaps), lambda m: "\x00" + swaps[m.group(0).lower()], svg, flags=re.I).replace("\x00", "")
    png = subprocess.run(["rsvg-convert", "-w", str(max(1, round(width_px)))], input=svg.encode(), check=True, capture_output=True).stdout
    return Image.open(io.BytesIO(png)).convert("RGBA")


def compose(v):
    img = Image.new("RGBA", (PX, PX), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    bg = v.get("bg", B)
    if v.get("pattern"):  # Pattern Creator SVG (backgrounds/), centre-cropped square, optionally recoloured + dimmed
        name, col, dim = v["pattern"]
        svg = (HERE / "backgrounds" / f"{name}.svg").read_text()
        if col:
            svg = re.sub(G, col, svg, flags=re.I)
        vw, vh = map(float, re.search(r'viewBox="0 0 ([\d.]+) ([\d.]+)"', svg).groups())
        png = subprocess.run(["rsvg-convert", "-h" if vw > vh else "-w", str(PX)], input=svg.encode(), check=True, capture_output=True).stdout
        p = Image.open(io.BytesIO(png)).convert("RGBA")
        x, y = (p.width - PX) // 2, (p.height - PX) // 2
        p = p.crop((x, y, x + PX, y + PX))
        img.alpha_composite(Image.blend(Image.new("RGBA", p.size, B), p, 1 - dim) if dim else p)
    elif v.get("tile"):
        d.rounded_rectangle([0, 0, PX - 1, PX - 1], radius=80, fill=bg)
    else:
        d.rectangle([0, 0, PX, PX], fill=bg)
        for y in range(0, PX, 32):
            for x in range(0, PX, 32):
                d.rectangle([x, y, x + 3, y + 3], fill="#0B2709")
    if v.get("frame"):
        d.rectangle([44, 44, PX - 45, PX - 45], outline=G, width=20)

    def put(rel, x_center, top, w, swaps=None):
        p = render(f"{rel}.svg", w * k, swaps)
        img.alpha_composite(p, (round((x_center - OX) * k - p.width / 2), round((top - OY) * k)))

    def part(name, swaps=None):  # the citizen's own SVG blocks, so colours stay exactly as created
        x, y, w, _ = BOX[name]
        p = render_svg(name, w * k, swaps)
        img.alpha_composite(p, (round((x + w / 2 - OX) * k - p.width / 2), round((y - OY) * k)))

    part("body", v.get("body_swap"))
    part("head", {G: v["skin"]} if v.get("skin") else None)
    for name in ("eyes", "nose", "mouth"):
        part(name, v.get(f"{name}_swap"))
    for name, top, wmul, sw in v.get("deco_head", []):
        put(f"Deco_Head/{name}", cx, hy + hh * top, hw * wmul, sw)
    if v.get("hat"):
        hat, top, wmul = v["hat"]
        put(f"Hat/{hat}", cx, hy + hh * top, hw * wmul, v.get("hat_swap"))
    for db, x, top, w, sw in v.get("deco_body", []):
        put(f"Deco_Body/{db}", x, top, w, sw)
    if v.get("laptop"):  # lid facing out, in the part style: flat fill, thick dark outline, sticker icons
        lid, edge, line = (*v["laptop"], B)[:3]
        c = lambda x, y: ((x - OX) * k, (y - OY) * k)  # noqa: E731
        lw = round(22 * k)
        d.polygon([c(330, 2150), c(1770, 2150), c(1880, 2250), c(220, 2250)], fill=edge, outline=line, width=lw)
        d.rounded_rectangle([*c(400, 1540), *c(1700, 2165)], radius=round(45 * k), fill=lid, outline=line, width=lw)
        for rel, x, top, w, col in v.get("stickers", []):
            put(f"../Assets/{rel}", x, top, w, {G: col})
    return img


GLASSES = ("DecoHead_Glasses", (ey - 40 - hy) / hh, 1.0, None)
HEADSET = ("DecoHead_Headset", -0.06, 1.22, None)
BLUSH = ("DecoHead_Blush", 0.6, 0.9, None)
MATE = ("DecoBody_Mate", 1800, 1250, 300, None)
KEYBOARD = ("DecoBody_Keyboard", 1050, 1900, 1500, None)

STICKERS = [("Logos/40C3_Logo_0", 1050, 1690, 300, G), ("Icons_Deco/Icon_Blinkenheart", 640, 1630, 250, PINK),
            ("Icons_Deco/Chaosknoten", 1450, 1860, 230, TEAL), ("Icons_Deco/Star", 640, 1930, 150, AMBER)]
UNICORN = dict(tile=True, bg=PURPLE, deco_head=[("DecoHead_Horn", -0.42, 0.14, None), BLUSH], stickers=STICKERS)

V = [
    ("original", dict()),
    ("pink-tile", dict(tile=True, bg=PINK)),
    ("teal-headset", dict(tile=True, bg=TEAL, deco_head=[HEADSET])),
    ("beanie-hacker", dict(hat=("Hat_Beanie", -0.34, 1.12), hat_swap={G: PINK}, deco_head=[GLASSES], deco_body=[KEYBOARD, MATE])),
    ("gnome-sysadmin", dict(hat=("Hat_GNOME", -0.6, 1.02), hat_swap={G: PINK, B: PINK}, deco_body=[KEYBOARD])),
    ("cap-phreak", dict(frame=True, hat=("Hat_Cap", -0.1, 1.15), hat_swap={G: AMBER}, deco_body=[("DecoBody_Telephone", 1830, 1150, 230, None)])),
    ("catears-lemon", dict(tile=True, bg=LAV, deco_head=[("DecoHead_Catears", -0.1, 1.4, None), ("DecoHead_Lemon", -0.3, 0.45, None), BLUSH])),
    ("unicorn", dict(deco_head=[("DecoHead_Horn", -0.42, 0.14, None), BLUSH], deco_body=[MATE])),
    ("unicorn-laptop-dark", dict(UNICORN, laptop=(B, "#2a4423", G))),
    ("unicorn-laptop-light", dict(UNICORN, laptop=(A, "#b9d3a8"))),
    ("unicorn-laptop-green", dict(UNICORN, laptop=(G, "#4d8a2e"), stickers=[(r, x, t, w, B if col == G else col) for r, x, t, w, col in STICKERS])),
    *[(f"unicorn-laptop-{n}{'-dim' if dim else ''}", dict(UNICORN, tile=False, pattern=(n, col, dim), laptop=(B, "#2a4423", G)))
      for n, col in [("green-s2-0", None), ("green-s3-0", None), ("green-s3-1", None), ("green-s4-0", None), ("green-s4-1", None),
                     ("green-s3-2", PURPLE), ("mix-0", None), ("download-purple-0", None), ("download-purple-1", None)]
      for dim in (0, 0.55)],
    ("unicorn-laptop-dark-plain", dict(UNICORN, laptop=(B, "#2a4423", G), stickers=STICKERS[:1])),
    ("pirate", dict(tile=True, bg=AMBER, hat=("Hat_Large", -0.32, 1.5), hat_swap={G: B, B: G}, deco_head=[("DecoHead_Eyepatch", 0.15, 0.78, None)])),
    ("mono", dict(frame=True, skin=A, body_swap={G: A}, deco_head=[("DecoHead_Headset", -0.06, 1.22, {A: G})])),
    ("helmet-hardware", dict(hat=("Hat_Helmet", -0.4, 1.15), hat_swap={G: AMBER}, deco_body=[MATE])),
    ("music-chaos", dict(tile=True, bg=PURPLE, deco_head=[HEADSET], deco_body=[("DecoBody_Music", 1050, 1650, 1100, None)])),
    ("agent-deckt", dict(frame=True, deco_head=[GLASSES], deco_body=[("DecoBody_Agent_DECKT", 1830, 1150, 380, None)])),
    ("masked-anon", dict(hat=("Hat_Beanie", -0.34, 1.12), hat_swap={G: B, B: G}, deco_head=[("DecoHead_Mask", 0.56, 0.95, None)], deco_body=[KEYBOARD])),
    ("orange-mate", dict(tile=True, bg=ORANGE, deco_head=[GLASSES], deco_body=[MATE])),
    ("bearded-wizard", dict(hat=("Hat_GNOME", -0.6, 1.02), hat_swap={G: LAV, B: LAV}, deco_head=[("DecoHead_Beard1", 0.74, 0.9, None)],
                            deco_body=[("DecoBody_MagicWand", 1800, 1150, 260, None)])),
]


def main():
    OUT.mkdir(exist_ok=True)
    for old in OUT.glob("*.png"):
        old.unlink()
    cards = []
    for i, (name, spec) in enumerate(V, 1):
        img = compose(spec)
        img.save(OUT / f"{i:02d}-{name}.png")
        buf = io.BytesIO()
        img.resize((256, 256), Image.Resampling.LANCZOS).save(buf, "PNG")
        cards.append((i, name, base64.b64encode(buf.getvalue()).decode()))
    html = ["""<style>
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px}
.card{border:2px solid var(--border);padding:8px;cursor:pointer;text-align:center;font-size:12px}
.card:hover{border-color:#75b54b}
.pics{display:flex;gap:6px;align-items:center;justify-content:center;margin-top:6px}
.big{width:100%;aspect-ratio:1;border-radius:50%}
.small{width:34px;height:34px;border-radius:50%}
.n{color:#75b54b;font-weight:bold}
</style><div class="grid">"""]
    for i, name, b64 in cards:
        html.append(f'<div class="card" data-hermes-send="Use avatar #{i} ({name}) from my citizen.">'
                    f'<img class="big" src="data:image/png;base64,{b64}">'
                    f'<div class="pics"><img class="small" src="data:image/png;base64,{b64}"><span><span class="n">#{i}</span> {name}</span></div></div>')
    html.append("</div>")
    (OUT / "options.html").write_text("\n".join(html))
    print(OUT / "options.html", len(cards))


if __name__ == "__main__":
    main()
