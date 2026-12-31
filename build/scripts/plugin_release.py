#!/usr/bin/env python3
"""Publishes our WordPress plugins and theme on the platform, from the code on main (roadmap 324).

  plugin_release.py check                                prints each product's version and change notes, sends nothing
  plugin_release.py send yalla_lms,yalla_theme           builds and sends them, in that order, and publishes them
  plugin_release.py send yalla_lms --draft               sends it as a draft, which the team publishes in the admin

Run by .github/workflows/plugin-release.yml. There is no password: GitHub signs a token for each
run, and the platform takes it only from that workflow on main (platform/web/src/lib/releases/workflow.ts).
A version that is there already with the same file is left as it is; with another file it's refused.
"""
import argparse
import base64
import hashlib
import json
import os
import re
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
AUDIENCE = "https://yallapp.com.tr/api/v1/releases"
MAX_NOTES = 20_000

# Yalla LMS has no readme.txt: its notes are in docs/CHANGELOG.md, and what it's tested up to is said here.
PRODUCTS = {
    "yallapp": {"name": "Yallapp plugin", "folder": "wp-plugin/yallapp", "main": "yallapp.php", "notes": "readme.txt"},
    "yalla_lms": {"name": "Yalla LMS", "folder": "lms-plugin", "main": "yalla-lms.php", "notes": "docs/CHANGELOG.md", "tested": "6.8"},
    "yalla_theme": {"name": "Yalla theme", "folder": "lms-theme", "main": "style.css", "notes": "readme.txt"},
    "yalla_exams": {"name": "Yalla Exams", "folder": "exams-plugin", "main": "yalla-exams.php", "notes": "readme.txt"},
}


class ReleaseError(Exception):
    """Said to the person who ran the workflow."""


def header(text, name):
    """A header of a plugin's main file, a theme's style.css or a readme.txt."""
    found = re.search(rf"^[ \t/*#@]*{re.escape(name)}:[ \t]*(.+?)[ \t]*$", text, re.M | re.I)
    return found.group(1) if found else None


def change_notes(text, version):
    """The version's change notes as plain text: one line starting with "- " for each point."""
    lines, inside = [], False
    for line in text.splitlines():
        title = re.match(r"^(?:=\s*([0-9][\w.-]*)\s*=|##\s+([0-9][\w.-]*).*)\s*$", line)
        if title:
            if inside:
                break
            inside = (title.group(1) or title.group(2)) == version
            continue
        if inside:
            if re.match(r"^(==|#)", line):
                break
            lines.append(line)
    points = []
    for line in lines:
        bullet = re.match(r"^\s*[*-]\s+(.*)$", line)
        if bullet:
            points.append("- " + bullet.group(1).strip())
        elif line.strip() and points and line[:1].isspace():
            points[-1] += " " + line.strip()
        elif line.strip():
            points.append(line.strip())
    notes = "\n".join(points)
    notes = re.sub(r"\*\*(.+?)\*\*", r"\1", notes)
    return re.sub(r"`([^`]+)`", r"\1", notes)


def describe(product, root=ROOT):
    """What the platform is told about this product's release, read from its own files."""
    info = PRODUCTS[product]
    folder = root / info["folder"]
    main = (folder / info["main"]).read_text(encoding="utf-8")
    notes_file = (folder / info["notes"]).read_text(encoding="utf-8")
    version = header(main, "Version")
    tested = header(main, "Tested up to") or header(notes_file, "Tested up to") or info.get("tested")
    fields = {
        "product": product,
        "version": version,
        "requires_wp": header(main, "Requires at least"),
        "requires_php": header(main, "Requires PHP"),
        "tested_wp": tested,
        "changelog": change_notes(notes_file, version)[:MAX_NOTES] if version else "",
    }
    missing = [name for name, value in fields.items() if not value]
    if missing:
        raise ReleaseError(f"{info['name']}: {', '.join(missing)} not found in its files. Write the version's change notes in {info['folder']}/{info['notes']}.")
    return fields


def build(product, out, root=ROOT):
    """The product's zip, made by its own bin/build-zip.sh, which prints its path last."""
    script = root / PRODUCTS[product]["folder"] / "bin" / "build-zip.sh"
    done = subprocess.run(["bash", str(script), str(out)], check=False, capture_output=True, text=True)
    if done.returncode != 0:
        raise ReleaseError(f"{PRODUCTS[product]['name']}: the zip wasn't built.\n{done.stderr.strip()[-800:]}")
    return Path(done.stdout.strip().splitlines()[-1])


def github_token():
    """A fresh token of this run, signed by GitHub for our address; it lasts a few minutes."""
    address = os.environ.get("ACTIONS_ID_TOKEN_REQUEST_URL")
    if not address:
        raise ReleaseError("This runs in the Publish plugins workflow only: GitHub signs who sends.")
    request = urllib.request.Request(
        f"{address}&audience={urllib.parse.quote(AUDIENCE, safe='')}",
        headers={"Authorization": f"Bearer {os.environ['ACTIONS_ID_TOKEN_REQUEST_TOKEN']}", "Accept": "application/json"},
    )
    with urllib.request.urlopen(request, timeout=30) as response:
        return json.load(response)["value"]


def claims(token):
    """What the token says (not secret: who, where and which workflow), to show when it's refused."""
    part = token.split(".")[1]
    said = json.loads(base64.urlsafe_b64decode(part + "=" * (-len(part) % 4)))
    names = ("repository", "repository_id", "ref", "workflow_ref", "job_workflow_ref", "event_name", "runner_environment")
    return {name: said.get(name) for name in names}


def call(site, method, path, body=None, data=None, token=github_token, attempts=5, sleep=time.sleep):
    """One request to the platform, asked again when it's busy or the line drops."""
    raw = json.dumps(body).encode() if body is not None else data
    for attempt in range(attempts):
        signed = token()
        request = urllib.request.Request(
            f"{site}/api/v1/releases{path}",
            data=raw,
            method=method,
            headers={
                "Authorization": f"Bearer {signed}",
                "Accept": "application/json",
                "Content-Type": "application/json" if body is not None else "application/octet-stream",
                "User-Agent": "yallapp-plugin-release",
            },
        )
        try:
            with urllib.request.urlopen(request, timeout=120) as response:
                return json.load(response)
        except urllib.error.HTTPError as error:
            text = error.read().decode(errors="replace")
            if error.code in (429, 500, 502, 503, 504) and attempt < attempts - 1:
                sleep(2 ** (attempt + 1))
                continue
            try:
                message = json.loads(text)["message"]
            except (ValueError, KeyError, TypeError):
                message = text[:300]
            if error.code == 401:
                message += f" This run says: {json.dumps(claims(signed))}"
            raise ReleaseError(f"HTTP {error.code}: {message}") from None
        except urllib.error.URLError as error:
            if attempt < attempts - 1:
                sleep(2 ** (attempt + 1))
                continue
            raise ReleaseError(f"The platform didn't answer: {error.reason}") from None
    raise AssertionError("unreachable")


def send(site, product, publish, root=ROOT, ask=call):
    """Builds and sends one product; what the platform made of it: published or draft, and whether it was new."""
    fields = {**describe(product, root), "publish": publish}
    with tempfile.TemporaryDirectory() as out:
        data = build(product, out, root).read_bytes()
    fields = {**fields, "size": len(data), "sha256": hashlib.sha256(data).hexdigest()}
    opened = ask(site, "POST", "", body=fields)
    if opened["status"] != "upload":
        return fields, opened["status"], False
    size = opened["part_bytes"]
    for index in range(opened["parts"]):
        ask(site, "PUT", f"/{opened['id']}/{index}", data=data[index * size : (index + 1) * size])
    done = ask(site, "POST", f"/{opened['id']}", body=fields)
    return fields, done["status"], True


def chosen(text):
    products = [name.strip() for name in text.split(",") if name.strip()]
    unknown = [name for name in products if name not in PRODUCTS]
    if not products or unknown:
        raise ReleaseError(f"Choose from {', '.join(PRODUCTS)}." + (f" Not known: {', '.join(unknown)}." if unknown else ""))
    return list(dict.fromkeys(products))


def summary(lines):
    text = "\n".join(lines) + "\n"
    print(text)
    path = os.environ.get("GITHUB_STEP_SUMMARY")
    if path:
        with open(path, "a", encoding="utf-8") as file:
            file.write(text)


def main(argv=None):
    parser = argparse.ArgumentParser()
    parser.add_argument("command", choices=("check", "send"))
    parser.add_argument("products", nargs="?", default="")
    parser.add_argument("--draft", action="store_true", help="the team publishes it in the admin")
    parser.add_argument("--site", default="https://yallapp.com.tr")
    args = parser.parse_args(argv)
    lines = ["### Plugin releases", ""]
    try:
        if args.command == "send" and not args.products:
            raise ReleaseError("Say which products to send.")
        products = chosen(args.products or ",".join(PRODUCTS))
        for product in products:
            name = PRODUCTS[product]["name"]
            if args.command == "check":
                fields = describe(product)
                lines += [f"- **{name} {fields['version']}** (WordPress {fields['requires_wp']}+, PHP {fields['requires_php']}+, tested {fields['tested_wp']}): {len(fields['changelog'].splitlines())} notes"]
                continue
            fields, status, new = send(args.site.rstrip("/"), product, not args.draft)
            lines += [f"- **{name} {fields['version']}**: {status}{'' if new else ', it was there already'} ({fields['size'] / 1048576:.1f} MB, sha256 `{fields['sha256']}`)"]
    except ReleaseError as error:
        summary([*lines, f"- **Stopped**: {error}"])
        return 1
    summary(lines)
    return 0


if __name__ == "__main__":
    sys.exit(main())
