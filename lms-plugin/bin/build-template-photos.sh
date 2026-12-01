#!/usr/bin/env bash
# Builds the starter templates' photo downloads: one zip per template (its photos
# and CREDITS.md), plus manifest.json (slug, file, sha256, size), in
# dist/template-photos/ (or the given folder). Yallapp hosts each zip at
#   {platform}/plugin/yalla-lms/template-photos/<slug>.zip
# The default template's photos (includes/demo/photos/) ship inside the plugin
# zip and are not built here.
#
# Also writes includes/demo/templates/photos-manifest.php, the copy of the hashes
# the plugin ships and checks every download against. The zips are reproducible
# (sorted names, fixed dates), so the hashes only change when the photos do.
#
# Usage: bin/build-template-photos.sh [out-dir]
set -euo pipefail

PLUGIN_DIR=$(cd "$(dirname "$0")/.." && pwd)
OUT=$(mkdir -p "${1:-$PLUGIN_DIR/dist/template-photos}" && cd "${1:-$PLUGIN_DIR/dist/template-photos}" && pwd)
TEMPLATES="$PLUGIN_DIR/includes/demo/templates"
MANIFEST_PHP="$TEMPLATES/photos-manifest.php"

STAGE=$(mktemp -d)
trap 'rm -rf "$STAGE"' EXIT

JSON="["
SEP=""
ROWS=()
WIDTH=0
for DIR in "$TEMPLATES"/*/photos; do
	[ -d "$DIR" ] || continue
	SLUG=$(basename "$(dirname "$DIR")")
	case "$SLUG" in *[!a-z0-9-]*) echo "Skipping $SLUG: not a plain slug." >&2; continue ;; esac
	FILE="yalla-lms-template-photos-$SLUG.zip"
	mkdir "$STAGE/$SLUG"
	# Only what the plugin accepts from a download: photos and their credits.
	find "$DIR" -maxdepth 1 -type f \( -name '*.jpg' -o -name '*.webp' -o -name 'CREDITS.md' \) -exec cp {} "$STAGE/$SLUG/" \;
	PHOTOS=$(find "$STAGE/$SLUG" -type f \( -name '*.jpg' -o -name '*.webp' \) | wc -l | tr -d ' ')
	if [ "$PHOTOS" = "0" ]; then echo "Skipping $SLUG: no photos." >&2; continue; fi
	find "$STAGE/$SLUG" -type f -exec touch -d '2026-01-01 00:00:00 UTC' {} +
	rm -f "$OUT/$FILE"
	(cd "$STAGE/$SLUG" && find . -type f | sed 's|^\./||' | LC_ALL=C sort | TZ=UTC zip -q -X -D -9 "$OUT/$FILE" -@)
	SHA=$(sha256sum "$OUT/$FILE" | cut -d' ' -f1)
	SIZE=$(wc -c < "$OUT/$FILE" | tr -d ' ')
	JSON="$JSON$SEP
  { \"slug\": \"$SLUG\", \"file\": \"$FILE\", \"sha256\": \"$SHA\", \"size\": $SIZE, \"photos\": $PHOTOS }"
	ROWS+=("$SLUG $FILE $SHA $SIZE $PHOTOS")
	[ ${#SLUG} -gt "$WIDTH" ] && WIDTH=${#SLUG}
	SEP=","
	echo "$OUT/$FILE ($SIZE bytes, sha256 $SHA)"
done
printf '%s\n]\n' "$JSON" > "$OUT/manifest.json"

# The PHP copy, with the arrows aligned the way the coding standard wants.
PHP=""
for ROW in "${ROWS[@]}"; do
	read -r SLUG FILE SHA SIZE PHOTOS <<< "$ROW"
	PHP="$PHP$(printf "\t%-$((WIDTH + 2))s => array(\n\t\t'file'   => '%s',\n\t\t'sha256' => '%s',\n\t\t'size'   => %s,\n\t\t'photos' => %s,\n\t),\n" "'$SLUG'" "$FILE" "$SHA" "$SIZE" "$PHOTOS")
"
done

cat > "$MANIFEST_PHP" <<EOF
<?php
/**
 * Starter template photo downloads: what Yallapp hosts at
 * {platform}/plugin/yalla-lms/template-photos/<slug>.zip, by slug. Written by
 * bin/build-template-photos.sh; every download is checked against it.
 *
 * @package YallaLMS
 */

defined( 'ABSPATH' ) || exit;

return array(
$PHP);
EOF
echo "$OUT/manifest.json"
echo "$MANIFEST_PHP"
