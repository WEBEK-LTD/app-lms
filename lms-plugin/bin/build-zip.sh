#!/usr/bin/env bash
# Builds the installable plugin: dist/yalla-lms-<version>.zip with a single yalla-lms/ folder.
# Only runtime files go in; tests, docs, Composer and coding-standard files stay out.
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

STAGE=$(mktemp -d)
trap 'rm -rf "$STAGE"' EXIT
mkdir "$STAGE/yalla-lms"
cp -R "$PLUGIN_DIR/yalla-lms.php" "$PLUGIN_DIR/uninstall.php" "$PLUGIN_DIR/includes" "$PLUGIN_DIR/assets" "$PLUGIN_DIR/templates" "$STAGE/yalla-lms/"
if [ -d "$PLUGIN_DIR/languages" ]; then cp -R "$PLUGIN_DIR/languages" "$STAGE/yalla-lms/"; fi
find "$STAGE/yalla-lms" -name '.DS_Store' -delete

ZIP="$OUT/yalla-lms-$VERSION.zip"
rm -f "$ZIP"
(cd "$STAGE" && find yalla-lms -type f | LC_ALL=C sort | zip -q -X -@ "$ZIP")
echo "$ZIP"
