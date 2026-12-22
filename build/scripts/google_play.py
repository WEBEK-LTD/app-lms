#!/usr/bin/env python3
"""Uploads an Android build with Yallapp's own Google Play account (roadmap 283.11).

  google_play.py upload <build-id> <app.aab> <share> <report.json>
      Uploads the App Bundle and releases it: to production for everyone (share 1) or for a
      first share (0.01 to 0.99), to internal testing when the share is empty. When Google
      only takes a draft (the app's first release wasn't sent by hand yet) it stays a draft.
      Writes where it went ({"track", "status"}) to the report, as fastlane's upload_play does.
  google_play.py listing <build-id> <metadata-dir>
      The store listing in every language, from store_listing.py's folder (as play_listing).

For an app our team publishes ("Publish it for me") that has no key of its own. Every call goes
to the platform (docs/api/pipeline.yaml, /builds/{id}/google-play/{step}), which makes it for this
build's package and version only: the account's sign-in never reaches this job.

Environment: PLATFORM_API_URL and BUILD_PIPELINE_TOKEN, as platform.py.
"""
import hashlib
import json
import os
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

ATTEMPTS = 6
IMAGES = ("icon", "featureGraphic", "phoneScreenshots", "sevenInchScreenshots", "tenInchScreenshots")
# Google Play's most screenshots of one kind.
MOST_IMAGES = 8


class PlayError(Exception):
    """Google Play (or the platform) said no, in words safe to log."""


class Busy(PlayError):
    """It couldn't answer, every time it was asked."""


def wait(attempt):
    time.sleep(2 ** (attempt + 1))


def once(method, build_id, step, data=None, headers=None):
    """One request: (status, answer), or (0, …) when nothing came back."""
    request = urllib.request.Request(
        f"{os.environ['PLATFORM_API_URL'].rstrip('/')}/builds/{build_id}/google-play/{step}",
        data=data,
        method=method,
        headers={
            "Authorization": "Bearer " + os.environ["BUILD_PIPELINE_TOKEN"],
            "Accept": "application/json",
            "User-Agent": "yallapp-build-pipeline",
            **(headers or {}),
        },
    )
    try:
        with urllib.request.urlopen(request, timeout=75) as response:
            return response.status, json.loads(response.read() or b"{}")
    except urllib.error.HTTPError as error:
        try:
            return error.code, json.loads(error.read())
        except ValueError:
            return error.code, {"message": f"The platform answered {error.code}."}
    except (urllib.error.URLError, OSError):
        return 0, {"message": "The platform couldn't be reached."}


def passing(status):
    return status == 0 or status == 429 or status >= 500


def call(method, build_id, step, body=None):
    data = None if body is None else json.dumps(body).encode()
    for attempt in range(ATTEMPTS):
        status, answer = once(method, build_id, step, data, {"Content-Type": "application/json"} if data else None)
        if status == 200:
            return answer
        if not passing(status):
            raise PlayError(answer.get("message") or f"The platform answered {status}.")
        if attempt < ATTEMPTS - 1:
            wait(attempt)
    raise Busy(answer.get("message") or "Google Play couldn't be reached.")


def send_file(build_id, edit, path, about):
    """Sends a file in parts. A part whose answer got lost: asks how far it is and goes on from there."""
    size = os.path.getsize(path)
    started = call("POST", build_id, f"edits/{edit}/uploads", {**about, "size": size})
    part = int(started["part_bytes"])
    sent, failures = 0, 0
    with open(path, "rb") as handle:
        ask = False
        while True:
            if ask:
                data, where = b"", f"bytes */{size}"
            else:
                handle.seek(sent)
                data = handle.read(part)
                where = f"bytes {sent}-{sent + len(data) - 1}/{size}"
            status, answer = once("PUT", build_id, "uploads", data, {"Content-Type": "application/octet-stream", "Content-Range": where, "X-Play-Upload": started["upload"]})
            if status == 200:
                if answer.get("done"):
                    return answer
                received = int(answer["received"])
                if not ask and received <= sent:
                    failures += 1
                    if failures >= ATTEMPTS:
                        raise Busy("Google Play stopped taking the file.")
                elif received > sent:
                    failures = 0
                sent, ask = received, False
                if sent >= size:
                    # Google has it all and is still reading it: ask until it's done.
                    ask = True
                    failures += 1
                    if failures >= ATTEMPTS:
                        raise Busy("Google Play didn't finish reading the file.")
                    wait(failures - 1)
                continue
            failures += 1
            if not passing(status):
                raise PlayError(answer.get("message") or f"The platform answered {status}.")
            if failures >= ATTEMPTS:
                raise Busy(answer.get("message") or "The upload to Google Play stopped.")
            wait(failures - 1)
            ask = True


def drop(build_id, edit):
    """Throws the edit away; one left open expires by itself."""
    once("DELETE", build_id, f"edits/{edit}")


def commit(build_id, edit, went_through):
    """Sends the edit. Asked again only when it is known not to have gone through."""
    for attempt in range(ATTEMPTS):
        status, answer = once("POST", build_id, f"edits/{edit}/commit")
        if status == 200:
            if not answer.get("sent_for_review", True):
                print("Google wants this change sent for review by hand: open Play Console, Publishing overview, and send it.")
            return
        if not passing(status):
            raise PlayError(answer.get("message") or f"The platform answered {status}.")
        wait(attempt)
        if went_through():
            return
    raise Busy(answer.get("message") or "Google Play couldn't be reached.")


def on_track(build_id, track):
    edit = call("POST", build_id, "edits")["id"]
    try:
        return bool(call("GET", build_id, f"edits/{edit}/tracks/{track}").get("has_version"))
    finally:
        drop(build_id, edit)


def release(build_id, bundle, track, status, fraction):
    edit = call("POST", build_id, "edits")["id"]
    try:
        send_file(build_id, edit, bundle, {"kind": "bundle"})
        call("PUT", build_id, f"edits/{edit}/tracks/{track}", {"status": status, "fraction": fraction})
        commit(build_id, edit, lambda: on_track(build_id, track))
    except PlayError:
        drop(build_id, edit)
        raise


def upload(build_id, bundle, share, report):
    share = float(share) if share else None
    track = "internal" if share is None else "production"
    fraction = share if share is not None and share < 1 else None
    status = "inProgress" if fraction else "completed"
    try:
        release(build_id, bundle, track, status, fraction)
    except Busy:
        raise
    except PlayError as error:
        if "draft" not in str(error):
            raise
        print("The app is still a draft in Play Console; uploading a draft release. Its first release is sent by hand in Play Console.")
        status = "draft"
        release(build_id, bundle, track, status, None)
    Path(report).write_text(json.dumps({"track": track, "status": status}), encoding="utf-8")


def pictures(folder, kind):
    """store_listing.py's files of one kind: images/<kind>.png alone, or the images/<kind>/ folder in order."""
    images = folder / "images"
    found = sorted(images.glob(f"{kind}.*")) or (sorted((images / kind).iterdir()) if (images / kind).is_dir() else [])
    return [path for path in found if path.suffix.lower() in (".png", ".jpg", ".jpeg")][:MOST_IMAGES]


def listing(build_id, metadata):
    edit = call("POST", build_id, "edits")["id"]
    try:
        for folder in sorted(path for path in Path(metadata).iterdir() if path.is_dir()):
            language = folder.name
            texts = {name: (folder / f"{name}.txt").read_text(encoding="utf-8").strip() for name in ("title", "short_description", "full_description")}
            call("PUT", build_id, f"edits/{edit}/listings/{language}", texts)
            for kind in IMAGES:
                files = pictures(folder, kind)
                if not files:
                    continue
                step = f"edits/{edit}/listings/{language}/{kind}"
                # The same pictures in the same order: left as they are.
                if call("GET", build_id, step)["sha256"] == [hashlib.sha256(path.read_bytes()).hexdigest() for path in files]:
                    continue
                call("DELETE", build_id, step)
                for path in files:
                    send_file(build_id, edit, path, {"kind": "image", "language": language, "type": kind, "content_type": "image/png" if path.suffix.lower() == ".png" else "image/jpeg"})
        # A listing sent twice is the same listing.
        commit(build_id, edit, lambda: False)
    except PlayError:
        drop(build_id, edit)
        raise


def main():
    try:
        if len(sys.argv) == 6 and sys.argv[1] == "upload":
            upload(*sys.argv[2:])
        elif len(sys.argv) == 4 and sys.argv[1] == "listing":
            listing(*sys.argv[2:])
        else:
            sys.exit(__doc__)
    except PlayError as error:
        sys.exit(f"Google Play: {error}")


if __name__ == "__main__":
    main()
