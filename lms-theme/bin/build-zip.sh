#!/usr/bin/env bash
# Builds the installable theme: dist/yalla-<version>.zip with a single yalla/ folder.
# Everything but Composer, coding-standard and build files goes in.
#
# Usage: bin/build-zip.sh [out-dir]
set -euo pipefail

THEME_DIR=$(cd "$(dirname "$0")/.." && pwd)
OUT=$(mkdir -p "${1:-$THEME_DIR/dist}" && cd "${1:-$THEME_DIR/dist}" && pwd)
VERSION=$(sed -n "s/^Version: *\([0-9A-Za-z.-]*\).*/\1/p" "$THEME_DIR/style.css")
if [ -z "$VERSION" ]; then
	echo "No Version in style.css." >&2
	exit 1
fi

STAGE=$(mktemp -d)
trap 'rm -rf "$STAGE"' EXIT
mkdir "$STAGE/yalla"
(cd "$THEME_DIR" && find . -mindepth 1 -maxdepth 1 ! -name vendor ! -name dist ! -name bin ! -name 'composer.*' ! -name 'phpcs.xml*' ! -name '.*' -exec cp -R {} "$STAGE/yalla/" \;)
find "$STAGE/yalla" -name '.DS_Store' -delete

ZIP="$OUT/yalla-$VERSION.zip"
rm -f "$ZIP"
# Reproducible: fixed dates, sorted names, no directory entries.
find "$STAGE/yalla" -type f -exec touch -d '2026-01-01 00:00:00 UTC' {} +
(cd "$STAGE" && find yalla -type f | LC_ALL=C sort | TZ=UTC zip -q -X -D -9 "$ZIP" -@)
echo "$ZIP"
