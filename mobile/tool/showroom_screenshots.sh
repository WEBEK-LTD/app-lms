#!/usr/bin/env bash
# 260.8 The car showroom's pictures for its page on the website
# (/solutions/car-showroom), from the real app:
# test/screenshots/showroom_screenshots_test.dart draws a project from each
# of the Diwan, Mizan and Layan templates, and 266 the premium Majd and
# Raya, with the sample cars (the files in test/support/showroom, written by
# platform/web/tests/unit/phase260-showroom-shots.test.ts) at 1080 x 2340,
# then each is made a 540 x 1170 WebP in platform/web/public/screens.
#
#   tool/showroom_screenshots.sh
#
# The templates' fonts (IBM Plex Sans, IBM Plex Sans Condensed, Alexandria;
# 266 Manrope, Cormorant Garamond, Archivo)
# are downloaded once to build/showroom-fonts from the same Google Fonts
# library and commit the platform serves them from
# (platform/web/src/lib/fonts/google-fonts.json). Needs python3 with Pillow.
# The normal `flutter test` run skips these tests.
set -euo pipefail

cd "$(dirname "$0")/.."

fonts=build/showroom-fonts
commit=$(python3 -c "import json; print(json.load(open('../platform/web/src/lib/fonts/google-fonts.json'))['commit'])")
for path in $(python3 - <<'EOF'
import json, re, urllib.parse
seen = set()
for name in ("diwan", "mizan", "layan", "majd", "raya"):
    look = json.load(open(f"test/support/showroom/{name}.json"))["layout"]["appearance"]
    files = look.get("font_files", []) + look.get("arabic_font_files", [])
    for page in look.get("page_fonts", []):
        files += page["files"]
    for f in files:
        path = urllib.parse.unquote(re.sub(r"^.*/api/v1/fonts/", "", f["url"]))
        if path not in seen:
            seen.add(path)
            print(urllib.parse.quote(path))
EOF
); do
  file="$fonts/$(python3 -c "import sys, urllib.parse; print(urllib.parse.unquote(sys.argv[1]))" "$path")"
  if [ ! -s "$file" ]; then
    mkdir -p "$(dirname "$file")"
    curl -fsSL "https://raw.githubusercontent.com/google/fonts/$commit/$path" -o "$file"
  fi
done

flutter test test/screenshots/showroom_screenshots_test.dart \
  --dart-define=YALLAPP_SCREENSHOTS=true

python3 - <<'EOF'
import glob, os
from PIL import Image

out = "../platform/web/public/screens"
for png in sorted(glob.glob("build/showroom-screens/*.png")):
    name = os.path.splitext(os.path.basename(png))[0]
    image = Image.open(png).convert("RGB").resize((540, 1170), Image.LANCZOS)
    target = os.path.join(out, f"{name}.webp")
    image.save(target, "WEBP", quality=78, method=6)
    print(f"{target}: {os.path.getsize(target) // 1024} KB")
EOF
