#!/usr/bin/env python3
"""Calls the platform's build pipeline API (docs/api/pipeline.yaml).

Environment: PLATFORM_API_URL (e.g. https://yallapp.com.tr/api/v1) and BUILD_PIPELINE_TOKEN.

  platform.py queue                      prints queued builds as a JSON array
  platform.py claim <id> <log-url>       marks a build as building
  platform.py config <id> <file>         saves the build config
  platform.py store <id> <file>          saves the store listing (texts and screenshot URLs)
  platform.py secrets <id> <file>        saves the build's keys (file mode 600)
  platform.py has_ios <id>               prints yes when the build gets an App Store Connect key (saved, and iOS in its plan)
  platform.py signing <id> <json-file>   saves signing keys created by this build
  platform.py status <id> <json>         sends a status report
"""
import json
import os
import sys
import time
import urllib.error
import urllib.request


def call(method, path, body=None):
    base = os.environ["PLATFORM_API_URL"].rstrip("/")
    data = None if body is None else json.dumps(body).encode()
    # 196 A 500 is asked again too: the platform failing for a minute (its database busy) left a build
    # it had finished on "building", its result never received. About two minutes in all before giving up.
    attempts = 6
    for attempt in range(attempts):
        request = urllib.request.Request(
            base + path,
            data=data,
            method=method,
            headers={
                "Authorization": "Bearer " + os.environ["BUILD_PIPELINE_TOKEN"],
                "Accept": "application/json",
                "Content-Type": "application/json",
                "User-Agent": "yallapp-build-pipeline",
            },
        )
        try:
            with urllib.request.urlopen(request, timeout=30) as response:
                raw = response.read()
                return response.status, (json.loads(raw) if raw else None)
        except urllib.error.HTTPError as error:
            raw = error.read()
            if error.code in (429, 500, 502, 503, 504) and attempt < attempts - 1:
                time.sleep(2 ** (attempt + 1))
                continue
            try:
                payload = json.loads(raw)
            except ValueError:
                payload = {"code": "http_error", "message": raw.decode(errors="replace")[:500]}
            return error.code, payload
        except urllib.error.URLError:
            if attempt < attempts - 1:
                time.sleep(2 ** (attempt + 1))
                continue
            raise
    raise RuntimeError("unreachable")


def need(status, payload, ok=(200, 204)):
    if status not in ok:
        sys.exit(f"Platform API error {status}: {json.dumps(payload)}")
    return payload


def write_private(path, payload):
    fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(fd, "w") as handle:
        json.dump(payload, handle)


def queue_entry(build):
    """What a build job needs from the queue: 87.3 the commit to build a
    rebuild from, 89.2 how it's released, and 142 which apps it makes (the
    workflow's matrix)."""
    release = build.get("release") or {}
    rollout = release.get("android_rollout")
    return {
        "id": build["id"],
        "auto_publish": build["auto_publish"],
        "source_ref": build.get("source_ref") or "",
        "android_rollout": "" if rollout is None else f"{float(rollout):g}",
        "ios_phased": bool(release.get("ios_phased")),
        # 142 Which jobs build it: the Android app unless started for the iPhone only; the iOS
        # app when its plan has it and the App Store Connect key was saved, unless started for
        # Android only. A build from before 142 says neither: both, as before.
        "android": build.get("android") is not False,
        "ios": build.get("ios") is not False,
        "only": build.get("only") or "",
        # 314 The runner its iOS job asks for: GitHub runs out of its two kinds of Mac apart, so
        # the platform asks for the other each time none took the build.
        "mac": build.get("mac") or "xcode-27",
        # The custom app this build makes (custom-apps/<slug>/, Admin › Custom apps), or "" for
        # the Yallapp app (mobile/). Builds from before custom apps say nothing: mobile/.
        "custom_app": build.get("custom_app") or "",
    }


def main():
    command, args = sys.argv[1], sys.argv[2:]
    if command == "queue":
        builds = need(*call("GET", "/builds/queue?limit=5"))["builds"]
        print(json.dumps([queue_entry(b) for b in builds]))
    elif command == "claim":
        need(*call("POST", f"/builds/{args[0]}/status", {"status": "building", "stages": {"queued": "done"}, "log_url": args[1]}))
    elif command == "config":
        with open(args[1], "w") as handle:
            json.dump(need(*call("GET", f"/builds/{args[0]}/config")), handle, indent=2)
    elif command == "store":
        with open(args[1], "w") as handle:
            json.dump(need(*call("GET", f"/builds/{args[0]}/store")), handle, indent=2)
    elif command == "secrets":
        write_private(args[1], need(*call("GET", f"/builds/{args[0]}/secrets")))
    elif command == "has_ios":
        print("yes" if need(*call("GET", f"/builds/{args[0]}/secrets"))["app_store_connect"] else "no")
    elif command == "signing":
        with open(args[1]) as handle:
            status, payload = call("PUT", f"/builds/{args[0]}/signing", json.load(handle))
        if status == 409:
            sys.exit("A signing key is already saved for this app. Refusing to continue with a different key.")
        need(status, payload)
    elif command == "status":
        need(*call("POST", f"/builds/{args[0]}/status", json.loads(args[1])))
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main()
