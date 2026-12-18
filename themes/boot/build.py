"""Build the 40C3 Plymouth theme (boot splash + LUKS passphrase prompt).

Usage: python3 themes/boot/build.py   -> writes themes/boot/plymouth/40c3/
Needs rsvg-convert and Pillow. Install with: sudo themes/boot/install.sh
"""

import io
import shutil
import subprocess
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).resolve().parent / "plymouth/40c3"
LOGO = ROOT / "design-assets/Assets/Logos/40C3_LogoText_0.svg"
CYCLE = ["#75B54B", "#13AEA3", "#999FCD", "#B78FBF", "#EB5D9D", "#EB6F83", "#F28931", "#FAB93E"]
BG, FIELD, GREEN, LIGHT, AMBER = "#031202", "#0A1F09", "#75B54B", "#A6D883", "#FAB93E"


def rgb(h):
    return tuple(int(h[i : i + 2], 16) for i in (1, 3, 5))


def tinted(mask, colour, alpha=1.0):
    img = Image.new("RGBA", mask.size, colour)
    img.putalpha(mask.point(lambda a: int(a * alpha)))
    return img


def svg(path, height):
    png = subprocess.run(["rsvg-convert", "-h", str(height), str(path)], check=True, capture_output=True).stdout
    return Image.open(io.BytesIO(png)).convert("RGBA")


def prompt_images():
    """LUKS prompt: terminal-style panel (box.png) around a pixel padlock + passphrase field."""
    hack = ROOT / "src/assets/fonts/Hack-Bold.woff2"
    hack_r = ROOT / "src/assets/fonts/Hack-Regular.woff2"
    jersey = ROOT / "skills/40c3-design/assets/fonts/jersey-10-latin-400-normal.woff2"
    W, H, HEAD, NOTCH = 780, 300, 44, 10

    # panel: notched corners, green frame, header bar, CRT scanlines
    box = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(box)
    notched = [(NOTCH, 0), (W - 1 - NOTCH, 0), (W - 1, NOTCH), (W - 1, H - 1 - NOTCH), (W - 1 - NOTCH, H - 1),
               (NOTCH, H - 1), (0, H - 1 - NOTCH), (0, NOTCH)]
    d.polygon(notched, fill=FIELD + "F2", outline=GREEN, width=3)
    for y in range(HEAD + 4, H - 6, 4):
        d.line([(6, y), (W - 7, y)], fill="#0D260B")
    d.polygon([(NOTCH, 0), (W - 1 - NOTCH, 0), (W - 1, NOTCH), (W - 1, HEAD), (0, HEAD), (0, NOTCH)], fill=GREEN)
    d.text((22, HEAD // 2 + 1), "LUKS2 :: ENCRYPTED_VOLUME", fill=BG, font=ImageFont.truetype(jersey, 34), anchor="lm")
    eyes = svg(ROOT / "design-assets/Assets/Boxes/Box_Eyes.svg", 26)
    eyes = tinted(eyes.getchannel("A"), rgb(BG))
    box.alpha_composite(eyes, (W - eyes.width - 18, (HEAD - eyes.height) // 2))
    small = ImageFont.truetype(hack_r, 14)
    d.text((W // 2, HEAD + 38), "> a citizen is knocking. prove you are one_", fill=LIGHT, font=ImageFont.truetype(hack_r, 16), anchor="mm")
    d.text((W // 2, H // 2 + 58), "no brute force please. hacker ethics apply.", fill="#5E7F52", font=small, anchor="mm")
    # footer: colour pixels left, key hints right
    fy = H - 34
    for i, c in enumerate(CYCLE):
        d.rectangle([24 + i * 18, fy - 6, 24 + i * 18 + 11, fy + 5], fill=c)
    d.text((W - 24, fy), "[ENTER] decrypt  [ESC] boot log", fill="#7EAE83", font=small, anchor="rm")
    # soft CRT glow around the panel, then two citizens standing guard on either side
    SIDE, GLOW = 150, 8
    full = Image.new("RGBA", (W + 2 * SIDE, H + 2 * GLOW), (0, 0, 0, 0))
    g = ImageDraw.Draw(full)
    for k in range(GLOW, 0, -1):
        g.rounded_rectangle([SIDE - k, GLOW - k, SIDE + W - 1 + k, GLOW + H - 1 + k], radius=NOTCH + k,
                            outline=GREEN + format(int(70 * (1 - k / (GLOW + 1)) ** 2), "02X"), width=1)
    full.alpha_composite(box, (SIDE, GLOW))
    size = 112
    for name, x in (("Luckycat", SIDE - size - 18), ("Blahaj", SIDE + W + 18)):
        cit = svg(ROOT / f"design-assets/Assets/Citizens/{name}.svg", size)
        full.alpha_composite(cit, (x, GLOW + H - size))
    full.save(OUT / "box.png")

    # passphrase field: deep well with double frame
    e = Image.new("RGBA", (460, 54), BG)
    d = ImageDraw.Draw(e)
    d.rectangle([0, 0, 459, 53], fill=BG, outline=GREEN, width=2)
    d.rectangle([4, 4, 455, 49], outline="#1F3A1A", width=1)
    e.save(OUT / "entry.png")
    # bullets: pixel squares with built-in spacing
    bullet = Image.new("RGBA", (22, 14), (0, 0, 0, 0))
    ImageDraw.Draw(bullet).rectangle([4, 0, 17, 13], fill=LIGHT)
    bullet.save(OUT / "bullet.png")

    # pixel padlock on a 4 px grid + 22 px transparent gap before the field
    px, gap = 4, 22
    art = [
        "..XXXXXX..",
        ".XX....XX.",
        ".X......X.",
        ".X......X.",
        "XXXXXXXXXX",
        "XXXXXXXXXX",
        "XXXX..XXXX",
        "XXXX..XXXX",
        "XXXXX.XXXX",
        "XXXXX.XXXX",
        "XXXXXXXXXX",
        "XXXXXXXXXX",
    ]
    lock = Image.new("RGBA", (len(art[0]) * px + gap, len(art) * px), (0, 0, 0, 0))
    d = ImageDraw.Draw(lock)
    for r, row in enumerate(art):
        for c, ch in enumerate(row):
            if ch == "X":
                d.rectangle([c * px, r * px, c * px + px - 1, r * px + px - 1], fill=GREEN if r < 4 else LIGHT)
    lock.save(OUT / "lock.png")

    caps = Image.new("RGBA", (128, 28), AMBER)
    ImageDraw.Draw(caps).text((64, 14), "CAPS LOCK ON", fill=BG, font=ImageFont.truetype(hack, 13), anchor="mm")
    caps.save(OUT / "capslock.png")


def main():
    shutil.rmtree(OUT, ignore_errors=True)
    OUT.mkdir(parents=True)
    png = subprocess.run(["rsvg-convert", "-w", "520", str(LOGO)], check=True, capture_output=True).stdout
    mask = Image.open(io.BytesIO(png)).getchannel("A")

    # static logo (also stays visible above the LUKS prompt)
    tinted(mask, rgb(GREEN)).save(OUT / "watermark.png")
    # boot throbber: congress pixel row, squares light up in the official 40C3 colours
    sq, gap, n = 18, 10, 0
    width = len(CYCLE) * (sq + gap) - gap
    for lit in list(range(len(CYCLE) + 1)) + [len(CYCLE)] * 3:
        for _ in range(3):
            row = Image.new("RGBA", (width, sq), (0, 0, 0, 0))
            d = ImageDraw.Draw(row)
            for i, c in enumerate(CYCLE):
                x = i * (sq + gap)
                d.rectangle([x, 0, x + sq - 1, sq - 1], fill=c if i < lit else "#12300F")
            row.save(OUT / f"throbber-{n:03d}.png")
            n += 1
    for k in range(12):  # end animation (unused, UseEndAnimation=false)
        tinted(mask, rgb(GREEN), (k + 1) / 12).save(OUT / f"animation-{k:03d}.png")

    prompt_images()
    # subtle pixel-grid background (two-step tiles this behind everything)
    tile = Image.new("RGBA", (24, 24), BG)
    ImageDraw.Draw(tile).rectangle([0, 0, 1, 1], fill="#0B2709")
    tile.save(OUT / "background-tile.png")

    (OUT / "40c3.plymouth").write_text(
        f"""[Plymouth Theme]
Name=40C3 Model Citizens
Description=40C3 boot splash and LUKS prompt (logo + congress pixel loader)
ModuleName=two-step

[two-step]
Font=DejaVu Sans Mono 12
TitleFont=DejaVu Sans Mono Bold 24
ImageDir=/usr/share/plymouth/themes/40c3
DialogHorizontalAlignment=.5
DialogVerticalAlignment=.66
WatermarkHorizontalAlignment=.5
WatermarkVerticalAlignment=.3
TitleHorizontalAlignment=.5
TitleVerticalAlignment=.382
HorizontalAlignment=.5
VerticalAlignment=.5
Transition=none
TransitionDuration=0.0
BackgroundStartColor=0x{BG[1:]}
BackgroundEndColor=0x{BG[1:]}
ProgressBarBackgroundColor=0x3B5831
ProgressBarForegroundColor=0x{GREEN[1:]}
DialogClearsFirmwareBackground=true
MessageBelowAnimation=true

[boot-up]
UseEndAnimation=false
UseFirmwareBackground=false

[shutdown]
UseEndAnimation=false
UseFirmwareBackground=false

[reboot]
UseEndAnimation=false
UseFirmwareBackground=false

[updates]
SuppressMessages=true
ProgressBarShowPercentComplete=true
UseProgressBar=true
_Title=Installing updates…
_SubTitle=be excellent to your computer: don't turn it off

[system-upgrade]
SuppressMessages=true
ProgressBarShowPercentComplete=true
UseProgressBar=true
_Title=Upgrading system…
_SubTitle=be excellent to your computer: don't turn it off

[firmware-upgrade]
SuppressMessages=true
ProgressBarShowPercentComplete=true
UseProgressBar=true
_Title=Upgrading firmware…
_SubTitle=be excellent to your computer: don't turn it off
"""
    )
    print(f"{n} throbber frames -> {OUT}")


if __name__ == "__main__":
    main()
