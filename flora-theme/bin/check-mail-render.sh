#!/bin/bash
# The two email renderers must write the same email, letter for letter:
# inc/modules/campaigns/render.php (what is sent) and assets/js/mail-render.js
# (what the editor and the galleries show). This draws random designs, with
# every block, field, look and language, in both and compares them.
#
#   bin/check-mail-render.sh <WordPress folder with this theme active> [how many] [seed]
#
# Needs WP-CLI ("wp", or its address in WP_CLI) and Node.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
site="${1:?WordPress folder}"
out="$(mktemp -d)"
trap 'rm -rf "$out"' EXIT
N="${2:-150}" SEED="${3:-$RANDOM}" OUT="$out/designs.json" ${WP_CLI:-wp} --allow-root --path="$site" eval-file "$here/mail-render/designs.php"
node "$here/mail-render/compare.js" "$out/designs.json"
