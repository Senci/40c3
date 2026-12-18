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
STEPS = 10  # frames per colour transition (~30 fps -> ~2.7 s per full cycle)


def rgb(h):
    return tuple(int(h[i : i + 2], 16) for i in (1, 3, 5))


def tinted(mask, colour, alpha=1.0):
    img = Image.new("RGBA", mask.size, colour)
    img.putalpha(mask.point(lambda a: int(a * alpha)))
    return img


def main():
    shutil.rmtree(OUT, ignore_errors=True)
    OUT.mkdir(parents=True)
    png = subprocess.run(["rsvg-convert", "-w", "520", str(LOGO)], check=True, capture_output=True).stdout
    mask = Image.open(io.BytesIO(png)).getchannel("A")

    # boot throbber: the logo cycles through the official 40C3 colour variants
    n = 0
    for i, a in enumerate(CYCLE):
        b = CYCLE[(i + 1) % len(CYCLE)]
        for s in range(STEPS):
            t = s / STEPS
            c = tuple(round(x + (y - x) * t) for x, y in zip(rgb(a), rgb(b)))
            tinted(mask, c).save(OUT / f"throbber-{n:03d}.png")
            n += 1
    # end animation: green logo fades in (kept for two-step; UseEndAnimation=false)
    for k in range(12):
        tinted(mask, rgb(GREEN), (k + 1) / 12).save(OUT / f"animation-{k:03d}.png")

    # passphrase field, bullet, lock, caps-lock badge
    e = Image.new("RGBA", (380, 44), BG)
    d = ImageDraw.Draw(e)
    d.rectangle([0, 0, 379, 43], fill=FIELD, outline=GREEN, width=2)
    e.save(OUT / "entry.png")
    Image.new("RGBA", (12, 12), LIGHT).save(OUT / "bullet.png")
    lock = Image.new("RGBA", (28, 36), (0, 0, 0, 0))
    d = ImageDraw.Draw(lock)
    d.rectangle([5, 0, 22, 17], outline=GREEN, width=4)
    d.rectangle([0, 14, 27, 35], fill=GREEN)
    d.rectangle([12, 20, 15, 29], fill=BG)
    lock.save(OUT / "lock.png")
    font = ImageFont.truetype("/usr/share/fonts/TTF/DejaVuSansMono-Bold.ttf", 14)
    caps = Image.new("RGBA", (96, 26), AMBER)
    ImageDraw.Draw(caps).text((48, 13), "CAPS LOCK", fill=BG, font=font, anchor="mm")
    caps.save(OUT / "capslock.png")
    for f in ("keyboard.png", "keymap-render.png"):  # keymap indicator sprites from CachyOS theme
        src = Path("/usr/share/plymouth/themes/cachyos-bootanimation") / f
        if src.exists():
            shutil.copy(src, OUT / f)

    (OUT / "40c3.plymouth").write_text(
        f"""[Plymouth Theme]
Name=40C3 Model Citizens
Description=40C3 boot splash and LUKS prompt (logo cycles through the official colour variants)
ModuleName=two-step

[two-step]
Font=DejaVu Sans Mono 12
TitleFont=DejaVu Sans Mono Bold 24
ImageDir=/usr/share/plymouth/themes/40c3
DialogHorizontalAlignment=.5
DialogVerticalAlignment=.62
TitleHorizontalAlignment=.5
TitleVerticalAlignment=.382
HorizontalAlignment=.5
VerticalAlignment=.42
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
