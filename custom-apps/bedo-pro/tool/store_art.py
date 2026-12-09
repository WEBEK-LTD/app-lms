#!/usr/bin/env python3
"""
Bedo Pro's icons and store art, from the academy's crest (brand/crest.png,
from australiandentalacademy.com) in the app's own colours: navy #0A2A47,
red #D4202B, paper #F4F7FA, Plus Jakarta Sans (Cairo in Arabic). Flat: no
glow, no gradient.

  store_art.py icons
      The launcher icons: iOS (every size, the 1024 one without alpha),
      Android legacy mipmaps, the adaptive icon (foreground, paper
      background) with its monochrome layer (Android 13 themed icons), and
      the splash crest. Writes into ios/ and android/.

  store_art.py store <screens> <out>
      store/art/: the App Store icon (1024), the Google Play icon (512) and
      feature graphic (1024 x 500), and the store screenshots from the demo
      screens in <screens> (<lang>-<name>.png, 1290 x 2796 phone captures
      from tool/shoot.js), each under a short caption band, at the sizes the
      stores take: iPhone 6.9" (1320 x 2868), iPhone 6.5" (1284 x 2778) and
      Android phone (1080 x 2160), as JPEG (both stores take it).

Needs Pillow (pip install pillow).
"""

import json
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
CREST = ROOT / "brand" / "crest.png"
JAKARTA = ROOT / "assets" / "fonts" / "plusjakartasans" / "PlusJakartaSans-Variable.ttf"
CAIRO = ROOT / "assets" / "fonts" / "cairo"

NAVY = (10, 42, 71)
NAVY_DEEP = (15, 60, 99)
RED = (212, 32, 43)
PAPER = (244, 247, 250)
MIST = (169, 187, 208)
SKY_ON_NAVY = (141, 185, 224)

IOS = ROOT / "ios" / "Runner" / "Assets.xcassets" / "AppIcon.appiconset"
RES = ROOT / "android" / "app" / "src" / "main" / "res"
DENSITIES = {"mdpi": 1, "hdpi": 1.5, "xhdpi": 2, "xxhdpi": 3, "xxxhdpi": 4}


def crest(height):
    with Image.open(CREST) as image:
        image = image.convert("RGBA")
        width = round(image.width * height / image.height)
        return image.resize((width, height), Image.LANCZOS)


def on_ground(size, crest_height, ground=PAPER, alpha=False):
    canvas = Image.new("RGBA", (size, size), ground + (255,))
    mark = crest(crest_height)
    canvas.alpha_composite(mark, ((size - mark.width) // 2, (size - mark.height) // 2))
    return canvas if alpha else canvas.convert("RGB")


def rounded_mask(size, radius):
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, size - 1, size - 1), radius=radius, fill=255)
    return mask


def monochrome(size, crest_height):
    """The crest's ink (navy, red, sky) as white on transparent, the shield's
    white left open: Android tints it for themed icons."""
    mark = crest(crest_height)
    r, g, b, a = mark.split()
    ink = Image.eval(Image.merge("RGB", (r, g, b)).convert("L"), lambda v: 0 if v > 200 else 255 if v < 150 else int((200 - v) * 255 / 50))
    alpha = ImageChops.multiply(ink, a)
    out = Image.new("RGBA", (size, size), (255, 255, 255, 0))
    layer = Image.new("RGBA", mark.size, (255, 255, 255, 255))
    layer.putalpha(alpha)
    out.alpha_composite(layer, ((size - mark.width) // 2, (size - mark.height) // 2))
    return out


def cmd_icons():
    # iOS: the crest on paper, edge to edge (iOS rounds the corners). No alpha.
    master = on_ground(1024, 760)
    contents = json.loads((IOS / "Contents.json").read_text())
    for entry in contents["images"]:
        name = entry.get("filename")
        if not name:
            continue
        points = float(entry["size"].split("x")[0])
        scale = int(entry["scale"].rstrip("x"))
        px = round(points * scale)
        image = master if px == 1024 else master.resize((px, px), Image.LANCZOS)
        image.save(IOS / name, optimize=True)

    for density, k in DENSITIES.items():
        folder = RES / f"mipmap-{density}"
        folder.mkdir(exist_ok=True)
        # Legacy (Android 7): a rounded paper tile, 48dp.
        px = round(48 * k)
        tile = on_ground(px * 4, round(px * 4 * 0.74), alpha=True)
        tile.putalpha(rounded_mask(px * 4, px * 4 * 0.2))
        tile.resize((px, px), Image.LANCZOS).save(folder / "ic_launcher.png", optimize=True)
        # Adaptive (Android 8+): 108dp layers, the crest inside the 66dp safe circle.
        px = round(108 * k)
        fg = Image.new("RGBA", (px, px), (0, 0, 0, 0))
        mark = crest(round(px * 0.56))
        fg.alpha_composite(mark, ((px - mark.width) // 2, (px - mark.height) // 2))
        fg.save(folder / "ic_launcher_foreground.png", optimize=True)
        monochrome(px, round(px * 0.56)).save(folder / "ic_launcher_monochrome.png", optimize=True)
        # The splash crest (96dp), on navy.
        launch = crest(round(96 * k))
        splash = Image.new("RGBA", (round(96 * k), round(96 * k)), (0, 0, 0, 0))
        splash.alpha_composite(launch, ((splash.width - launch.width) // 2, 0))
        (RES / f"drawable-{density}").mkdir(exist_ok=True)
        splash.save(RES / f"drawable-{density}" / "launch_crest.png", optimize=True)
    print("icons written")


def jakarta(size, weight):
    font = ImageFont.truetype(str(JAKARTA), size)
    try:
        font.set_variation_by_axes([weight])
    except OSError:
        pass
    return font


def cairo(size, weight):
    return ImageFont.truetype(str(CAIRO / f"Cairo-{weight}.ttf"), size)


def font(lang, size, weight):
    return cairo(size, weight) if lang == "ar" else jakarta(size, weight)


def feature_graphic():
    canvas = Image.new("RGBA", (1024, 500), NAVY + (255,))
    draw = ImageDraw.Draw(canvas)
    tile = on_ground(230, 176, alpha=True)
    tile.putalpha(rounded_mask(230, 50))
    canvas.alpha_composite(tile, (86, 135))
    draw.text((372, 150), "Bedo Pro", font=jakarta(76, 800), fill=PAPER)
    draw.rectangle((375, 256, 423, 262), fill=RED)
    draw.text((374, 284), "ADC Part 1 and Part 2, with the", font=jakarta(30, 500), fill=MIST)
    draw.text((374, 324), "Australian Dental Academy", font=jakarta(30, 500), fill=MIST)
    return canvas.convert("RGB")


# Each screenshot's caption: (screen file name, English, Arabic).
CAPTIONS = [
    ("home", "Your ADC preparation, in one place", "استعدادك لاختبارات ADC في مكان واحد"),
    ("courses", "Part 1 and Part 2 courses", "دورات الجزء الأول والثاني"),
    ("course", "Every lesson, and where you stopped", "كل درس، والمكان الذي توقفت عنده"),
    ("exams", "Timed mock exams, instant results", "اختبارات تجريبية موقوتة بنتائج فورية"),
    ("learning", "Your progress on every course", "تقدّمك في كل دورة"),
    ("account", "Certificates, settings, your account", "الشهادات والإعدادات وحسابك"),
]

SIZES = {
    "iphone-6.9": (1320, 2868),
    "iphone-6.5": (1284, 2778),
    "android-phone": (1080, 2160),
}


def wrap(draw, text, face, width):
    words, lines, line = text.split(), [], ""
    for word in words:
        trial = f"{line} {word}".strip()
        if draw.textlength(trial, font=face) <= width or not line:
            line = trial
        else:
            lines.append(line)
            line = word
    lines.append(line)
    return lines


def framed(screen, size, lang, caption):
    """The screen under a navy caption band: the caption, a short red rule,
    the screen with the phone's rounded corners."""
    w, h = size
    canvas = Image.new("RGBA", (w, h), NAVY + (255,))
    draw = ImageDraw.Draw(canvas)
    band = round(h * 0.17)
    pad = round(w * 0.08)
    face = font(lang, round(w * 0.062), 800 if lang != "ar" else 700)
    lines = wrap(draw, caption, face, w - 2 * pad)
    line_h = round(face.size * (1.45 if lang == "ar" else 1.2))
    top = round(band * 0.30)
    rule_y = top - round(w * 0.035)
    anchor = "ra" if lang == "ar" else "la"
    x = w - pad if lang == "ar" else pad
    rule = (x - round(w * 0.045), rule_y, x, rule_y + round(w * 0.006)) if lang == "ar" else (x, rule_y, x + round(w * 0.045), rule_y + round(w * 0.006))
    draw.rectangle(rule, fill=RED)
    for i, line in enumerate(lines[:2]):
        draw.text((x, top + i * line_h), line, font=face, fill=PAPER, anchor=anchor)
    # The screen keeps its proportions, centred below the band.
    room_w, room_h = w - 2 * round(w * 0.06), h - band - round(h * 0.035)
    scale = min(room_w / screen.width, room_h / screen.height)
    shot = screen.convert("RGBA").resize((round(screen.width * scale), round(screen.height * scale)), Image.LANCZOS)
    radius = round(shot.width * 0.075)
    mask = Image.new("L", shot.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, shot.width - 1, shot.height - 1), radius=radius, fill=255)
    sx, sy = (w - shot.width) // 2, band + round(h * 0.01)
    edge = Image.new("RGBA", (shot.width + 6, shot.height + 6), (0, 0, 0, 0))
    ImageDraw.Draw(edge).rounded_rectangle((0, 0, edge.width - 1, edge.height - 1), radius=radius + 3, fill=NAVY_DEEP + (255,))
    canvas.alpha_composite(edge, (sx - 3, sy - 3))
    canvas.paste(shot, (sx, sy), mask)
    return canvas.convert("RGB")


def cmd_store(screens, out):
    screens, out = Path(screens), Path(out)
    out.mkdir(parents=True, exist_ok=True)
    on_ground(1024, 760).save(out / "app-store-icon-1024.png", optimize=True)
    on_ground(512, 380).save(out / "google-play-icon-512.png", optimize=True)
    feature_graphic().save(out / "google-play-feature-graphic-1024x500.png", optimize=True)
    for lang in ("en", "ar"):
        for n, (name, en, ar) in enumerate(CAPTIONS, start=1):
            source = screens / f"{lang}-{name}.png"
            if not source.exists():
                print(f"missing {source}")
                continue
            with Image.open(source) as screen:
                for device, size in SIZES.items():
                    folder = out / "screenshots" / device / lang
                    folder.mkdir(parents=True, exist_ok=True)
                    framed(screen, size, lang, ar if lang == "ar" else en).save(folder / f"{n:02d}-{name}.jpg", quality=92, optimize=True)
    print(f"store art written to {out}")


if __name__ == "__main__":
    if sys.argv[1:2] == ["icons"]:
        cmd_icons()
    elif sys.argv[1:2] == ["store"] and len(sys.argv) == 4:
        cmd_store(sys.argv[2], sys.argv[3])
    else:
        print(__doc__)
        sys.exit(2)
