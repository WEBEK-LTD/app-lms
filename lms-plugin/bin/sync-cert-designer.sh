#!/usr/bin/env bash
# Copy the certificate designer (shared with Yalla Exams) from this plugin into
# Yalla Exams. Yalla LMS holds the source; never edit the Yalla Exams copy.
# Usage: bin/sync-cert-designer.sh [path/to/yalla-exams]
set -euo pipefail
SRC="$(cd "$(dirname "$0")/.." && pwd)/includes/cert-designer"
EXAMS="${1:-$(cd "$(dirname "$0")/../.." && pwd)/yalla-exams}"
DEST="${EXAMS:?}/includes/cert-designer"
[ -f "$SRC/load.php" ] || { echo "No designer at $SRC" >&2; exit 1; }
[ -f "${EXAMS:?}/yalla-exams.php" ] || { echo "No Yalla Exams at $EXAMS" >&2; exit 1; }
mkdir -p "$DEST"
rsync -a --delete --exclude '.DS_Store' "$SRC/" "$DEST/"
echo "Synced $(find "$DEST" -type f | wc -l) files to $DEST"
