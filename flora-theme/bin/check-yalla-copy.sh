#!/usr/bin/env bash
# Fails when a shared file in flora-theme differs from lms-theme (run in CI).
set -euo pipefail
HERE="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$(cd "$HERE/../lms-theme" && pwd)"
diff -r -x widgets-yalla.php -x widgets-academy.php "$SRC/yalla-editor" "$HERE/yalla-editor"
diff "$SRC/inc/license.php" "$HERE/inc/yalla/license.php"
diff "$SRC/inc/icons.php" "$HERE/inc/yalla/icons.php"
diff "$SRC/assets/css/license.css" "$HERE/assets/css/license.css"
echo "Shared Yalla files match lms-theme."
