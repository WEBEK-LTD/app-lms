#!/usr/bin/env bash
# 299.15 Yallapp Courier's pictures for its page on the website, from the
# real app: test/screenshots/courier_screenshots_test.dart draws it with the
# store listing's sample companies and jobs, in English, Arabic and Turkish,
# at 1080 x 2340, then each is made a 720 x 1560 WebP in
# platform/web/public/screens (courier-*.webp).
#
#   tool/courier_screenshots.sh
#
# Needs python3 with Pillow. The normal `flutter test` run skips these tests.
set -euo pipefail

cd "$(dirname "$0")/.."

# The sample jobs' times are Cairo's.
export TZ=Africa/Cairo

flutter test test/screenshots/courier_screenshots_test.dart \
  --dart-define=YALLAPP_SCREENSHOTS=true

python3 - <<'PY'
import glob, os
from PIL import Image

out = "../platform/web/public/screens"
for png in sorted(glob.glob("build/courier-screens/*.png")):
    name = os.path.splitext(os.path.basename(png))[0]
    image = Image.open(png).convert("RGB").resize((720, 1560), Image.LANCZOS)
    target = os.path.join(out, f"{name}.webp")
    image.save(target, "WEBP", quality=80, method=6)
    print(f"{target}: {os.path.getsize(target) // 1024} KB")
PY
