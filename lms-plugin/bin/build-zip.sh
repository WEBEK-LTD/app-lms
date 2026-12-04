#!/usr/bin/env bash
# Builds the installable plugin: dist/yalla-lms-<version>.zip with a single yalla-lms/ folder.
# Only runtime files go in; tests, docs, Composer and coding-standard files stay out.
# The default starter template's photos (includes/demo/photos/) are in the zip; the
# other templates' photos are not: they are separate downloads built by
# bin/build-template-photos.sh (run first, into <out-dir>/template-photos/, so the
# manifest in the zip matches the photo zips Yallapp hosts).
#
# Usage: bin/build-zip.sh [out-dir]
set -euo pipefail

PLUGIN_DIR=$(cd "$(dirname "$0")/.." && pwd)
OUT=$(mkdir -p "${1:-$PLUGIN_DIR/dist}" && cd "${1:-$PLUGIN_DIR/dist}" && pwd)
VERSION=$(sed -n "s/^ \* Version: *\([0-9A-Za-z.-]*\).*/\1/p" "$PLUGIN_DIR/yalla-lms.php")
CONSTANT=$(sed -n "s/.*define( 'YALLA_LMS_VERSION', '\([0-9A-Za-z.-]*\)' ).*/\1/p" "$PLUGIN_DIR/yalla-lms.php")
if [ -z "$VERSION" ] || [ "$VERSION" != "$CONSTANT" ]; then
	echo "Version mismatch: header '$VERSION', YALLA_LMS_VERSION '$CONSTANT'." >&2
	exit 1
fi

"$PLUGIN_DIR/bin/build-template-photos.sh" "$OUT/template-photos" >/dev/null

# CodeQL-style self-check (js/xss-through-dom and URL sinks): stop the build on any unreviewed finding.
if command -v python3 >/dev/null 2>&1; then
	python3 -I "$PLUGIN_DIR/bin/check-dom-sinks.py" "$PLUGIN_DIR/assets/js" "$PLUGIN_DIR/includes/cert-designer/assets" >/dev/null || { python3 -I "$PLUGIN_DIR/bin/check-dom-sinks.py" "$PLUGIN_DIR/assets/js" "$PLUGIN_DIR/includes/cert-designer/assets" >&2; echo "DOM sink check failed: fix the lines above or mark them // dom-sink-ok: <reason>." >&2; exit 1; }
fi

STAGE=$(mktemp -d)
trap 'rm -rf "$STAGE"' EXIT
mkdir "$STAGE/yalla-lms"
cp -R "$PLUGIN_DIR/yalla-lms.php" "$PLUGIN_DIR/uninstall.php" "$PLUGIN_DIR/includes" "$PLUGIN_DIR/assets" "$PLUGIN_DIR/templates" "$STAGE/yalla-lms/"
if [ -d "$PLUGIN_DIR/languages" ]; then cp -R "$PLUGIN_DIR/languages" "$STAGE/yalla-lms/"; fi
find "$STAGE/yalla-lms" -name '.DS_Store' -delete
# Starter template photos are downloaded at import time (includes/demo/class-photos.php).
rm -rf "$STAGE"/yalla-lms/includes/demo/templates/*/photos

ZIP="$OUT/yalla-lms-$VERSION.zip"
rm -f "$ZIP"
find "$STAGE/yalla-lms" -type f -exec touch -d '2026-01-01 00:00:00 UTC' {} +
(cd "$STAGE" && find yalla-lms -type f | LC_ALL=C sort | TZ=UTC zip -q -X -D -9 -@ "$ZIP")
echo "$ZIP"
