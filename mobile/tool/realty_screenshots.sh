#!/usr/bin/env bash
# 310 The real estate company's screens from the real app:
# test/screenshots/realty_screenshots_test.dart draws the Nasma template with
# the sample projects (test/support/realty, written by
# platform/web/tests/unit/phase310-realty-shots.test.ts) at 1080 x 2340 in
# build/realty-screens; the demo's three are made 540 x 1170 WebPs in
# platform/web/public/screens.
#
#   tool/realty_screenshots.sh
#
# Zain is downloaded once to build/showroom-fonts, from the Google Fonts
# commit the platform serves it from. Needs python3 with Pillow.
set -euo pipefail

cd "$(dirname "$0")/.."

fonts=build/showroom-fonts
commit=$(python3 -c "import json; print(json.load(open('../platform/web/src/lib/fonts/google-fonts.json'))['commit'])")
for path in $(python3 - <<'EOF'
import json, re, urllib.parse
seen = set()
for name in ("nasma",):
    look = json.load(open(f"test/support/realty/{name}.json"))["layout"]["appearance"]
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

flutter test test/screenshots/realty_screenshots_test.dart \
  --dart-define=YALLAPP_SCREENSHOTS=true

python3 - <<'EOF'
from PIL import Image

for name in ("home", "project", "unit"):
    image = Image.open(f"build/realty-screens/realty-{name}.png").convert("RGB").resize((540, 1170), Image.LANCZOS)
    image.save(f"../platform/web/public/screens/realty-nasma-{name}.webp", "WEBP", quality=84, method=6)
EOF
