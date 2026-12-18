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
LOCK = Path(__file__).resolve().parents[1] / "lock/40c3-lock-1920x1200.png"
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


HACK = ROOT / "src/assets/fonts/Hack-Bold.woff2"
HACK_R = ROOT / "src/assets/fonts/Hack-Regular.woff2"
JERSEY = ROOT / "skills/40c3-design/assets/fonts/jersey-10-latin-400-normal.woff2"


def notched(x0, y0, x1, y1, n):
    return [(x0 + n, y0), (x1 - n, y0), (x1, y0 + n), (x1, y1 - n), (x1 - n, y1), (x0 + n, y1), (x0, y1 - n), (x0, y0 + n)]


def pixel_eyes(h=20):
    """Two pixel eyes (the 40C3 'watching' motif) drawn on the green header."""
    art = ["..XXXXXX..", ".XX....XX.", "XX..OO..XX", "XX..OO..XX", ".XX....XX.", "..XXXXXX.."]
    px = h // len(art)
    one = len(art[0]) * px
    img = Image.new("RGBA", (one * 2 + px * 3, len(art) * px), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    for e in (0, one + px * 3):
        for r, row in enumerate(art):
            for c, ch in enumerate(row):
                if ch != ".":
                    d.rectangle([e + c * px, r * px, e + c * px + px - 1, r * px + px - 1], fill=BG)
    return img


def panel(W, H, title, lines, hints, citizens=("Luckycat", "Blahaj"), eyes=True):
    """Terminal-style 40C3 window: green header, scanlines, notched corners, glow, citizens on the sides.
    lines = [(y, text, colour, size)] relative to the panel; returns (image, panel_x, panel_y) offsets."""
    HEAD, NOTCH, SIDE, GLOW = 44, 12, 150, 10
    box = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(box)
    d.polygon(notched(0, 0, W - 1, H - 1, NOTCH), fill=FIELD + "F2")
    for y in range(HEAD + 4, H - 6, 4):
        d.line([(6, y), (W - 7, y)], fill="#0D260B")
    d.polygon(notched(0, 0, W - 1, HEAD + NOTCH, NOTCH)[:3] + [(W - 1, HEAD), (0, HEAD)] + notched(0, 0, W - 1, HEAD + NOTCH, NOTCH)[-1:], fill=GREEN)
    d.polygon(notched(0, 0, W - 1, H - 1, NOTCH), outline=GREEN, width=3)  # frame on top -> clean corners
    d.text((22, HEAD // 2 + 1), title, fill=BG, font=ImageFont.truetype(JERSEY, 34), anchor="lm")
    if eyes:
        e = pixel_eyes(18)
        box.alpha_composite(e, (W - e.width - 22, (HEAD - e.height) // 2))
    for y, text, colour, size in lines:
        d.text((W // 2, y), text, fill=colour, font=ImageFont.truetype(HACK_R, size), anchor="mm")
    small = ImageFont.truetype(HACK_R, 14)
    fy = H - 30
    for i, c in enumerate(CYCLE):
        d.rectangle([24 + i * 18, fy - 6, 24 + i * 18 + 11, fy + 5], fill=c)
    d.text((W - 24, fy), hints, fill="#7EAE83", font=small, anchor="rm")

    full = Image.new("RGBA", (W + 2 * SIDE, H + 2 * GLOW), (0, 0, 0, 0))
    g = ImageDraw.Draw(full)
    for k in range(GLOW, 0, -1):  # glow follows the notched outline
        a = int(90 * (1 - k / (GLOW + 1)) ** 2)
        g.polygon(notched(SIDE - k, GLOW - k, SIDE + W - 1 + k, GLOW + H - 1 + k, NOTCH + k // 2), outline=GREEN + format(a, "02X"), width=1)
    full.alpha_composite(box, (SIDE, GLOW))
    size = 112
    for name, x in zip(citizens, (SIDE - size - 18, SIDE + W + 18)):
        full.alpha_composite(svg(ROOT / f"design-assets/Assets/Citizens/{name}.svg", size), (x, GLOW + H - size))
    return full, SIDE, GLOW


def prompt_images():
    """LUKS prompt: terminal-style panel (box.png) around a pixel padlock + passphrase field."""
    W, H = 780, 300
    full, _, _ = panel(W, H, "LUKS2 :: ENCRYPTED_VOLUME",
                       [(82, "> a citizen is knocking. prove you are one_", LIGHT, 16),
                        (H // 2 + 58, "no brute force please. hacker ethics apply.", "#5E7F52", 14)],
                       "[ENTER] decrypt  [ESC] boot log")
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
    ImageDraw.Draw(caps).text((64, 14), "CAPS LOCK ON", fill=BG, font=ImageFont.truetype(HACK, 13), anchor="mm")
    caps.save(OUT / "capslock.png")


def lock_wallpaper(path, size=(1920, 1200)):
    """Login (greeter) + session lock background: same panel; Dux draws clock + password widget into the slots."""
    SW, SH = size
    bg = Image.new("RGBA", size, BG)
    d = ImageDraw.Draw(bg)
    for y in range(0, SH, 24):
        for x in range(0, SW, 24):
            d.rectangle([x, y, x + 1, y + 1], fill="#0B2709")
    png = subprocess.run(["rsvg-convert", "-w", "420", str(LOGO)], check=True, capture_output=True).stdout
    logo = tinted(Image.open(io.BytesIO(png)).getchannel("A"), rgb(GREEN))
    bg.alpha_composite(logo, ((SW - logo.width) // 2, 215))
    W, H = 1000, 330  # Dux password row (avatar + field) is ~760 px wide
    full, ox, oy = panel(W, H, "AUTH :: CITIZEN_ACCESS",
                         [(74, "> identify yourself, citizen_", LIGHT, 18),
                          (H - 72, "be excellent to each other. especially to this machine.", "#5E7F52", 15)],
                         "[ENTER] login  [CAPS] watch it", eyes=False)
    px, py = (SW - full.width) // 2, 560
    bg.alpha_composite(full, (px, py))
    bg.convert("RGB").save(path)
    # slot geometry for the Dux widgets (screen pixels)
    return {"panel": (px + ox, py + oy, W, H), "header_right": (px + ox + W - 22, py + oy + 22)}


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
    LOCK.parent.mkdir(parents=True, exist_ok=True)
    print("lock slots:", lock_wallpaper(LOCK))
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
