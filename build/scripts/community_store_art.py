#!/usr/bin/env python3
"""
Yallapp Community's store art (roadmap 231), in the site's identity: Midnight
#0E0D24, Ivory #F4EFE6 and Ember #FF5A1F, Bricolage Grotesque, flat (no glow,
no gradient).

  community_store_art.py brand
      Writes brand/stores/community/: the App Store icon (1024, no alpha), the
      Google Play icon (512) and the feature graphic (1024 x 500), from the
      app's own icon (community/ios/.../Icon-App-1024x1024@1x.png).

  community_store_art.py frame <screenshot> <out>
      A Google Play phone screenshot inside a plain phone frame on Ivory,
      1080 x 1920 (business_store.py --app community play does this for
      each phone screenshot).
"""

import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "brand" / "stores" / "community"
ICON = ROOT / "community" / "ios" / "Runner" / "Assets.xcassets" / "AppIcon.appiconset" / "Icon-App-1024x1024@1x.png"
FONT_BOLD = ROOT / "platform" / "web" / "src" / "app" / "fonts" / "og" / "BricolageGrotesque-ExtraBold.ttf"
FONT_TEXT = ROOT / "platform" / "web" / "src" / "app" / "fonts" / "og" / "BricolageGrotesque-Medium.ttf"

MIDNIGHT = (14, 13, 36)
IVORY = (244, 239, 230)
EMBER = (255, 90, 31)
MUTED = (201, 198, 220)


def icon(size):
    with Image.open(ICON) as image:
        return image.convert("RGB").resize((size, size), Image.LANCZOS)


def rounded(image, radius):
    mask = Image.new("L", image.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, image.size[0] - 1, image.size[1] - 1), radius=radius, fill=255)
    return mask


def feature_graphic():
    canvas = Image.new("RGB", (1024, 500), MIDNIGHT)
    draw = ImageDraw.Draw(canvas)
    mark = icon(196)
    canvas.paste(mark, (88, 152), rounded(mark, 44))
    title = ImageFont.truetype(str(FONT_BOLD), 60)
    line = ImageFont.truetype(str(FONT_TEXT), 27)
    draw.text((330, 166), "Yallapp", font=title, fill=IVORY)
    draw.text((330, 232), "Community", font=title, fill=IVORY)
    draw.rectangle((332, 318, 380, 324), fill=EMBER)
    draw.text((332, 340), "Questions, tutorials and people who build apps", font=line, fill=MUTED)
    return canvas


def cmd_brand():
    OUT.mkdir(parents=True, exist_ok=True)
    icon(1024).save(OUT / "app-store-icon-1024.png", "PNG", optimize=True)
    icon(512).save(OUT / "google-play-icon-512.png", "PNG", optimize=True)
    feature_graphic().save(OUT / "google-play-feature-graphic-1024x500.png", "PNG", optimize=True)
    for name in ("app-store-icon-1024.png", "google-play-icon-512.png", "google-play-feature-graphic-1024x500.png"):
        print(OUT.relative_to(ROOT) / name)
    return 0


def framed(source):
    """The screenshot in a plain Midnight phone body with rounded corners, centred on Ivory."""
    canvas = Image.new("RGB", (1080, 1920), IVORY)
    with Image.open(source) as shot:
        shot = shot.convert("RGB")
        height = 1680
        width = round(shot.size[0] * height / shot.size[1])
        shot = shot.resize((width, height), Image.LANCZOS)
    bezel = 22
    body = (width + 2 * bezel, height + 2 * bezel)
    left, top = (1080 - body[0]) // 2, (1920 - body[1]) // 2
    draw = ImageDraw.Draw(canvas)
    draw.rounded_rectangle((left, top, left + body[0], top + body[1]), radius=86, fill=MIDNIGHT)
    canvas.paste(shot, (left + bezel, top + bezel), rounded(shot, 66))
    return canvas


def cmd_frame(source, out):
    framed(source).save(out, "PNG", optimize=True)
    return 0


def main(argv):
    if argv[:1] == ["brand"]:
        return cmd_brand()
    if argv[:1] == ["frame"] and len(argv) == 3:
        return cmd_frame(argv[1], argv[2])
    print(__doc__)
    return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
