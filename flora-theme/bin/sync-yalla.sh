#!/usr/bin/env bash
# Copy the files Yalla Flora shares with the Yalla theme (lms-theme), which holds
# the source: the Yalla Editor core, the Yallapp licence and the icon set.
# Never edit the copies in flora-theme; change lms-theme and run this script.
# Usage: flora-theme/bin/sync-yalla.sh
set -euo pipefail
HERE="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$(cd "$HERE/../lms-theme" && pwd)"
[ -f "$SRC/yalla-editor/load.php" ] || { echo "No Yalla theme at $SRC" >&2; exit 1; }
rm -rf "$HERE/yalla-editor"
cp -R "$SRC/yalla-editor" "$HERE/yalla-editor"
# The Yalla theme's own section widgets stay in the Yalla theme.
rm -f "$HERE/yalla-editor/inc/widgets-yalla.php" "$HERE/yalla-editor/inc/widgets-academy.php"
cp "$SRC/inc/license.php" "$HERE/inc/yalla/license.php"
cp "$SRC/inc/icons.php" "$HERE/inc/yalla/icons.php"
cp "$SRC/assets/css/license.css" "$HERE/assets/css/license.css"
echo "Synced the Yalla Editor, licence and icons from $SRC"
