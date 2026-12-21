#!/usr/bin/env bash
# Builds the installable theme: dist/yalla-flora-<version>.zip with a single yalla-flora/ folder.
# Everything but build scripts, notes and development files goes in (the demo catalogue too).
#
# Usage: flora-theme/bin/build-zip.sh [out-dir]
set -euo pipefail

THEME_DIR=$(cd "$(dirname "$0")/.." && pwd)
OUT=$(mkdir -p "${1:-$THEME_DIR/dist}" && cd "${1:-$THEME_DIR/dist}" && pwd)
VERSION=$(sed -n "s/^Version: *\([0-9A-Za-z.-]*\).*/\1/p" "$THEME_DIR/style.css")
if [ -z "$VERSION" ]; then
	echo "No Version in style.css." >&2
	exit 1
fi

CHECK="$THEME_DIR/../lms-plugin/bin/check-dom-sinks.py"
if [ -f "$CHECK" ] && command -v python3 >/dev/null 2>&1; then
	# Every script the theme ships: all of assets/ (each template's folder too) and the Yalla Editor's.
	python3 -I "$CHECK" "$THEME_DIR/assets" "$THEME_DIR/yalla-editor/assets" >/dev/null || { python3 -I "$CHECK" "$THEME_DIR/assets" "$THEME_DIR/yalla-editor/assets" >&2; echo "DOM sink check failed." >&2; exit 1; }
fi

STAGE=$(mktemp -d)
trap 'rm -rf "$STAGE"' EXIT
mkdir "$STAGE/yalla-flora"
(cd "$THEME_DIR" && find . -mindepth 1 -maxdepth 1 ! -name vendor ! -name dist ! -name bin ! -name docs ! -name node_modules ! -name 'composer.*' ! -name 'phpcs.xml*' ! -name '.*' -exec cp -R {} "$STAGE/yalla-flora/" \;)
find "$STAGE/yalla-flora" \( -name '.DS_Store' -o -name '*.po~' -o -name '*.py' -o -name '__pycache__' \) -prune -exec rm -rf {} +

ZIP="$OUT/yalla-flora-$VERSION.zip"
rm -f "$ZIP"
find "$STAGE/yalla-flora" -type f -exec touch -d '2026-01-01 00:00:00 UTC' {} +
(cd "$STAGE" && find yalla-flora -type f | LC_ALL=C sort | TZ=UTC zip -q -X -D -9 -@ "$ZIP")
echo "$ZIP"
