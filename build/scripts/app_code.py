#!/usr/bin/env python3
"""Which Flutter project a build makes: the Yallapp app (mobile/), or a custom
app built for one client (custom-apps/<slug>/), as the queue says
(`custom_app`, set by the admin in Admin › Custom apps).

Usage:
  app_code.py dir [<slug>]     the project folder, from the repository root
  app_code.py env [<slug>]     dir=, flutter= and platforms= lines for $GITHUB_OUTPUT

No slug (empty) is the Yallapp app, exactly as before custom apps. A custom
app is a folder with a custom-app.json manifest:
  {"slug", "name", "site_name", "site_url", "flutter_version", "platforms"}
and the same contract as mobile/: `dart run tool/apply_config.dart <config.json>`
applies the build config (identity, version), android/key.properties signs the
release build, and the icons sit where make_icons.py writes them. Adding one
is a folder plus its row in Admin › Custom apps: no pipeline edits.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
MOBILE = "mobile"
# The Yallapp app's Flutter version (.github/workflows/build-apps.yml builds it with this one).
MOBILE_FLUTTER = "3.47.5"
SLUG = re.compile(r"^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$")
PLATFORMS = {"android", "ios"}


class AppCodeError(Exception):
    pass


def manifest(slug, root=ROOT):
    """The custom app's manifest, checked; AppCodeError when it can't be built."""
    if not SLUG.match(slug):
        raise AppCodeError(f"'{slug}' isn't a custom app's name.")
    path = Path(root) / "custom-apps" / slug / "custom-app.json"
    if not path.is_file():
        raise AppCodeError(f"There is no custom app '{slug}' (custom-apps/{slug}/custom-app.json).")
    data = json.loads(path.read_text())
    if data.get("slug") != slug:
        raise AppCodeError(f"custom-apps/{slug}/custom-app.json says its slug is '{data.get('slug')}'.")
    if not re.match(r"^\d+\.\d+\.\d+$", str(data.get("flutter_version", ""))):
        raise AppCodeError(f"custom-apps/{slug}/custom-app.json has no flutter_version like 3.50.1.")
    platforms = data.get("platforms")
    if not isinstance(platforms, list) or not platforms or not set(platforms) <= PLATFORMS:
        raise AppCodeError(f"custom-apps/{slug}/custom-app.json: platforms must be android and/or ios.")
    if not (Path(root) / "custom-apps" / slug / "tool" / "apply_config.dart").is_file():
        raise AppCodeError(f"custom-apps/{slug} has no tool/apply_config.dart.")
    return data


def resolve(slug="", root=ROOT):
    """(project folder, Flutter version, platforms) for a build."""
    slug = (slug or "").strip()
    if not slug:
        return MOBILE, MOBILE_FLUTTER, ["android", "ios"]
    data = manifest(slug, root)
    return f"custom-apps/{slug}", data["flutter_version"], list(data["platforms"])


def main(argv):
    if len(argv) < 2 or argv[1] not in ("dir", "env"):
        print(__doc__, file=sys.stderr)
        return 2
    try:
        folder, flutter, platforms = resolve(argv[2] if len(argv) > 2 else "")
    except AppCodeError as error:
        print(error, file=sys.stderr)
        return 1
    if argv[1] == "dir":
        print(folder)
    else:
        print(f"dir={folder}")
        print(f"flutter={flutter}")
        print(f"platforms={','.join(platforms)}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
