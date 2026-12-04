#!/usr/bin/env bash
# Builds the installable plugin: dist/yalla-exams-<version>.zip with a single yalla-exams/ folder.
# Only runtime files go in; tests, docs and coding-standard files stay out.
#
# Usage: bin/build-zip.sh [out-dir]
set -euo pipefail

PLUGIN_DIR=$(cd "$(dirname "$0")/.." && pwd)
OUT=$(mkdir -p "${1:-$PLUGIN_DIR/dist}" && cd "${1:-$PLUGIN_DIR/dist}" && pwd)
VERSION=$(sed -n "s/^ \* Version: *\([0-9A-Za-z.-]*\).*/\1/p" "$PLUGIN_DIR/yalla-exams.php")
CONSTANT=$(sed -n "s/.*define( 'YALLA_EXAMS_VERSION', '\([0-9A-Za-z.-]*\)' ).*/\1/p" "$PLUGIN_DIR/yalla-exams.php")
if [ -z "$VERSION" ] || [ "$VERSION" != "$CONSTANT" ]; then
	echo "Version mismatch: header '$VERSION', YALLA_EXAMS_VERSION '$CONSTANT'." >&2
	exit 1
fi

# DOM sink self-check (XSS through the DOM and URL sinks): stop the build on any unreviewed finding.
if command -v python3 >/dev/null 2>&1; then
	python3 -I "$PLUGIN_DIR/bin/check-dom-sinks.py" "$PLUGIN_DIR/assets/js" >/dev/null || { python3 -I "$PLUGIN_DIR/bin/check-dom-sinks.py" "$PLUGIN_DIR/assets/js" >&2; echo "DOM sink check failed: fix the lines above or mark them // dom-sink-ok: <reason>." >&2; exit 1; }
fi

STAGE=$(mktemp -d)
trap 'rm -rf "$STAGE"' EXIT
mkdir "$STAGE/yalla-exams"
# The certificate designer is a copy of Yalla LMS's includes/cert-designer: stop if it drifted.
# Yalla LMS sits next to this plugin: yalla-lms in a working copy, lms-plugin in the app repository.
LMS_CD="$PLUGIN_DIR/../yalla-lms/includes/cert-designer"
[ -d "$LMS_CD" ] || LMS_CD="$PLUGIN_DIR/../lms-plugin/includes/cert-designer"
if [ -d "$LMS_CD" ] && ! diff -rq "$LMS_CD" "$PLUGIN_DIR/includes/cert-designer" >/dev/null; then
	echo "includes/cert-designer differs from Yalla LMS: run yalla-lms/bin/sync-cert-designer.sh first." >&2
	exit 1
fi
cp -R "$PLUGIN_DIR/yalla-exams.php" "$PLUGIN_DIR/uninstall.php" "$PLUGIN_DIR/readme.txt" "$PLUGIN_DIR/includes" "$PLUGIN_DIR/assets" "$PLUGIN_DIR/templates" "$PLUGIN_DIR/languages" "$STAGE/yalla-exams/"
cp "$PLUGIN_DIR/index.php" "$STAGE/yalla-exams/"
find "$STAGE/yalla-exams" -name '.DS_Store' -delete

ZIP="$OUT/yalla-exams-$VERSION.zip"
rm -f "$ZIP"
find "$STAGE/yalla-exams" -type f -exec touch -d '2026-01-01 00:00:00 UTC' {} +
(cd "$STAGE" && find yalla-exams -type f | LC_ALL=C sort | TZ=UTC zip -q -X -D -9 -@ "$ZIP")
echo "$ZIP"
