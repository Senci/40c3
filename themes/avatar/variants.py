"""16 avatar options assembled from the official 40C3 Citizen Creator parts (CC0).
Usage: python3 themes/avatar/variants.py -> themes/avatar/options/NN-name.png + options.html"""

import base64
import io
import re
import subprocess
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[2]
CC = ROOT / "design-assets/Citizen_Creator_Assets"
OUT = Path(__file__).resolve().parent / "options"
PX = 512
G, B, A = "#75b54b", "#031202", "#dfeed5"
PINK, TEAL, AMBER, LAV, PURPLE, ORANGE = "#eb6f83", "#13aea3", "#fab93e", "#999fcd", "#b78fbf", "#f28931"


def svg_size(rel):
    vb = re.findall(r'viewBox="([^"]*)"', (CC / rel).read_text())[0].split()
    return float(vb[2]), float(vb[3])


def render(rel, width_px, swaps=None):
    svg = (CC / rel).read_text()
    if swaps:
        svg = re.sub("|".join(swaps), lambda m: "\x00" + swaps[m.group(0).lower()], svg, flags=re.I).replace("\x00", "")
    png = subprocess.run(["rsvg-convert", "-w", str(max(1, round(width_px)))], input=svg.encode(), check=True, capture_output=True).stdout
    return Image.open(io.BytesIO(png)).convert("RGBA")


def compose(v):
    """v: dict with head, eyes, mouth, nose, hat, hair, deco_head, body, deco_body, bg, tint (head colour swap) ..."""
    U = 2200
    k = PX / U
    img = Image.new("RGBA", (PX, PX), (0, 0, 0, 0))
    bg = v.get("bg", B)
    d = ImageDraw.Draw(img)
    if v.get("tile"):  # coloured rounded tile like the official Luckycat / Blahaj boxes
        d.rounded_rectangle([0, 0, PX - 1, PX - 1], radius=40, fill=bg)
    else:
        d.rectangle([0, 0, PX, PX], fill=bg)
        for y in range(0, PX, 16):
            for x in range(0, PX, 16):
                d.rectangle([x, y, x + 1, y + 1], fill="#0B2709")
    if v.get("frame"):  # Citizen Creator style square frame
        d.rectangle([22, 22, PX - 23, PX - 23], outline=G, width=10)

    def put(rel, cx, top, w, swaps=None):
        p = render(rel, w * k, swaps)
        img.alpha_composite(p, (round(cx * k - p.width / 2), round(top * k)))
        return p.height / k

    hw = v.get("head_w", 900)  # head width in units
    hrel = f"Head/{v['head']}.svg"
    W, H = svg_size(hrel)
    hh = hw * H / W
    htop = v.get("head_top", 1560 - hh)
    cx = 1100
    ht = {"#75b54b": v["skin"]} if v.get("skin") else None

    if v.get("body"):
        bw = v.get("body_w", 1800)
        put(f"Body/{v['body']}.svg", cx, v.get("body_top", 1500), bw, v.get("body_swap"))
    if v.get("hair_back"):
        put(f"Hair/{v['hair_back']}.svg", cx, htop - hh * 0.12, hw * 1.32, v.get("hair_swap"))
    put(hrel, cx, htop, hw, ht)
    ey = htop + hh * v.get("eye_y", 0.42)
    if v.get("eyes"):
        put(f"Eyes/{v['eyes']}.svg", cx, ey, hw * v.get("eye_w", 0.62), v.get("eye_swap"))
    if v.get("nose"):
        put(f"Nose/{v['nose']}.svg", cx, htop + hh * 0.58, hw * 0.13)
    if v.get("mouth"):
        put(f"Mouth/{v['mouth']}.svg", cx, htop + hh * v.get("mouth_y", 0.72), hw * v.get("mouth_w", 0.32))
    for dh, sw in v.get("deco_head", []):
        name, _, mod = dh.partition(":")
        spec = {
            "DecoHead_Glasses": (ey - hh * 0.06, 1.08),
            "DecoHead_Mask": (htop + hh * (0.58 if mod == "low" else 0.52), 0.95 if mod == "low" else 1.12),
            "DecoHead_Eyepatch": (htop + hh * 0.2, 0.78),
            "DecoHead_Blush": (htop + hh * 0.56, 0.95),
            "DecoHead_Beard1": (htop + hh * 0.78, 0.95),
            "DecoHead_Headset": (htop - hh * 0.2, 1.32),
            "DecoHead_Catears": (htop - hh * 0.22, 1.45),
            "DecoHead_Horn": (htop - hh * 0.62, 0.14),
            "DecoHead_Lemon": (htop - hh * 0.45, 0.5),
        }[name]
        put(f"Deco_Head/{name}.svg", cx, spec[0], hw * spec[1], sw)
    if v.get("hat"):
        hat, top, wmul = v["hat"]
        put(f"Hat/{hat}.svg", cx, htop + hh * top, hw * wmul, v.get("hat_swap"))
    if v.get("hair"):
        hair, top, wmul = v["hair"]
        put(f"Hair/{hair}.svg", cx, htop + hh * top, hw * wmul, v.get("hair_swap"))
    for db, x, top, w, sw in v.get("deco_body", []):
        put(f"Deco_Body/{db}.svg", x, top, w, sw)
    return img


V = [
    # name, spec
    ("hacker-beanie", dict(head="Head_Round0", eyes="Eyes0", mouth="Mouth5", body="Body_Hoodie", body_swap={B: "#2a4423"},
                           hat=("Hat_Beanie", -0.38, 1.18), hat_swap={G: PINK},
                           deco_head=[("DecoHead_Glasses", None), ("DecoHead_Headset", None)],
                           deco_body=[("DecoBody_Keyboard", 1060, 1830, 1500, None), ("DecoBody_Mate", 1820, 1160, 280, None)])),
    ("masked-anon", dict(head="Head_Round1", eyes="Eyes4", eye_y=0.38, body="Body_Hoodie", body_swap={B: "#2a4423"},
                         hat=("Hat_Beanie", -0.52, 1.0), hat_swap={G: B, B: G},
                         deco_head=[("DecoHead_Mask:low", None)],
                         deco_body=[("DecoBody_Keyboard", 1100, 1850, 1500, None)])),
    ("skull-root", dict(head="Head_Skull", skin=A, eyes="Eyes3", mouth="Mouth7", body="Body_Hoodie",
                        hat=("Hat_Cap", -0.2, 1.15), hat_swap={G: TEAL},
                        deco_body=[("DecoBody_Mate", 1800, 1100, 300, None)], tile=True, bg=G)),
    ("cat-hacker", dict(head="Head_Cat", head_w=1000, eyes="Eyes1", eye_y=0.5, mouth="Mouth3", mouth_y=0.8, nose="Nose0", body="Body_Hoodie",
                        body_swap={B: "#2a4423"}, deco_head=[("DecoHead_Headset", None)],
                        deco_body=[("DecoBody_Keyboard", 1100, 1850, 1500, None)])),
    ("punk-phreaker", dict(head="Head_Squared", eyes="Eyes4", mouth="Mouth1", body="Body_Jacket", hair_swap={A: PINK},
                           hair=("Hair_Punk", -0.45, 1.25),
                           deco_head=[("DecoHead_Earrings0", None)] if False else [],
                           deco_body=[("DecoBody_Mate", 1820, 1160, 280, None)], tile=True, bg=TEAL)),
    ("agent-deckt", dict(head="Head_Round2", eyes="Eyes6", mouth="Mouth2", body="Body_Jacket",
                         deco_head=[("DecoHead_Glasses", None), ("DecoHead_Headset", None)],
                         deco_body=[("DecoBody_Agent_DECKT", 1830, 1050, 380, None)], frame=True)),
    ("gnome-sysadmin", dict(head="Head_Round0", eyes="Eyes2", mouth="Mouth4", body="Body_Hoodie", body_swap={B: "#2a4423"},
                            hat=("Hat_GNOME", -0.72, 1.1), hat_swap={G: PINK, B: PINK},
                            deco_head=[("DecoHead_Beard1", None)],
                            deco_body=[("DecoBody_Keyboard", 1100, 1850, 1500, None)])),
    ("longhair-streamer", dict(head="Head_Round1", eyes="Eyes5", mouth="Mouth9", body="Body_Hoodie", body_swap={B: "#2a4423"},
                               hair_back="Hair_Long", deco_head=[("DecoHead_Headset", None)], tile=True, bg=PINK)),
    ("cap-phreak", dict(head="Head_Squared", eyes="Eyes9", mouth="Mouth8", body="Body_Jacket",
                        hat=("Hat_Cap", -0.25, 1.2), hat_swap={G: AMBER},
                        deco_head=[("DecoHead_Glasses", None)],
                        deco_body=[("DecoBody_Telephone", 1830, 950, 230, None)], frame=True)),
    ("unicorn-dev", dict(head="Head_Round0", eyes="Eyes1", mouth="Mouth5", body="Body_Hoodie",
                         body_swap={B: "#2a4423"}, deco_head=[("DecoHead_Horn", None), ("DecoHead_Glasses", None), ("DecoHead_Blush", None)],
                         deco_body=[("DecoBody_Mate", 1830, 1160, 280, None)])),
    ("eyepatch-pirate", dict(head="Head_Round1", eyes="Eyes0", mouth="Mouth6", body="Body_Jacket",
                             hat=("Hat_Large", -0.42, 1.6), hat_swap={G: B, B: G},
                             deco_head=[("DecoHead_Eyepatch", None)], tile=True, bg=AMBER)),
    ("triangle-model", dict(head="Head_Triangle", head_w=1450, head_top=380, eyes="Eyes10", eye_y=0.55, eye_w=0.34, mouth="Mouth0", mouth_y=0.78,
                            mouth_w=0.22, body="Body_Hoodie", body_swap={B: "#2a4423"},
                            deco_body=[("DecoBody_Keyboard", 1100, 1850, 1500, None)])),
    ("helmet-hardware", dict(head="Head_Round2", eyes="Eyes11", mouth="Mouth8", body="Body_Rectangle", body_top=1640,
                             hat=("Hat_Helmet", -0.55, 1.18), hat_swap={G: AMBER},
                             deco_body=[("DecoBody_Mate", 1830, 1160, 280, None)])),
    ("catears-lemon", dict(head="Head_Round0", eyes="Eyes1", mouth="Mouth3", nose="Nose1", body="Body_Halfcircle",
                           deco_head=[("DecoHead_Catears", None), ("DecoHead_Lemon", None), ("DecoHead_Blush", None)],
                           tile=True, bg=LAV)),
    ("hoodie-mono", dict(head="Head_Round0", skin=A, eyes="Eyes8", mouth="Mouth5", body="Body_Hoodie",
                         hat=("Hat_Beanie", -0.38, 1.18), hat_swap={G: B, B: A},
                         deco_head=[("DecoHead_Headset", {"#dfeed5": G})],
                         deco_body=[("DecoBody_Keyboard", 1060, 1830, 1500, {G: A})], frame=True)),
    ("music-chaos", dict(head="Head_Squared", eyes="Eyes2", mouth="Mouth9", body="Body_Hoodie", body_swap={B: "#2a4423"},
                         hair=("Hair_Pot", -0.22, 1.15), hair_swap={A: PINK},
                         deco_head=[("DecoHead_Headset", None)],
                         deco_body=[("DecoBody_Music", 1100, 1550, 1100, None)], tile=True, bg=PURPLE)),
]


def main():
    for old in OUT.glob("*.png"):
        old.unlink()
    OUT.mkdir(exist_ok=True)
    cards = []
    for i, (name, spec) in enumerate(V, 1):
        img = compose(spec)
        f = OUT / f"{i:02d}-{name}.png"
        img.save(f)
        buf = io.BytesIO()
        img.convert("RGBA").resize((256, 256), Image.LANCZOS).save(buf, "PNG")
        cards.append((i, name, base64.b64encode(buf.getvalue()).decode()))
        print(f)
    html = ["""<style>
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px}
.card{border:2px solid var(--border);padding:8px;cursor:pointer;text-align:center;font-family:Hack,monospace;font-size:12px}
.card:hover{border-color:#75b54b}
.pics{display:flex;gap:6px;align-items:center;justify-content:center}
.big{width:100%;aspect-ratio:1;border-radius:50%}
.small{width:34px;height:34px;border-radius:50%}
.n{color:#75b54b;font-weight:bold}
</style><div class="grid">"""]
    for i, name, b64 in cards:
        html.append(
            f'<div class="card" data-hermes-send="I like avatar #{i} ({name}). Let\'s talk about it.">'
            f'<img class="big" src="data:image/png;base64,{b64}">'
            f'<div class="pics"><img class="small" src="data:image/png;base64,{b64}"><span><span class="n">#{i}</span> {name}</span></div></div>'
        )
    html.append("</div>")
    (OUT / "options.html").write_text("\n".join(html))
    print(OUT / "options.html")


if __name__ == "__main__":
    main()
