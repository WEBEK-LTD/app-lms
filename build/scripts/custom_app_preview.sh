#!/usr/bin/env bash
# Builds a custom app's live preview for Yallapp Studio: the web build of
# custom-apps/<slug>/ (in its demo mode, `preview.dart_defines` in its
# custom-app.json), which the platform serves at /custom-apps/<slug>/preview/
# (platform/web/public). Studio frames it and sends it each change.
#
#   build/scripts/custom_app_preview.sh <slug>           build and copy the bundle to the platform
#   build/scripts/custom_app_preview.sh <slug> --check   fail when the committed bundle is older than
#                                                        the app's sources (CI)
#
# As mobile/'s preview (mobile/tool/build_preview.sh): committed because Netlify
# builds the platform without Flutter, CanvasKit served with it, and
# `source.sha256` a fingerprint of everything it is built from.
set -euo pipefail

SLUG=${1:?usage: custom_app_preview.sh <slug> [--check]}
ROOT=$(cd "$(dirname "$0")/../.." && pwd)
APP="$ROOT/custom-apps/$SLUG"
OUT="$ROOT/platform/web/public/custom-apps/$SLUG/preview"
python3 "$ROOT/build/scripts/app_code.py" dir "$SLUG" > /dev/null
FLUTTER_VERSION=$(python3 -c 'import json,sys; print(json.load(open(sys.argv[1]))["flutter_version"])' "$APP/custom-app.json")
DEFINES=()
while IFS= read -r define; do
	[ -n "$define" ] && DEFINES+=("--dart-define=$define")
done < <(python3 -c 'import json,sys; print("\n".join(json.load(open(sys.argv[1])).get("preview", {}).get("dart_defines", [])))' "$APP/custom-app.json")

fingerprint() {
	(
		cd "$APP"
		echo "flutter $FLUTTER_VERSION, canvaskit local, ${DEFINES[*]:-}"
		find lib web assets -type f | LC_ALL=C sort | while read -r file; do
			printf '%s  %s\n' "$(sha256sum "$file" | cut -d' ' -f1)" "$file"
		done
		sha256sum pubspec.yaml pubspec.lock
	) | sha256sum | cut -d' ' -f1
}

if [ "${2:-}" = "--check" ]; then
	expected="$(fingerprint)"
	actual="$(cat "$OUT/source.sha256" 2>/dev/null || true)"
	if [ "$expected" != "$actual" ]; then
		echo "The Studio preview of $SLUG in platform/web/public/custom-apps/$SLUG/preview is out of date." >&2
		echo "Run build/scripts/custom_app_preview.sh $SLUG and commit the result." >&2
		exit 1
	fi
	echo "The Studio preview of $SLUG is up to date."
	exit 0
fi

(cd "$APP" && flutter build web --release --base-href "/custom-apps/$SLUG/preview/" --no-wasm-dry-run --no-web-resources-cdn "${DEFINES[@]}")

rm -rf "$OUT"
mkdir -p "$OUT/canvaskit/chromium"
cp "$APP/build/web/index.html" "$APP/build/web/flutter_bootstrap.js" "$APP/build/web/main.dart.js" "$APP/build/web/version.json" "$OUT/"
cp -R "$APP/build/web/assets" "$OUT/assets"
for f in "$APP"/build/web/*.png "$APP/build/web/manifest.json"; do if [ -f "$f" ]; then cp "$f" "$OUT/"; fi; done
if [ -d "$APP/build/web/icons" ]; then cp -R "$APP/build/web/icons" "$OUT/icons"; fi
cp "$APP/build/web/canvaskit/canvaskit.js" "$APP/build/web/canvaskit/canvaskit.wasm" "$OUT/canvaskit/"
cp "$APP/build/web/canvaskit/chromium/canvaskit.js" "$APP/build/web/canvaskit/chromium/canvaskit.wasm" "$OUT/canvaskit/chromium/"
# Material Symbols Rounded only (the repository's rule): the Outlined and Sharp fonts the
# package ships are never drawn, so they leave the bundle and its font list (19 MB).
python3 - "$OUT/assets/FontManifest.json" <<'PY'
import json, sys
path = sys.argv[1]
fonts = json.load(open(path))
json.dump([f for f in fonts if f["family"] not in ("packages/material_symbols_icons/MaterialSymbolsOutlined", "packages/material_symbols_icons/MaterialSymbolsSharp")], open(path, "w"))
PY
rm -f "$OUT/assets/packages/material_symbols_icons/lib/fonts/MaterialSymbolsOutlined.ttf" "$OUT/assets/packages/material_symbols_icons/lib/fonts/MaterialSymbolsSharp.ttf"
fingerprint > "$OUT/source.sha256"
du -sh "$OUT"
